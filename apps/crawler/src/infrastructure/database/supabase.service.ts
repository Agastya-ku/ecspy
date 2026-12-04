import { Injectable, Logger } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as WebSocket from 'ws';
import * as dotenv from 'dotenv';
dotenv.config();

@Injectable()
export class SupabaseService {
  private readonly logger = new Logger(SupabaseService.name);
  public client: SupabaseClient;

  constructor() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

    if (!supabaseUrl) {
      this.logger.error('Supabase URL is missing from environment variables.');
    }
    
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      this.logger.error('CRITICAL: SUPABASE_SERVICE_ROLE_KEY is missing! Background crawler will fail RLS policies.');
    }

    // Node 20 workaround for Supabase
    if (!globalThis.WebSocket) {
      (globalThis as any).WebSocket = WebSocket;
    }

    this.client = createClient(supabaseUrl, supabaseKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      },
      global: {
        headers: { 'x-my-custom-header': 'crawler' }
      },
      realtime: {
        params: {
          eventsPerSecond: 10,
        }
      }
    });
    
    this.logger.log('Connected to Supabase via Service Role Client');
  }
}
