const { Pool } = require('pg');

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'agrisathi_1',
  user: 'postgres',
  password: '2205'
});

pool.query('SELECT id FROM farmers LIMIT 1', (err, res) => {
  if (err) { console.error('DB error:', err.message); pool.end(); return; }
  const farmerId = res.rows[0].id;
  console.log('Using farmer ID:', farmerId);

  // Check table columns
  pool.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'farm_schedules' ORDER BY ordinal_position", (err2, res2) => {
    if (err2) { console.error('DB error:', err2.message); pool.end(); return; }
    console.log('Table columns count:', res2.rows.length);

    // Use the farmerService createFarmerSchedule approach instead
    // Just test the API directly with the schedule we need
    const http = require('http');
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/services/crop-advice?schedule_id=test',
      method: 'GET',
      headers: {'Content-Type':'application/json'}
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        console.log('API Response Status:', res.statusCode);
        console.log('API Response Body:', data);
        pool.end();
      });
    });

    req.on('error', (e) => {
      console.error('Request error:', e.message);
      pool.end();
    });

    req.end();
  });
});