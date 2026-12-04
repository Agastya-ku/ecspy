import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { SupabaseService } from '../infrastructure/database/supabase.service';

@Injectable()
export class LearningService {
  private readonly logger = new Logger(LearningService.name);

  constructor(
    private readonly db: SupabaseService,
    @InjectQueue('crawl_jobs') private crawlQueue: Queue
  ) {}

  async processMarketEvent(
    productId: string, 
    sourceCompetitorId: string, 
    eventType: 'PRICE_DROP' | 'PRICE_INCREASE' | 'STOCK_CHANGE',
    description: string
  ) {
    this.logger.log(`Processing Market Event for product ${productId}: ${eventType}`);

    // 1. Boost Activity Score
    const { data: product } = await this.db.client
      .from('products')
      .select('activity_score')
      .eq('id', productId)
      .single();

    if (product) {
      const newScore = Math.min((product.activity_score || 50) + 20, 100);
      let newFrequency = 240; // default medium

      if (newScore >= 80) newFrequency = 15;
      else if (newScore >= 40) newFrequency = 120;
      else newFrequency = 1440;

      await this.db.client.from('products').update({
        activity_score: newScore,
        scan_frequency_minutes: newFrequency
      }).eq('id', productId);

      this.logger.log(`Adjusted activity score for ${productId} to ${newScore} and frequency to ${newFrequency}m`);

      // 2. Log Monitoring Decision
      await this.db.client.from('monitoring_logs').insert({
        product_id: productId,
        competitor_id: sourceCompetitorId,
        event_type: 'ACTIVITY_SCORE_CHANGED',
        description: `Activity score increased to ${newScore} due to ${eventType}`,
        metadata: { previousScore: product.activity_score, newScore, newFrequency, eventType }
      });
    }

    // 3. Queue React Scans for Other Competitors
    const { data: competitors } = await this.db.client
      .from('competitors')
      .select('id, marketplace')
      .eq('product_id', productId)
      .neq('id', sourceCompetitorId);

    if (competitors && competitors.length > 0) {
      this.logger.log(`Triggering reaction scans for ${competitors.length} competing marketplaces...`);
      
      for (const comp of competitors) {
        // Create monitor_job record
        const { data: jobRecord } = await this.db.client.from('monitor_jobs').insert({
          product_id: productId,
          competitor_id: comp.id,
          status: 'PENDING',
          priority: 1, // High priority
          scheduled_at: new Date().toISOString()
        }).select('id').single();

        if (jobRecord) {
          await this.crawlQueue.add('crawl_competitor', { competitorId: comp.id, monitorJobId: jobRecord.id }, { 
              jobId: jobRecord.id, // Tie BullMQ job ID to DB job ID
              priority: 1, // High priority
              removeOnComplete: true 
          });
        }

        await this.db.client.from('monitoring_logs').insert({
            product_id: productId,
            competitor_id: comp.id,
            event_type: 'REACTION_SCAN_QUEUED',
            description: `Queued reaction scan for ${comp.marketplace} due to market event`,
            metadata: { triggerCompetitorId: sourceCompetitorId, eventType }
        });
      }
    }
  }

  async decayActivityScores() {
    // Cron job will call this occasionally to reduce activity scores for stable products
    this.logger.log('Decaying stable activity scores...');
    // Reduce activity score by 5, down to a minimum of 10
    // Then re-calculate frequencies
    // Left as future DB function or raw query for performance
  }
}
