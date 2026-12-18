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

  const r1 = await post('/auth/register', {
    mobileNumber: mobile,
    fullName: 'Test Farmer',
    password: 'TestPass123',
    confirmPassword: 'TestPass123',
    preferredLanguage: 'en'
  });
  const r1data = JSON.parse(r1.body);
  console.log('1. Register:', r1.status, r1data.success ? 'OK' : 'FAIL', '-', r1data.message);

  const r2 = await post('/auth/login', { mobile: mobile, password: 'TestPass123' });
  console.log('2. Login:', r2.status, r2.data ? JSON.parse(r2.data).success ? 'OK' : 'FAIL' : 'FAIL');
  const r2data = JSON.parse(r2.body);
  const token = r2data.success ? r2data.data.token : null;
  const farmerId = r2data.success ? r2.data.data.farmer.id : null;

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
  console.log('3. Create schedule:', r3.status, r3.data ? JSON.parse(r3.data).success ? 'OK' : 'FAIL' : 'FAIL');
  const r3data = JSON.parse(r3.body);
  const scheduleId = r3data.success ? r3data.data.id : null;
  console.log('   Schedule ID:', scheduleId);

  const r4 = await get('/services/crop-advice?schedule_id=' + scheduleId, token);
  console.log('4. Crop advice:', r4.status, r4.data ? JSON.parse(r4.data).success ? 'OK' : 'FAIL' : 'FAIL', '-', r4.data ? JSON.parse(r4.data).message : '');
  if (r4.status === 200) {
    const d = JSON.parse(r4.data).data;
    console.log('   Crop:', d.crop);
    console.log('   Summary:', d.summary ? d.summary.substring(0, 80) : 'N/A');
    console.log('   Fertilizers:', d.fertilizers ? d.fertilizers.length : 0);
    console.log('   Irrigation:', d.irrigation ? 'Yes' : 'No');
    console.log('   Pests/Diseases:', d.pestsAndDiseases ? d.pestsAndDiseases.length : 0);
    console.log('   Weekly Schedule:', d.weeklySchedule ? d.weeklySchedule.length : 0);
    console.log('   Warnings:', d.warnings ? d.warnings.length : 0);
  } else if (r4.status === 404) {
    console.log('   404 - Crop advice route not found! Check if server is running latest code.');
  } else if (r4.status === 401) {
    console.log('   401 - Auth error. Token may not be passed correctly.');
  } else if (r4.status === 422) {
    console.log('   422 - No active schedule found.');
  } else if (r4.status === 500) {
    console.log('   500 - Server error (this is the bug we are fixing)');
  }
}

test().catch(e => console.error('Error:', e.message));