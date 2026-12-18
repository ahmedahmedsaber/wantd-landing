// Lil Kitchen runs in the same Supabase project as wantd (its tables are all lk_*).
// Keep these two equal to the ones in /config.js. The publishable key is safe in the browser;
// never put the service_role key here.
window.LIL_CONFIG = {
  SUPABASE_URL: 'https://kbdvwmitedbxyijqyzxi.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_X9wTL0wcMEkDm0q4s10kRA_4yBP_1C3',
  // The edge function's URL name (the last part of its Endpoint URL in Supabase).
  FUNCTION: 'smooth-task',
};
