const mongoose = require('mongoose');

const studentDocumentSchema = new mongoose.Schema({
  student: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Student', 
    required: true 
  },
  
  // Document Information
  documentType: { 
    type: String, 
    enum: [
      '10th-marksheet',
      '12th-marksheet',
      'transfer-certificate',
      'conduct-certificate',
      'aadhar-card',
      'pan-card',
      'birth-certificate',
      'caste-certificate',
      'income-certificate',
      'domicile-certificate',
      'passport-photo',
      'signature',
      'other-certificate',
      'other-document'
    ],
    required: true 
  },
  
  documentName: { 
    type: String, 
    required: true,
    trim: true
  },
  
  description: { 
    type: String, 
    default: '' 
  },
  
  // File Information
  fileUrl: { 
    type: String, 
    required: true 
  },
  
  fileName: { 
    type: String, 
    required: true 
  },
  
  fileSize: { 
    type: Number, 
    default: 0 
  }, // in bytes
  
  fileType: { 
    type: String, 
    default: '' 
  }, // mime type
  
  // Metadata
  uploadedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Faculty',
    required: true
  },
  
  category: {
    type: String,
    enum: ['academic', 'personal', 'certificate', 'identification', 'other'],
    default: 'other'
  },
  
  // Verification
  isVerified: { 
    type: Boolean, 
    default: false 
  },
  
  verifiedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Faculty' 
  },
  
  verifiedAt: { 
    type: Date 
  },
  
  remarks: { 
    type: String, 
    default: '' 
  },
  
  // Status
  status: {
    type: String,
    enum: ['active', 'archived', 'deleted'],
    default: 'active'
  },
  
}, { timestamps: true });

// Indexes for better query performance
studentDocumentSchema.index({ student: 1, documentType: 1 });
studentDocumentSchema.index({ student: 1, status: 1 });
studentDocumentSchema.index({ uploadedBy: 1 });

module.exports = mongoose.model('StudentDocument', studentDocumentSchema);
