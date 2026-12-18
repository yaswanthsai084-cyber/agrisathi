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
  const regMobile = '9000000002';
  let token = null;

  // 1. Register a new farmer
  console.log('=== REGISTRATION TEST ===');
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

  // 2. Try duplicate registration
  console.log('\n=== DUPLICATE REGISTRATION TEST ===');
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

  // 3. Login with correct credentials
  console.log('\n=== LOGIN TEST (correct) ===');
  try {
    const login = await request({ ...base, path: '/auth/login' }, {
      mobile: regMobile,
      password: 'TestPass123'
    });
    console.log('Login correct:', login.status, JSON.stringify(login.body));
    token = login.body.data && login.body.data.token;
    console.log('Token:', token ? token.substring(0, 30) + '...' : 'NONE');
  } catch(e) { console.log('Login correct error:', e.message); }

  // 4. Login with wrong password
  console.log('\n=== LOGIN TEST (wrong password) ===');
  try {
    const badLogin = await request({ ...base, path: '/auth/login' }, {
      mobile: regMobile,
      password: 'WrongPassword123'
    });
    console.log('Login wrong pass:', badLogin.status, JSON.stringify(badLogin.body));
  } catch(e) { console.log('Login wrong pass error:', e.message); }

  // 5. Login with unknown mobile
  console.log('\n=== LOGIN TEST (unknown mobile) ===');
  try {
    const unknownLogin = await request({ ...base, path: '/auth/login' }, {
      mobile: '9999999999',
      password: 'TestPass123'
    });
    console.log('Login unknown mobile:', unknownLogin.status, JSON.stringify(unknownLogin.body));
  } catch(e) { console.log('Login unknown error:', e.message); }

  // 6. Test protected endpoint with valid token
  console.log('\n=== PROTECTED ENDPOINT TEST (valid token) ===');
  if (token) {
    try {
      const me = await request({
        hostname: 'localhost', port: 5000, path: '/auth/me', method: 'GET',
        headers: { Authorization: 'Bearer ' + token }
      });
      console.log('Auth me:', me.status, JSON.stringify(me.body));
    } catch(e) { console.log('Auth me error:', e.message); }

    // 7. Save farmer profile
    console.log('\n=== SAVE PROFILE TEST ===');
    try {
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
    } catch(e) { console.log('Save profile error:', e.message); }

    // 8. Complete onboarding
    console.log('\n=== COMPLETE ONBOARDING TEST ===');
    try {
      const onboard = await request({ ...base, path: '/farmers/onboarding/complete' }, {}, { Authorization: 'Bearer ' + token });
      console.log('Complete onboarding:', onboard.status, JSON.stringify(onboard.body));
    } catch(e) { console.log('Onboarding error:', e.message); }

    // 9. Test with invalid token
    console.log('\n=== PROTECTED ENDPOINT TEST (invalid token) ===');
    try {
      const badToken = await request({
        hostname: 'localhost', port: 5000, path: '/auth/me', method: 'GET',
        headers: { Authorization: 'Bearer invalid_token_here' }
      });
      console.log('Auth me invalid token:', badToken.status, JSON.stringify(badToken.body));
    } catch(e) { console.log('Auth me invalid token error:', e.message); }

    // 10. Test with no token
    console.log('\n=== PROTECTED ENDPOINT TEST (no token) ===');
    try {
      const noToken = await request({
        hostname: 'localhost', port: 5000, path: '/auth/me', method: 'GET',
        headers: {}
      });
      console.log('Auth me no token:', noToken.status, JSON.stringify(noToken.body));
    } catch(e) { console.log('Auth me no token error:', e.message); }
  }
}

test().catch(console.error);
