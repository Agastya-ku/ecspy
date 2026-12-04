import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class ProxyManager {
  private readonly logger = new Logger(ProxyManager.name);
  private proxies: string[] = [];
  private currentIndex = 0;

  constructor() {
    this.loadProxies();
  }

  private loadProxies() {
    const proxyString = process.env.PROXY_LIST || '';
    if (proxyString) {
      this.proxies = proxyString.split(',').map((p) => p.trim());
      this.logger.log(`Loaded ${this.proxies.length} proxies from environment.`);
    } else {
      this.logger.warn('No proxies configured. Using local IP for crawling. This may lead to IP bans.');
    }
  }

  getNextProxy(): { server: string } | undefined {
    if (this.proxies.length === 0) {
      return undefined;
    }
    
    const proxy = this.proxies[this.currentIndex];
    this.currentIndex = (this.currentIndex + 1) % this.proxies.length;
    
    // Simplistic parsing. Assumes format: http://username:password@ip:port or http://ip:port
    return { server: proxy };
  }
}
