const assert = require('node:assert/strict');
const { once } = require('node:events');
const { randomUUID } = require('node:crypto');
const { test } = require('node:test');
const { createApp } = require('../src/app');
const { createPool, initializeDatabase } = require('../src/db');

test('POST /users creates a user in PostgreSQL', async () => {
  const pool = createPool();
  const email = `test-${randomUUID()}@example.test`;
  let server;
  let databaseReady = false;

  try {
    await initializeDatabase(pool);
    databaseReady = true;
    server = createApp(pool).listen(0);
    await once(server, 'listening');

    const response = await fetch(`http://127.0.0.1:${server.address().port}/users`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Shopper',
        email,
        password: 'a-safe-test-password'
      })
    });

    assert.equal(response.status, 201);
    const body = await response.json();
    assert.equal(body.user.name, 'Test Shopper');
    assert.equal(body.user.email, email);
    assert.ok(body.user.id);
    assert.ok(body.user.created_at);

    const storedUser = await pool.query(
      'SELECT id, name, email, password_hash FROM users WHERE email = $1',
      [email]
    );
    assert.equal(storedUser.rowCount, 1);
    assert.equal(storedUser.rows[0].name, 'Test Shopper');
    assert.ok(storedUser.rows[0].password_hash);
    assert.notEqual(storedUser.rows[0].password_hash, 'a-safe-test-password');
  } finally {
    try {
      if (server) {
        await new Promise((resolve, reject) => {
          server.close((error) => error ? reject(error) : resolve());
        });
      }
    } finally {
      try {
        if (databaseReady) {
          await pool.query('DELETE FROM users WHERE email = $1', [email]);
        }
      } finally {
        await pool.end();
      }
    }
  }
});
