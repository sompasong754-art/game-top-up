import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Game {
  id: string;
  name: string;
  slug: string;
  image_url: string;
  category: string;
  is_active: boolean;
  created_at: string;
}

export interface GamePackage {
  id: string;
  game_id: string;
  name: string;
  amount: number;
  price: number;
  is_popular: boolean;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  game_id: string;
  package_id: string;
  player_id: string;
  customer_email: string;
  amount: number;
  status: 'pending' | 'paid' | 'completed' | 'cancelled';
  payment_proof_url?: string;
  qr_code_ref: string;
  created_at: string;
  updated_at: string;
  games?: Game;
  game_packages?: GamePackage;
}
