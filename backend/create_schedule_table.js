const { Pool } = require('pg');

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'agrisathi_1',
  user: 'postgres',
  password: '2205'
});

const sql = `CREATE TABLE IF NOT EXISTS farm_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
  schedule_name TEXT,
  farm_name TEXT,
  crop_name TEXT NOT NULL,
  crop_variety TEXT,
  soil_type TEXT,
  soil_details TEXT,
  season TEXT,
  water_source TEXT,
  irrigation_method TEXT,
  land_size NUMERIC,
  land_unit TEXT DEFAULT 'acres',
  sowing_date DATE,
  days_after_sowing INTEGER DEFAULT 0,
  current_growth_stage TEXT,
  state TEXT,
  district TEXT,
  mandal TEXT,
  village TEXT,
  latitude NUMERIC,
  longitude NUMERIC,
  preferred_language VARCHAR(10) DEFAULT 'en',
  status VARCHAR(20) DEFAULT 'Active',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
)`;

pool.query(sql, (err, res) => {
  if (err) console.error('Error creating table:', err.message, err.detail);
  else console.log('farm_schedules table created successfully');
  pool.end();
});