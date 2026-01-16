const http = require('http');

const data = JSON.stringify({
  email: 'kaiozoombi906@gmail.com',
  senha: 'Senha123!'
});

const options = {
  hostname: 'localhost',
  port: 3001,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    const parsed = JSON.parse(body);
    console.log('Resposta:', JSON.stringify(parsed, null, 2));

    if (parsed.token) {
      console.log('\n=== TOKEN RECEBIDO ===');
      console.log('Token:', parsed.token.substring(0, 50) + '...');
    }
  });
});

req.on('error', (e) => console.error('Erro:', e.message));
req.write(data);
req.end();
