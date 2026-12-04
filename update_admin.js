const { Client } = require('pg');
const client = new Client({ connectionString: 'postgresql://ecspy:password@localhost:5432/ecspy?schema=public' });

async function run() {
  await client.connect();
  await client.query("ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS whatsapp_number TEXT;");
  console.log('Successfully added whatsapp_number column');
  await client.end();
}

run().catch(console.error);
