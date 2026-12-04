import { Page } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';

export class ExtractionError extends Error {
  constructor(public message: string, public details: any) {
    super(message);
    this.name = 'ExtractionError';
  }
}

export abstract class AbstractAdapter {
  protected abstract name: string;
  protected diagnostics: string[] = [];

  protected logDiagnostic(message: string) {
    const time = new Date().toISOString().split('T')[1].split('.')[0];
    this.diagnostics.push(`[${time}] ${message}`);
  }

  protected resetDiagnostics() {
    this.diagnostics = [];
  }

  protected parsePrice(priceStr: string | null | undefined): number {
    if (!priceStr) return 0;
    return parseFloat(priceStr.replace(/[^0-9.]/g, '')) || 0;
  }

  protected async saveDebugFiles(page: Page, failedStep: string): Promise<void> {
    try {
      const logsDir = path.join(process.cwd(), 'scraper_logs');
      if (!fs.existsSync(logsDir)) {
        fs.mkdirSync(logsDir, { recursive: true });
      }
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const prefix = `${this.name.toLowerCase()}_fail_${timestamp}`;

      const htmlPath = path.join(logsDir, `${prefix}.html`);
      const imgPath = path.join(logsDir, `${prefix}.jpg`);

      const html = await page.content();
      fs.writeFileSync(htmlPath, html);

      await page.screenshot({ path: imgPath, type: 'jpeg', quality: 60 });

      this.logDiagnostic(`FATAL: Failed at step '${failedStep}'. Saved debug HTML & Screenshot to ${logsDir}`);
    } catch (e) {
      this.logDiagnostic(`Failed to save debug files: ${(e as any).message}`);
    }
  }

  protected async extractWithFallbacks(page: Page, selectors: string[], extractType: 'text' | 'src' | 'value' = 'text'): Promise<string> {
    this.logDiagnostic(`Attempting to extract ${extractType} using ${selectors.length} selectors: ${selectors.join(', ')}`);
    for (const selector of selectors) {
      try {
        let result = '';
        if (extractType === 'text') {
          result = await page.locator(selector).first().textContent({ timeout: 2000 }) || '';
        } else if (extractType === 'src') {
          result = await page.locator(selector).first().getAttribute('src', { timeout: 2000 }) || '';
        } else if (extractType === 'value') {
          result = await page.locator(selector).first().getAttribute('value', { timeout: 2000 }) || '';
        }

        if (result && result.trim() !== '') {
          this.logDiagnostic(`SUCCESS: Selector '${selector}' matched. Extracted length: ${result.trim().length}`);
          return result.trim();
        } else {
          this.logDiagnostic(`SKIP: Selector '${selector}' found but was empty.`);
        }
      } catch (e: any) {
        this.logDiagnostic(`FAIL: Selector '${selector}' timed out or not found.`);
      }
    }
    this.logDiagnostic(`ERROR: All ${selectors.length} selectors failed.`);
    return '';
  }

  protected throwDiagnosticError(step: string, reason: string): never {
    throw new ExtractionError(reason, {
      adapter: this.name,
      step,
      reason,
      diagnostics: this.diagnostics
    });
  }
}
