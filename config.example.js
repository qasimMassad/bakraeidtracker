// ============================================================
// Bakra Eid Tracker — Supabase Configuration
// ============================================================
// 1. Copy this file to `config.js` (which is gitignored)
// 2. Fill in your Supabase URL and anon key from your project settings
// 3. The `anon` key is safe to expose client-side — security is enforced
//    by Row Level Security (RLS) policies on the database, not by hiding
//    the key. See README.md for the RLS setup SQL.
// ============================================================

window.APP_CONFIG = {
  SUPABASE_URL: 'YOUR_SUPABASE_URL_HERE',
  SUPABASE_ANON_KEY: 'YOUR_SUPABASE_ANON_KEY_HERE',

  // Optional: change this if you want multiple boards from the same DB
  BOARD_ID: 'mindstorm-bakra-eid-2026'
};
