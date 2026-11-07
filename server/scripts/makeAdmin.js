/** Usage: npm run make-admin -- someone@example.com   (makes an existing user an administrator) */
const mongoose = require('mongoose');
const connectDatabase = require('../src/config/database');
const User = require('../src/models/User');

(async () => {
  const email = (process.argv[2] || '').trim().toLowerCase();
  if (!email) throw new Error('Usage: npm run make-admin -- someone@example.com');
  await connectDatabase();
  const user = await User.findOneAndUpdate({ email }, { role: 'admin' }, { returnDocument: 'after' });
  if (!user) throw new Error(`No user found with email ${email}. Register first.`);
  console.log(`${user.email} is now an administrator.`);
  await mongoose.disconnect();
})().catch((e) => { console.error(e.message); process.exit(1); });
