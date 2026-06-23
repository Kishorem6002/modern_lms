const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const studentSchema = new mongoose.Schema({
  // Identity
  name:             { type: String, required: true, trim: true },
  email:            { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:         { type: String, required: true },
  registerNumber:   { type: String, default: '', unique: true, sparse: true, trim: true },
  profilePhoto:     { type: String, default: '' },

  // Academic
  department:       { type: mongoose.Schema.Types.ObjectId, ref: 'Department', default: null },
  courses:          [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: [] }],
  program:          { type: String, default: '' },   // e.g. B.Tech, B.Sc, MBA
  batch:            { type: String, default: '' },   // e.g. 2023-2027
  yearOfJoining:    { type: String, default: '' },   // e.g. 2023
  academicYear:     { type: String, default: '' },   // e.g. 1st Year, 2nd Year
  semester:         { type: String, enum: ['', '1', '2', '3', '4', '5', '6', '7', '8'], default: '' },   // e.g. 1, 2, 3 ... 8

  // Personal
  phone:            { type: String, default: '' },
  dateOfBirth:      { type: String, default: '' },   // YYYY-MM-DD
  gender:           { type: String, enum: ['Male', 'Female', 'Other', ''], default: '' },
  address:          { type: String, default: '' },

  // Guardian
  guardianName:     { type: String, default: '' },
  guardianPhone:    { type: String, default: '' },
  guardianRelation: { type: String, default: '' },

  // System
  mentor:           { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', default: null },
  points:           { type: Number, default: 0 },
  completedActivities: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Activity' }],
  status:           { type: String, enum: ['active', 'inactive'], default: 'active' },
}, { timestamps: true });

studentSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

studentSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password);
};

// Add indexes for performance
studentSchema.index({ email: 1 }, { unique: true });
studentSchema.index({ department: 1 });
studentSchema.index({ points: -1 });
studentSchema.index({ status: 1 });
studentSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Student', studentSchema);
