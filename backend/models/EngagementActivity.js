const mongoose = require('mongoose');

const engagementActivitySchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, required: true },
  type: {
    type: String,
    enum: ['contest', 'hackathon', 'event', 'assessment'],
    required: true,
  },
  startDate:   { type: String, required: true },
  endDate:     { type: String, required: true },
  venue:       { type: String, default: '' },
  registrationLink: { type: String, default: '' },
  maxParticipants:  { type: Number, default: 0 },  // 0 = unlimited
  prizes:      { type: String, default: '' },
  resources:   [{ label: String, url: String }],

  // Audience targeting
  audience: {
    allStudents:      { type: Boolean, default: true },
    departments:      [{ type: mongoose.Schema.Types.ObjectId, ref: 'Department' }],
    specificStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
  },

  status: {
    type: String,
    enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'upcoming',
  },

  createdBy:   { type: mongoose.Schema.Types.ObjectId, refPath: 'createdByRole' },
  createdByRole: { type: String, enum: ['Admin', 'Faculty'], default: 'Admin' },

  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],

  results: [{
    student:  { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    rank:     { type: Number },
    score:    { type: Number },
    remarks:  { type: String, default: '' },
  }],

  isPublished: { type: Boolean, default: true },
}, { timestamps: true });

// Index for fast audience-based queries
engagementActivitySchema.index({ 'audience.departments': 1 });
engagementActivitySchema.index({ 'audience.specificStudents': 1 });
engagementActivitySchema.index({ type: 1, status: 1 });

module.exports = mongoose.model('EngagementActivity', engagementActivitySchema);
