import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Create a dummy client if env vars are missing (for build time)
export const supabase: SupabaseClient = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createClient('https://placeholder.supabase.co', 'placeholder-key');

// Check if Supabase is properly configured
export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

// Types for our database
export interface User {
  id: string;
  email: string;
  created_at: string;
}

export interface Scan {
  id: string;
  user_id: string;
  query: string;
  query_type: 'pseudo' | 'name' | 'email';
  score: number;
  results: ScanResult[];
  is_unlocked: boolean;
  created_at: string;
}

export interface ScanResult {
  id: string;
  source: string;
  type: 'profile' | 'mention' | 'image' | 'leak';
  snippet: string;
  date: string;
  confidence: number;
  risk_level: 'low' | 'medium' | 'high';
  url?: string;
}

export interface Payment {
  id: string;
  user_id: string;
  scan_id: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  stripe_session_id?: string;
  created_at: string;
}

