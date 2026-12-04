const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
  const email = `test+${Date.now()}@example.com`;
  const { data, error } = await supabase.auth.signUp({
    email,
    password: 'Password123!',
  });
  
  if (error) {
    console.error("SignUp Error:", error);
  } else {
    console.log("SignUp Success!");
    console.log("Session:", data.session ? "Active (Email Confirm OFF)" : "Null (Email Confirm ON)");
  }
}

test();
