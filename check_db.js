const { Client } = require('pg');
const client = new Client({ connectionString: 'postgresql://ecspy:password@localhost:5432/ecspy?schema=public' });
async function check() {
  await client.connect();
  const res = await client.query("SELECT event_type, description, created_at FROM monitoring_logs ORDER BY created_at DESC LIMIT 5");
  console.log('Logs:', res.rows);
  const sys = await client.query("SELECT * FROM system_settings LIMIT 1");
  console.log('System Settings:', sys.rows);
  await client.end();
}
check().catch(console.error);
