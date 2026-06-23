const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: require('path').join(__dirname, '../.env') });

const Department = require('../models/Department');

const departments = [
  { name: 'Computer Science & Engineering', code: 'CSE', programs: ['B.Tech', 'M.Tech', 'Ph.D'] },
  { name: 'Electronics & Communication Engineering', code: 'ECE', programs: ['B.Tech', 'M.Tech'] },
  { name: 'Mechanical Engineering', code: 'MECH', programs: ['B.Tech', 'M.Tech'] },
  { name: 'Civil Engineering', code: 'CIVIL', programs: ['B.Tech', 'M.Tech'] },
  { name: 'Information Technology', code: 'IT', programs: ['B.Tech', 'MCA'] },
  { name: 'Business Administration', code: 'MBA', programs: ['MBA', 'BBA'] },
  { name: 'Mathematics & Science', code: 'MATH', programs: ['B.Sc', 'M.Sc'] },
];

mongoose.connect(process.env.MONGO_URI).then(async () => {
  let created = 0;
  for (const d of departments) {
    const exists = await Department.findOne({ code: d.code });
    if (!exists) {
      await Department.create({ ...d, status: 'active' });
      console.log(`✅ Created: ${d.name}`);
      created++;
    } else {
      console.log(`⏭  Skipped (exists): ${d.name}`);
    }
  }
  console.log(`\nDone. ${created} department(s) added.`);
  process.exit(0);
}).catch((err) => { console.error(err); process.exit(1); });
