const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  name:        { type: String, required: true, unique: true, trim: true },
  code:        { type: String, required: true, unique: true, trim: true },
  hod:         { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' },
  programs:    [{ type: String }],
  description: { type: String, default: '' },
  status:      { type: String, enum: ['active', 'inactive'], default: 'active' },
}, { timestamps: true });

module.exports = mongoose.model('Department', departmentSchema);
