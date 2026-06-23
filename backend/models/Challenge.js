const mongoose = require('mongoose');

const challengeSchema = new mongoose.Schema({
  // Basic Information
  title: { type: String, required: true },
  description: { type: String, required: true },
  
  // Challenge Type
  challengeType: { 
    type: String, 
    enum: ['coding', 'quiz', 'project', 'general'], 
    default: 'coding',
    required: true 
  },
  
  // Coding Platform Integration
  platform: { 
    type: String, 
    enum: ['leetcode', 'hackerrank', 'codechef', 'codeforces', 'geeksforgeeks', 'custom', 'other'],
    default: 'custom'
  },
  platformUrl: { type: String, default: '' }, // Direct link to the problem
  problemId: { type: String, default: '' }, // Platform-specific problem ID
  
  // Difficulty & Category
  difficulty: { 
    type: String, 
    enum: ['easy', 'medium', 'hard', 'expert'], 
    default: 'medium' 
  },
  category: { 
    type: String, 
    default: 'algorithms' 
  }, // e.g., algorithms, data-structures, dynamic-programming, etc.
  tags: [{ type: String }], // e.g., ['arrays', 'sorting', 'binary-search']
  
  // Gamification
  points: { type: Number, required: true, default: 100 },
  badge: { type: String, default: '' },
  reward: { type: String, default: '' },
  level: { type: Number, default: 1 },
  
  // Time & Constraints
  startDate: { type: String, default: '' }, // YYYY-MM-DD
  endDate: { type: String, default: '' }, // YYYY-MM-DD
  timeLimit: { type: Number, default: 0 }, // in minutes (0 = no limit)
  
  // Audience Targeting
  audience: {
    allStudents: { type: Boolean, default: true },
    departments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Department' }],
    specificStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
    academicYears: [{ type: String }], // e.g., ['1st Year', '2nd Year']
    semesters: [{ type: String }], // e.g., ['1', '2', '3']
  },
  
  // Resources & Hints
  resources: [{
    label: { type: String },
    url: { type: String },
  }],
  hints: [{ type: String }],
  
  // Submissions & Tracking
  submissions: [{
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    submittedAt: { type: Date, default: Date.now },
    status: { 
      type: String, 
      enum: ['pending', 'accepted', 'wrong-answer', 'time-limit-exceeded', 'runtime-error', 'completed'], 
      default: 'pending' 
    },
    platformSubmissionUrl: { type: String, default: '' }, // Link to their submission on platform
    screenshotUrl: { type: String, default: '' }, // Screenshot of accepted solution
    remarks: { type: String, default: '' },
    pointsAwarded: { type: Number, default: 0 },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' },
    verifiedAt: { type: Date },
  }],
  
  // Status
  isActive: { type: Boolean, default: true },
  isPublished: { type: Boolean, default: true },
  
  // Creator
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  
}, { timestamps: true });

// Indexes for better query performance
challengeSchema.index({ challengeType: 1, difficulty: 1 });
challengeSchema.index({ platform: 1 });
challengeSchema.index({ isActive: 1, isPublished: 1 });
challengeSchema.index({ 'audience.allStudents': 1 });
challengeSchema.index({ startDate: 1, endDate: 1 });

module.exports = mongoose.model('Challenge', challengeSchema);
