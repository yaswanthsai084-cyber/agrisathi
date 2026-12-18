const { Pool } = require('pg');
const pool = new Pool({
  host: 'localhost', port: 5432, database: 'agrisathi_1', user: 'postgres', password: '2205'
});
pool.query('SELECT id, full_name, mobile_number, password_hash, preferred_language, district, soil_type FROM farmers LIMIT 10').then(r => {
  console.log('Farmers count:', r.rows.length);
  r.rows.forEach(f => {
    console.log('ID:', f.id, 'Mobile:', f.mobile_number, 'Name:', f.full_name, 'Hash starts with:', f.password_hash ? f.password_hash.substring(0,20) : 'NULL', 'Hash length:', f.password_hash ? f.password_hash.length : 0, 'District:', f.district, 'Soil:', f.soil_type);
  });
}).catch(e => console.error('Error:', e.message)).finally(() => pool.end());
