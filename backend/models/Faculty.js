const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const facultySchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:     { type: String, required: true },
  employeeId:   { type: String, default: '', trim: true },
  department:   { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  designation:  { type: String, default: 'Assistant Professor' },
  phone:        { type: String, default: '' },
  profilePhoto: { type: String, default: '' },
  subjects:     [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  role:         { type: String, default: 'faculty' },
  status:       { type: String, enum: ['active', 'inactive'], default: 'active' },
}, { timestamps: true });

facultySchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

facultySchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('Faculty', facultySchema);
