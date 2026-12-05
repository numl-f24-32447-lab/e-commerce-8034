const crypto = require('node:crypto');
const { promisify } = require('node:util');
const express = require('express');

const scrypt = promisify(crypto.scrypt);

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = await scrypt(password, salt, 64);
  return `${salt}:${hash.toString('hex')}`;
}

function createApp(pool) {
  const app = express();
  app.use(express.json());

  app.post('/users', async (req, res, next) => {
    const { name, email, password } = req.body || {};
    if (
      typeof name !== 'string' || !name.trim() ||
      typeof email !== 'string' || !email.trim() ||
      typeof password !== 'string' || password.length < 8
    ) {
      return res.status(400).json({
        error: 'Name, email, and a password of at least 8 characters are required'
      });
    }

    try {
      const passwordHash = await hashPassword(password);
      const result = await pool.query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, name, email, created_at`,
        [name.trim(), email.trim().toLowerCase(), passwordHash]
      );

      return res.status(201).json({ user: result.rows[0] });
    } catch (error) {
      if (error.code === '23505') {
        return res.status(409).json({ error: 'That email is already registered' });
      }
      return next(error);
    }
  });

  app.use((error, req, res, next) => {
    console.error(error);
    if (res.headersSent) {
      return next(error);
    }
    return res.status(500).json({ error: 'Something went wrong' });
  });

  return app;
}

module.exports = { createApp };
