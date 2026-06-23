const mongoose = require('mongoose');

// 1. Opportunity Collection (Master list of hackathons, jobs, etc.)
const opportunitySchema = new mongoose.Schema({
  title:          { type: String, required: true },
  platform:       { type: String, enum: ['Unstop', 'Devfolio', 'Naukri', 'Internshala', 'LinkedIn', 'Manual'], required: true },
  type:           { type: String, enum: ['Hackathon', 'Contest', 'Internship', 'Job', 'Workshop', 'Scholarship'], required: true },
  description:    { type: String, default: '' },
  requiredSkills: [{ type: String }],
  eligibility:    { type: String, default: '' },
  location:       { type: String, default: 'Remote' },
  mode:           { type: String, enum: ['Online', 'Offline', 'Hybrid'], default: 'Online' },
  deadline:       { type: Date, required: true },
  reward:         { type: String, default: '' }, // Prize/Stipend/Package
  externalUrl:    { type: String, required: true },
  sourceType:     { type: String, enum: ['api', 'manual', 'redirect'], default: 'redirect' },
  createdBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  isActive:       { type: Boolean, default: true }
}, { timestamps: true });

// 2. StudentOpportunity (Personalized recommendation & tracking)
const studentOpportunitySchema = new mongoose.Schema({
  student:      { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  opportunity:  { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity', required: true },
  status:       { type: String, enum: ['recommended', 'viewed', 'saved', 'registered', 'applied', 'completed', 'rejected'], default: 'recommended' },
  matchScore:   { type: Number, default: 0 },
  viewedAt:     { type: Date },
  savedAt:      { type: Date },
  clickedAt:    { type: Date },
  registeredAt: { type: Date },
  completedAt:  { type: Date },
  notes:        { type: String, default: '' }
}, { timestamps: true });

// 3. PlatformConfig (Admin settings for external platform APIs)
const platformConfigSchema = new mongoose.Schema({
  platformName:    { type: String, required: true, unique: true },
  apiBaseUrl:      { type: String },
  apiKeyEncrypted: { type: String },
  integrationMode: { type: String, enum: ['api', 'redirect', 'manual'], default: 'redirect' },
  isEnabled:       { type: Boolean, default: true }
}, { timestamps: true });

// 4. OpportunityEventLog (Audit trail of clicks/actions)
const opportunityEventLogSchema = new mongoose.Schema({
  student:     { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
  opportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity' },
  action:      { type: String, required: true }, // e.g., 'click_apply', 'mark_registered'
  platform:    { type: String },
  metadata:    { type: Object }
}, { timestamps: true });

module.exports = {
  Opportunity: mongoose.model('Opportunity', opportunitySchema),
  StudentOpportunity: mongoose.model('StudentOpportunity', studentOpportunitySchema),
  PlatformConfig: mongoose.model('PlatformConfig', platformConfigSchema),
  OpportunityEventLog: mongoose.model('OpportunityEventLog', opportunityEventLogSchema)
};
