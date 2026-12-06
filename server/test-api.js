// Run: node test-api.js YOUR_MOBILE YOUR_PASSWORD
const [, , mobile, password] = process.argv;
const BASE = 'http://localhost:5000/api';

const call = async (method, path, body, token) => {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json() };
};

try {
  console.log('1. Checking server...');
  console.log('  ', (await call('GET', '/health')).data);

  console.log('2. Logging in...');
  const login = await call('POST', '/auth/login', { mobile, password });
  console.log('  ', login.status, login.data.user || login.data);
  if (!login.data.token) process.exit(1);

  console.log('3. Saving a result...');
  const save = await call('POST', '/results', { kind: 'typing', mode: 'API test', wpm: 30, accuracy: 95 }, login.data.token);
  console.log('  ', save.status, save.data);

  console.log('4. Reading summary...');
  console.log('  ', (await call('GET', '/results/summary', null, login.data.token)).data);
} catch (err) {
  console.log('ERROR:', err.message);
}