const app = require('./app');
const connectDatabase = require('./config/database');
const { port, nodeEnv } = require('./config/env');
const { ensureSeedData } = require('./services/seed.service');

async function start() {
  await connectDatabase();
  await ensureSeedData();
  const server = app.listen(port, () => console.log(`ElevFit API listening on http://localhost:${port} (${nodeEnv})`));

  const shutdown = (signal) => {
    console.log(`${signal} received. Closing server...`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start().catch((error) => {
  console.error('Server startup failed:', error.message);
  process.exit(1);
});
