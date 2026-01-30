/**
 * Supabase Client Initialization
 * Exports a configured Supabase client for database operations
 * Single-user mode: RLS is disabled, authentication not required
 */

import { createClient } from '@supabase/supabase-js';

// Environment variables must have VITE_ prefix to be exposed to browser
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error(
    'Missing Supabase environment variables. Ensure .env.local contains VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY'
  );
}

/**
 * Initialize Supabase client
 * No authentication needed (single-user mode, RLS disabled)
 */
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/**
 * Test the Supabase connection
 * Useful for debugging connection issues
 */
export const testConnection = async () => {
  try {
    const { count, error } = await supabase
      .from('ideas')
      .select('*', { count: 'exact', head: true });

    if (error) {
      console.error('Supabase connection test failed:', error);
      return false;
    }

    console.log('Supabase connection successful. Ideas count:', count);
    return true;
  } catch (error) {
    console.error('Supabase connection test error:', error);
    return false;
  }
};
