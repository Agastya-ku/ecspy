import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const logger = new Logger('CrawlerBootstrap');
  // Initialize as a standalone application (no HTTP server required for workers)
  const app = await NestFactory.createApplicationContext(AppModule);
  
  app.enableShutdownHooks();
  logger.log('Crawler Worker is running and listening for jobs on BullMQ.');
}
bootstrap();
