// ============================================================
// Bakra Eid Tracker — Vercel Build Step
// ============================================================
// Reads environment variables set in Vercel project settings
// and writes them into config.js so the static page can use them.
// This runs once per deploy on Vercel's build servers — your
// credentials never live in the git repo.
// ============================================================

const fs = require('fs');

const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || '';
const BOARD_ID = process.env.BOARD_ID || 'mindstorm-bakra-eid-2026';

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('');
  console.error('❌  Missing required environment variables.');
  console.error('   Set SUPABASE_URL and SUPABASE_ANON_KEY in Vercel:');
  console.error('   Project → Settings → Environment Variables');
  console.error('');
  process.exit(1);
}

const configContent = `window.APP_CONFIG = {
  SUPABASE_URL: ${JSON.stringify(SUPABASE_URL)},
  SUPABASE_ANON_KEY: ${JSON.stringify(SUPABASE_ANON_KEY)},
  BOARD_ID: ${JSON.stringify(BOARD_ID)}
};
`;

fs.writeFileSync('config.js', configContent);

console.log('✓  config.js generated from environment variables');
console.log('   SUPABASE_URL:', SUPABASE_URL.slice(0, 30) + '...');
console.log('   BOARD_ID:', BOARD_ID);
