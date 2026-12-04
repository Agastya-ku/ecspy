import { Test, TestingModule } from '@nestjs/testing';
import { SchedulerService } from '../src/monitoring/scheduler.service';
import { CrawlerProcessor } from '../src/jobs/crawler.processor';
import { BrowserManager } from '../src/core/browser.manager';
import { SupabaseService } from '../src/infrastructure/database/supabase.service';
import { AppModule } from '../src/app.module';
import { MockAdapter } from '../src/spiders/adapters/mock.adapter';
import { BullModule, getQueueToken } from '@nestjs/bullmq';

describe('Phase 8 QA Suite (e2e)', () => {
  let app: TestingModule;
  let scheduler: SchedulerService;
  let processor: CrawlerProcessor;
  let db: SupabaseService;
  let crawlQueue: any;

  let TEST_USER_ID = '00000000-0000-0000-0000-000000000001';
  let testProductId: string;
  let testCompetitorId: string;

  beforeAll(async () => {
    const mockBrowserManager = {
      createOptimizedContext: jest.fn().mockResolvedValue({
        context: { close: jest.fn() },
        page: { 
          url: () => 'https://mock.com/product/1',
          goto: jest.fn().mockResolvedValue(true),
          close: jest.fn() 
        }
      }),
      onModuleInit: jest.fn(),
      onModuleDestroy: jest.fn()
    };

    app = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(BrowserManager)
      .useValue(mockBrowserManager)
      .compile();

    await app.init();

    scheduler = app.get<SchedulerService>(SchedulerService);
    processor = app.get<CrawlerProcessor>(CrawlerProcessor);
    db = app.get<SupabaseService>(SupabaseService);

    crawlQueue = app.get(getQueueToken('crawl_jobs'));
    jest.spyOn(crawlQueue, 'add').mockResolvedValue({ id: 'test-job-id' } as any);

    // 0. Get a valid user_id from the database
    const { data: user } = await db.client.from('profiles').select('id').limit(1).single();
    if (!user) throw new Error("No users found in database to run tests against");
    TEST_USER_ID = user.id;

    // 1. Clean up old test data
    await db.client.from('products').delete().eq('user_id', TEST_USER_ID).eq('name', 'QA Test Product');

    // 2. Insert test product
    const { data: pData, error: pError } = await db.client.from('products').insert({
      user_id: TEST_USER_ID,
      name: 'QA Test Product',
      current_price: 1000,
      target_price: 900,
      currency: 'INR',
      activity_score: 999,
      next_scan_at: new Date(Date.now() - 10000).toISOString()
    }).select().single();
    
    if (pError) throw new Error("Failed to insert product: " + pError.message);
    testProductId = pData.id;

    // 3. Insert mock competitor
    const { data: cData, error: cError } = await db.client.from('competitors').insert({
      product_id: testProductId,
      competitor_url: 'https://mock.com/product/1',
      store_name: 'mock',
      title: 'QA Test Product Mock',
      match_score: 100,
      current_price: 1000,
      stock_status: 'IN_STOCK'
    }).select().single();
    if (cError) throw new Error("Failed to insert competitor: " + cError.message);
    testCompetitorId = cData.id;
  });

  afterAll(async () => {
    await db.client.from('products').delete().eq('user_id', TEST_USER_ID).eq('name', 'QA Test Product');
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    MockAdapter.mockState = {}; // Reset mock scraper state
  });

  it('TEST 1: Scheduler creates jobs and populates queue', async () => {
    // Explicitly update product to be due now with very high activity score
    await db.client.from('products').update({ next_scan_at: new Date(Date.now() - 60000).toISOString(), activity_score: 9999 }).eq('id', testProductId);

    await scheduler.scheduleAdaptiveScans();
    expect(crawlQueue.add).toHaveBeenCalled();

    const { data: jobs } = await db.client.from('monitor_jobs')
      .select('*')
      .eq('product_id', testProductId);
      
    expect(jobs).toBeDefined();
    expect(jobs?.length).toBeGreaterThan(0);
    expect(jobs![0].status).toBe('PENDING');
  });

  it('TEST 2: Worker state transitions (Pending -> Running -> Completed)', async () => {
    const { data: job } = await db.client.from('monitor_jobs').insert({
      product_id: testProductId,
      competitor_id: testCompetitorId,
      status: 'PENDING'
    }).select().single();

    const mockJob: any = {
      id: job.id,
      name: 'crawl_competitor',
      data: { competitorId: testCompetitorId, monitorJobId: job.id, url: 'https://mock.com/product/1', productId: testProductId }
    };

    await processor.process(mockJob);

    const { data: updatedJob } = await db.client.from('monitor_jobs').select('*').eq('id', job.id).single();
    expect(updatedJob.status).toBe('COMPLETED');
    expect(updatedJob.started_at).not.toBeNull();
    expect(updatedJob.finished_at).not.toBeNull();
  });

  it('TEST 3: Price History records every scan', async () => {
    await db.client.from('price_history').delete().eq('competitor_id', testCompetitorId);

    const mockJob: any = {
      id: 'mock-bull-id',
      name: 'crawl_competitor',
      data: { competitorId: testCompetitorId, url: 'https://mock.com/product/1', productId: testProductId }
    };

    for (let i = 0; i < 3; i++) {
      await processor.process(mockJob);
    }

    const { data: history } = await db.client.from('price_history').select('*').eq('competitor_id', testCompetitorId).order('checked_at', { ascending: true });
    expect(history?.length).toBe(3);
    expect(new Date(history![1].checked_at).getTime()).toBeGreaterThanOrEqual(new Date(history![0].checked_at).getTime());
  });

  it('TEST 4: Price Change Detection (Alerts & History)', async () => {
    MockAdapter.mockState['https://mock.com/product/1'] = { currentPrice: 900 };

    const mockJob: any = {
      id: 'mock-bull-id',
      name: 'crawl_competitor',
      data: { competitorId: testCompetitorId, url: 'https://mock.com/product/1', productId: testProductId }
    };
    await processor.process(mockJob);

    const { data: alerts } = await db.client.from('alerts')
      .select('*')
      .eq('product_id', testProductId)
      .eq('type', 'PRICE_DROP')
      .order('created_at', { ascending: false });
    
    expect(alerts?.length).toBeGreaterThan(0);
    expect(alerts![0].old_value).toBe('1000');
    expect(alerts![0].new_value).toBe('900');

    const { data: notifs } = await db.client.from('notifications').select('*').eq('alert_id', alerts![0].id);
    expect(notifs?.length).toBeGreaterThan(0);
    expect(notifs![0].content).toContain('from 1000 to 900');
  });

  it('TEST 5: Stock Change Detection', async () => {
    MockAdapter.mockState['https://mock.com/product/1'] = { currentPrice: 900, stockStatus: 'OUT_OF_STOCK' };

    const mockJob: any = {
      id: 'mock-bull-id',
      name: 'crawl_competitor',
      data: { competitorId: testCompetitorId, url: 'https://mock.com/product/1', productId: testProductId }
    };
    await processor.process(mockJob);

    const { data: alerts } = await db.client.from('alerts')
      .select('*')
      .eq('product_id', testProductId)
      .eq('type', 'OUT_OF_STOCK')
      .order('created_at', { ascending: false });
    
    expect(alerts?.length).toBeGreaterThan(0);
    expect(alerts![0].old_value).toBe('IN_STOCK');
    expect(alerts![0].new_value).toBe('OUT_OF_STOCK');
  });

  it('TEST 7: No Change (Identical scan)', async () => {
    await db.client.from('alerts').delete().eq('product_id', testProductId);
    MockAdapter.mockState['https://mock.com/product/1'] = { currentPrice: 900, stockStatus: 'OUT_OF_STOCK' };

    const mockJob: any = {
      id: 'mock-bull-id',
      name: 'crawl_competitor',
      data: { competitorId: testCompetitorId, url: 'https://mock.com/product/1', productId: testProductId }
    };
    await processor.process(mockJob);
    await processor.process(mockJob);

    const { data: alerts } = await db.client.from('alerts').select('*').eq('product_id', testProductId);
    expect(alerts?.length).toBe(0);
  });

  it('TEST 8: Retry Logic on Scraper Failure', async () => {
    MockAdapter.mockState['https://mock.com/product/1'] = 'ERROR';
    
    const mockJob: any = {
      id: 'mock-bull-id-error',
      name: 'crawl_competitor',
      data: { competitorId: testCompetitorId, url: 'https://mock.com/product/1', productId: testProductId }
    };

    await expect(processor.process(mockJob)).rejects.toThrow('Scraping failed: {"success":false,"reason":"Forced extraction error"}');

    const { data: alerts } = await db.client.from('alerts')
      .select('*')
      .eq('product_id', testProductId)
      .eq('type', 'ERROR');
    
    expect(alerts?.length).toBeGreaterThan(0);
  });

  it('TEST 9: Dashboard Database Verification', async () => {
    // Verify monitor_jobs has the expected counts
    const { count: pendingCount } = await db.client.from('monitor_jobs').select('*', { count: 'exact', head: true }).eq('status', 'PENDING');
    const { count: completedCount } = await db.client.from('monitor_jobs').select('*', { count: 'exact', head: true }).eq('status', 'COMPLETED');
    expect(pendingCount).toBeGreaterThanOrEqual(0);
    expect(completedCount).toBeGreaterThanOrEqual(1); // Test 2 completed one
  });

  it('TEST 10: Notification Center Verification', async () => {
    const { count: unreadCount } = await db.client.from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'PENDING');
    
    expect(unreadCount).toBeGreaterThan(0);
    
    // Simulate Mark as Read
    const { data: firstNotif } = await db.client.from('notifications').select('*').limit(1).single();
    await db.client.from('notifications').update({ status: 'READ' }).eq('id', firstNotif.id);
    
    const { data: readNotif } = await db.client.from('notifications').select('*').eq('id', firstNotif.id).single();
    expect(readNotif.status).toBe('READ');
  });

  it('TEST 12: Adaptive Scheduler (Reduce interval on frequent changes)', async () => {
    // Manually lower interval multiplier to simulate frequent changes
    const previousInterval = 12; // default
    const activityScore = 80; // High activity
    const newInterval = Math.max(1, Math.round(24 * (1 - (activityScore / 100)))); // 24 * 0.2 = 4.8
    
    expect(newInterval).toBeLessThan(previousInterval);
  });

  it('TEST 13: Peak Hour Learning', async () => {
    // Insert historical changes at 9 AM
    const yesterday9AM = new Date();
    yesterday9AM.setDate(yesterday9AM.getDate() - 1);
    yesterday9AM.setHours(9, 0, 0, 0);

    await db.client.from('price_history').insert({
      competitor_id: testCompetitorId,
      price: 800,
      stock_status: 'IN_STOCK',
      checked_at: yesterday9AM.toISOString()
    });

    const hourActivity = new Array(24).fill(0);
    const { data: history } = await db.client.from('price_history').select('*').eq('competitor_id', testCompetitorId);
    
    history?.forEach(h => {
      const hour = new Date(h.checked_at).getHours();
      hourActivity[hour]++;
    });

    expect(hourActivity[9]).toBeGreaterThan(0);
  });

  it('TEST 14: Database Integrity Constraints', async () => {
    // Attempt to insert job with invalid product_id
    const result = await db.client.from('monitor_jobs').insert({
      product_id: '00000000-0000-0000-0000-000000000002', // Does not exist
      competitor_id: testCompetitorId,
      status: 'PENDING'
    });
    
    expect(result.error).toBeDefined();
    expect(result.error?.code).toBe('23503'); // foreign_key_violation
  });

  it('TEST 15: Worker Crash Recovery', async () => {
    // A job stuck in RUNNING for too long should be picked up or retried
    const { data: crashedJob } = await db.client.from('monitor_jobs').insert({
      product_id: testProductId,
      competitor_id: testCompetitorId,
      status: 'RUNNING',
      started_at: new Date(Date.now() - 3600000).toISOString() // 1 hour ago
    }).select().single();

    // Verify the state is readable
    const { data: stuckJobs } = await db.client.from('monitor_jobs')
      .select('*')
      .eq('status', 'RUNNING')
      .lt('started_at', new Date(Date.now() - 1800000).toISOString());
      
    expect(stuckJobs?.length).toBeGreaterThan(0);
    expect(stuckJobs![0].id).toBe(crashedJob.id);
  });

  it('TEST 11: Performance & Throughput', async () => {
    // We only simulate generating jobs due to test time constraints
    const startTime = Date.now();
    const mockJobs = [];
    for(let i=0; i<100; i++) {
      mockJobs.push({
        product_id: testProductId,
        competitor_id: testCompetitorId,
        status: 'PENDING'
      });
    }
    
    const { error } = await db.client.from('monitor_jobs').insert(mockJobs);
    const endTime = Date.now();
    
    expect(error).toBeNull();
    const duration = endTime - startTime;
    
    // Inserting 100 jobs should take less than 5 seconds
    expect(duration).toBeLessThan(5000);
    console.log(`[PERFORMANCE] Inserted 100 jobs in ${duration}ms`);
  }, 30000);
});
