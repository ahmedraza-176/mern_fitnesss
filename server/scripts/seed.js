const mongoose = require('mongoose');
const connectDatabase = require('../src/config/database');
const { ensureSeedData } = require('../src/services/seed.service');

(async () => {
  await connectDatabase();
  await ensureSeedData({ reset: process.argv.includes('--reset') });
  await mongoose.disconnect();
  console.log('Seeding finished.');
})().catch((e) => { console.error(e.message); process.exit(1); });
