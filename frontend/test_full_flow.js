const http = require('http');

function post(path, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body || {});
    const options = {
      hostname: 'localhost', port: 5000, path: '/api' + path, method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': data.length }
    };
    const req = http.request(options, (res) => {
      let respData = '';
      res.on('data', chunk => respData += chunk);
      res.on('end', () => resolve({ status: res.statusCode, body: respData }));
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function get(path, token) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost', port: 5000, path: '/api' + path, method: 'GET',
      headers: token ? { 'Authorization': 'Bearer ' + token } : {}
    };
    const req = http.request(options, (res) => {
      let respData = '';
      res.on('data', chunk => respData += chunk);
      res.on('end', () => resolve({ status: res.statusCode, body: respData }));
    });
    req.on('error', reject);
    req.end();
  });
}

async function test() {
  const mobile = '9' + Math.floor(Math.random() * 900000000 + 100000000);
  console.log('Using mobile:', mobile);

  // Register
  const r1 = await post('/auth/register', {
    mobileNumber: mobile,
    fullName: 'Test Farmer',
    password: 'TestPass123',
    confirmPassword: 'TestPass123',
    preferredLanguage: 'en'
  });
  const r1data = JSON.parse(r1.body);
  console.log('1. Register:', r1.status, r1data.success ? '✅' : '❌', '-', r1data.message);

  // Login
  const r2 = await post('/auth/login', { mobile: mobile, password: 'TestPass123' });
  console.log('2. Login:', r2.status, r2.body ? JSON.parse(r2.body).success ? '✅' : '❌' : 'FAILED');
  const r2data = JSON.parse(r2.body);
  const token = r2data.success ? r2data.data.token : null;
  const farmerId = r2data.success ? r2.data.data.farmer.id : null;
  console.log('   Token:', token ? token.substring(0, 20) + '...' : 'N/A');
  console.log('   Farmer ID:', farmerId);

  // Create farm schedule
  const r3 = await post('/api/farm-schedules', {
    farmName: 'Test Farm',
    farmLocation: 'Test Village, Guntur',
    district: 'Guntur',
    season: 'kharif',
    waterSource: 'borewell',
    crop: 'paddy',
    landSize: 2,
    soilType: 'red',
    sowingDate: '2024-06-01'
  }, token);
  console.log('3. Create farm schedule:', r3.status, r3.data ? JSON.parse(r3.data).success ? '✅' : '❌' : 'FAILED');
  const r3data = JSON.parse(r3.body);
  const scheduleId = r3data.success ? r3data.data.id : null;
  console.log('   Schedule ID:', scheduleId);

  // Crop advice
  if (scheduleId) {
    const r4 = await get('/services/crop-advice?schedule_id=' + scheduleId, token);
    console.log('4. Crop advice:', r4.status, r4.data ? JSON.parse(r4.data).success ? '✅ SUCCESS' : '❌ FAILED' : 'FAILED');
    if (r4.status === 200) {
      const d = JSON.parse(r4.data).data;
      console.log('   Crop:', d.crop);
      console.log('   Summary:', d.summary ? d.summary.substring(0, 100) : 'N/A');
      console.log('   Fertilizers:', d.fertilizers ? d.fertilizers.length : 0, 'items');
      console.log('   Irrigation:', d.irrigation ? 'Yes' : 'No');
      console.log('   Pests/Diseases:', d.pestsAndDiseases ? d.pestsAndDiseases.length : 0, 'items');
      console.log('   Weekly Schedule:', d.weeklySchedule ? d.weeklySchedule.length : 0, 'weeks');
      console.log('   Warnings:', d.warnings ? d.warnings.length : 0, 'items');
    } else {
      console.log('   Error:', r4.body ? r4.body.substring(0, 200) : 'No body');
    }
  }

  console.log('\n=== TEST COMPLETE ===');
}

test().catch(e => console.error('Error:', e.message));