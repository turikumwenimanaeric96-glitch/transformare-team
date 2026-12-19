(function(){
 const c = window.TRANSFORMARE_CONFIG;
 window.sb = window.supabase.createClient(
   c.SUPABASE_URL,
   c.SUPABASE_PUBLISHABLE_KEY
 );
})();
