import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { SupabaseService } from '../infrastructure/database/supabase.service';

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(
    private readonly db: SupabaseService,
    @InjectQueue('crawl_jobs') private crawlQueue: Queue
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async scheduleAdaptiveScans() {
    this.logger.log('Running adaptive scheduler...');

    // 1. Fetch System Settings
    const { data: settings } = await this.db.client
      .from('system_settings')
      .select('*')
      .limit(1)
      .single();

    if (!settings) {
      this.logger.warn('No system settings found. Skipping scheduler.');
      return;
    }

    const dailyBudget = settings.daily_scan_budget || 200;
    const scansPer5Min = 100; // TEMPORARY FOR TESTING (was: Math.ceil(dailyBudget / 288))

    // 2. Determine Peak Hours
    let isPeakHour = false;
    try {
      const now = new Date();
      const currentHourStr = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
      
      const peakHours = typeof settings.peak_hours_json === 'string' 
        ? JSON.parse(settings.peak_hours_json) 
        : settings.peak_hours_json;

      if (Array.isArray(peakHours)) {
        for (const period of peakHours) {
          if (currentHourStr >= period.start && currentHourStr <= period.end) {
            isPeakHour = true;
            break;
          }
        }
      }
    } catch (e) {
      this.logger.warn('Failed to parse peak hours', e);
    }

    if (isPeakHour) {
      this.logger.log('Peak hours detected! Prioritizing high-activity products.');
    }

    // 3. Fetch due products
    // We fetch products whose next_scan_at is due. Order by activity_score.
    const { data: dueProducts } = await this.db.client
      .from('products')
      .select('id, activity_score, scan_frequency_minutes, user_id')
      .lte('next_scan_at', new Date().toISOString())
      .order('activity_score', { ascending: false })
      .limit(scansPer5Min);

    if (!dueProducts || dueProducts.length === 0) {
      this.logger.log('No products due for scanning.');
      return;
    }

    this.logger.log(`Found ${dueProducts.length} products due for scanning. Queueing...`);

    // 4. Queue Jobs and Update next_scan_at
    for (const product of dueProducts) {
      // Check if user's trial has expired or plan canceled
      const { data: profile } = await this.db.client.from('profiles').select('billing_status, trial_ends_at').eq('id', product.user_id).single();
      if (profile) {
          const isTrialExpired = profile.billing_status === 'trial' && profile.trial_ends_at && new Date(profile.trial_ends_at) < new Date();
          const isCanceled = profile.billing_status === 'canceled' || profile.billing_status === 'unpaid';
          if (isTrialExpired || isCanceled) {
              this.logger.log(`Skipping product ${product.id}: User ${product.user_id} subscription is inactive.`);
              // Push next_scan_at 24h into future so we don't spam the DB
              await this.db.client.from('products').update({ 
                next_scan_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() 
              }).eq('id', product.id);
              continue;
          }
      }

      const { data: competitors } = await this.db.client
        .from('competitors')
        .select('id')
        .eq('product_id', product.id);

      if (competitors) {
        for (const comp of competitors) {
          // Create monitor_job record
          const { data: jobRecord } = await this.db.client.from('monitor_jobs').insert({
            product_id: product.id,
            competitor_id: comp.id,
            status: 'PENDING',
            priority: 0,
            scheduled_at: new Date().toISOString()
          }).select('id').single();

          if (jobRecord) {
            await this.crawlQueue.add('crawl_competitor', { competitorId: comp.id, monitorJobId: jobRecord.id }, {
              jobId: jobRecord.id, // Tie BullMQ job ID to DB job ID
              removeOnComplete: true,
              removeOnFail: 5000
            });
          }
        }
      }

      // Calculate next scan time
      let freqMinutes = 10; // TEMPORARY FOR TESTING (was: product.scan_frequency_minutes || 240)
      if (isPeakHour) {
         // Decrease interval by 30% during peak hours to scan more frequently
         freqMinutes = Math.floor(freqMinutes * 0.7);
      }

      const nextScanAt = new Date(Date.now() + freqMinutes * 60000).toISOString();

      await this.db.client.from('products').update({
        next_scan_at: nextScanAt
      }).eq('id', product.id);

      // Log decision
      await this.db.client.from('monitoring_logs').insert({
        product_id: product.id,
        event_type: 'SCHEDULED_SCAN',
        description: `Queued scans for ${competitors?.length || 0} competitors. Next scan at ${nextScanAt}`,
        metadata: { isPeakHour, appliedFrequencyMinutes: freqMinutes }
      });
    }
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async decayActivityScores() {
     this.logger.log('Decaying stable activity scores...');
     // Fetch all products with activity score > 10
     const { data: products } = await this.db.client
       .from('products')
       .select('id, activity_score')
       .gt('activity_score', 10);
       
     if (products) {
       for (const product of products) {
         const newScore = Math.max(10, (product.activity_score || 50) - 5);
         let newFrequency = 240;
         if (newScore >= 80) newFrequency = 15;
         else if (newScore >= 40) newFrequency = 120;
         else newFrequency = 1440;
         
         await this.db.client.from('products').update({
            activity_score: newScore,
            scan_frequency_minutes: newFrequency
         }).eq('id', product.id);
       }
     }
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async triggerDeliveryWorker() {
    this.logger.log('Triggering Email & WhatsApp Delivery Worker...');
    
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.WEB_APP_URL || 'http://localhost:3000';
    const cronSecret = process.env.CRON_SECRET || '';
    
    try {
      const res = await fetch(`${appUrl}/api/cron/delivery-worker`, {
        method: 'POST',
        headers: {
          'Authorization': cronSecret ? `Bearer ${cronSecret}` : '',
          'Content-Type': 'application/json'
        }
      });
      
      if (!res.ok) {
        this.logger.warn(`Delivery Worker returned status: ${res.status}`);
      } else {
        const data = await res.json();
        if (data.processed > 0) {
           this.logger.log(`Delivery Worker processed ${data.processed} alerts.`);
        }
      }
    } catch (e: any) {
      this.logger.error(`Failed to trigger Delivery Worker: ${e.message}`);
    }
  }
}
