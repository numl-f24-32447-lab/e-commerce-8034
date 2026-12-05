const { createApp } = require('./app');
const { createPool, initializeDatabase } = require('./db');

async function start() {
  const pool = createPool();
  await initializeDatabase(pool);

  const port = Number(process.env.PORT) || 3000;
  const server = createApp(pool).listen(port, () => {
    console.log(`User API is listening on port ${port}`);
  });

  async function stop() {
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  }

  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

start().catch((error) => {
  console.error('Could not start the User API:', error);
  process.exitCode = 1;
});
