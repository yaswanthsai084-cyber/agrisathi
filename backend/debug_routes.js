const http = require('http');

function request(options, body) {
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
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function test() {
  // Test various routes
  const routes = [
    { path: '/health', method: 'GET' },
    { path: '/api/auth/register', method: 'POST', body: { mobileNumber: '9000000001', fullName: 'Test', password: 'Test123', confirmPassword: 'Test123' } },
    { path: '/api/auth/login', method: 'POST', body: { mobile: '9000000001', password: 'Test123' } },
    { path: '/api/services/test-debug', method: 'GET' },
  ];
  
  for (const r of routes) {
    try {
      const res = await request({
        hostname: 'localhost', port: 5000, path: r.path, method: r.method, headers: {}
      }, r.body);
      console.log(r.method, r.path, '->', res.status, JSON.stringify(res.body).substring(0, 200));
    } catch(e) {
      console.log(r.method, r.path, '-> ERROR:', e.message);
    }
  }
}

test().catch(console.error);
