import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://ifqvnzunszqcrcllmejq.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlmcXZuenVuc3pxY3JjbGxtZWpxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY2NDQyOTcsImV4cCI6MjA3MjEyMDI5N30.hqhLkxhvvjsQ7iYcIfEiZwK0x7PbvtIE_ZlmPvrv0Mc';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  localStorage: AsyncStorage,
} as any);

export default supabase;
