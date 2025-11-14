// supabaseConfig.js
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

export const SUPABASE_URL = "https://psgyowwndyfhwyiyarvn.supabase.co";
export const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBzZ3lvd3duZHlmaHd5aXlhcnZuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI2NjI2NzYsImV4cCI6MjA3ODIzODY3Nn0.y2072nGf9TlrzNCUX3oR7_buy6ATTFlfWXgkD6YDQGQ";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);