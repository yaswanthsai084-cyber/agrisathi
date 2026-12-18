const http = require('http');

function request(options, body, extraHeaders) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch(e) { resolve({ status: res.statusCode, body: data }); }
      });
    });
    req.on('error', reject);
    req.setHeader('Content-Type', 'application/json');
    if (extraHeaders) {
      Object.keys(extraHeaders).forEach(k => req.setHeader(k, extraHeaders[k]));
    }
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function test() {
  const base = { hostname: 'localhost', port: 5000, path: '/api', method: 'POST', headers: {} };

  // Test health
  try {
    const h = await request({ hostname: 'localhost', port: 5000, path: '/health', method: 'GET' });
    console.log('Health:', h.status, JSON.stringify(h.body));
  } catch(e) { console.log('Health error:', e.message); }

  // Register a new farmer
  const regMobile = '9000000001';
  try {
    const reg = await request({ ...base, path: '/auth/register' }, {
      mobileNumber: regMobile,
      fullName: 'Test Farmer',
      password: 'TestPass123',
      confirmPassword: 'TestPass123',
      preferredLanguage: 'en'
    });
    console.log('Register:', reg.status, JSON.stringify(reg.body));
  } catch(e) { console.log('Register error:', e.message); }

  // Try duplicate registration
  try {
    const dup = await request({ ...base, path: '/auth/register' }, {
      mobileNumber: regMobile,
      fullName: 'Test Farmer',
      password: 'TestPass123',
      confirmPassword: 'TestPass123',
      preferredLanguage: 'en'
    });
    console.log('Duplicate register:', dup.status, JSON.stringify(dup.body));
  } catch(e) { console.log('Dup register error:', e.message); }

  // Login with correct credentials
  try {
    const login = await request({ ...base, path: '/auth/login' }, {
      mobile: regMobile,
      password: 'TestPass123'
    });
    console.log('Login correct:', login.status, JSON.stringify(login.body));
    const token = login.body.data && login.body.data.token;

    // Test protected endpoint with valid token
    if (token) {
      const me = await request({
        hostname: 'localhost', port: 5000, path: '/auth/me', method: 'GET',
        headers: { Authorization: 'Bearer ' + token }
      });
      console.log('Auth me with valid token:', me.status, JSON.stringify(me.body));

      // Save profile
      const profile = await request({ ...base, path: '/farmers/profile' }, {
        fullName: 'Test Farmer',
        preferredLanguage: 'en',
        district: 'Guntur',
        soilType: 'black',
        season: 'kharif',
        waterSource: 'canal',
        crop: 'paddy',
        landSizeAcres: 2,
        sowingDays: 20
      }, { Authorization: 'Bearer ' + token });
      console.log('Save profile:', profile.status, JSON.stringify(profile.body));

      // Complete onboarding
      const onboard = await request({ ...base, path: '/farmers/onboarding/complete' }, {}, { Authorization: 'Bearer ' + token });
      console.log('Complete onboarding:', onboard.status, JSON.stringify(onboard.body));
    }
  } catch(e) { console.log('Login correct error:', e.message); }

  // Login with wrong password
  try {
    const badLogin = await request({ ...base, path: '/auth/login' }, {
      mobile: regMobile,
      password: 'WrongPassword123'
    });
    console.log('Login wrong password:', badLogin.status, JSON.stringify(badLogin.body));
  } catch(e) { console.log('Login wrong pass error:', e.message); }

  // Login with unknown mobile
  try {
    const unknownLogin = await request({ ...base, path: '/auth/login' }, {
      mobile: '9999999999',
      password: 'TestPass123'
    });
    console.log('Login unknown mobile:', unknownLogin.status, JSON.stringify(unknownLogin.body));
  } catch(e) { console.log('Login unknown error:', e.message); }
}

test().catch(console.error);
