import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';
import { ScheduleModule } from '@nestjs/schedule';
import { DatabaseModule } from './infrastructure/database/database.module';
import { CrawlerProcessor } from './jobs/crawler.processor';
import { BrowserManager } from './core/browser.manager';
import { ProxyManager } from './core/proxy.manager';
import { AdapterRegistry } from './spiders/adapters/adapter.registry';
import { AiGenericAdapter } from './spiders/adapters/ai-generic.adapter';
import { GenericAdapter } from './spiders/adapters/generic.adapter';
import { LearningService } from './monitoring/learning.service';
import { SchedulerService } from './monitoring/scheduler.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    DatabaseModule,
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
      },
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 5000,
        },
        removeOnComplete: 1000,
        removeOnFail: 5000,
      },
    }),
    BullModule.registerQueue({
      name: 'crawl_jobs',
    }),
  ],
  providers: [
    ProxyManager,
    BrowserManager,
    GenericAdapter,
    AdapterRegistry,
    AiGenericAdapter,
    LearningService,
    SchedulerService,
    CrawlerProcessor,
  ],
})
export class AppModule {}
