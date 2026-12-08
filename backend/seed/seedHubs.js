require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Hub = require('../models/Hub');

const hubs = [
  { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Mumbai Gateway Hub',    city: 'Mumbai',     pincode: '400001', isOperational: true },
  { name: 'Delhi North Hub',       city: 'Delhi',      pincode: '110001', isOperational: true },
  { name: 'Surat Offline Hub',     city: 'Surat',      pincode: '395001', isOperational: false },
  { name: 'Bengaluru Tech Hub',    city: 'Bengaluru',  pincode: '560001', isOperational: true },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Hub.deleteMany({});
  await Hub.insertMany(hubs);
  console.log(`✅ Seeded ${hubs.length} hubs`);
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
