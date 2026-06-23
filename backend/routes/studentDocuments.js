const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const StudentDocument = require('../models/StudentDocument');
const Student = require('../models/Student');
const { protect, studentOnly } = require('../middleware/auth');
const { sendNotification } = require('../utils/notificationHelper');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads', 'documents');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer configuration for document uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `doc_${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, JPG, PNG, WEBP, DOC, DOCX allowed.'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// ────────────────────────────────────────────────────────────
// FACULTY ROUTES (Upload, Delete, Verify)
// ────────────────────────────────────────────────────────────

// Faculty: Upload document for a student
router.post('/upload/:studentId', protect, (req, res) => {
  if (req.userRole !== 'faculty' && req.userRole !== 'admin') {
    return res.status(403).json({ message: 'Faculty or admin access only' });
  }

  upload.single('document')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    try {
      const { documentType, documentName, description, category } = req.body;

      if (!documentType || !documentName) {
        // Delete uploaded file if validation fails
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ message: 'documentType and documentName are required' });
      }

      // Verify student exists
      const student = await Student.findById(req.params.studentId);
      if (!student) {
        fs.unlinkSync(req.file.path);
        return res.status(404).json({ message: 'Student not found' });
      }

      const document = await StudentDocument.create({
        student: req.params.studentId,
        documentType,
        documentName: documentName.trim(),
        description: description?.trim() || '',
        fileUrl: `/uploads/documents/${req.file.filename}`,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        fileType: req.file.mimetype,
        uploadedBy: req.userRole === 'faculty' ? req.faculty._id : req.admin._id,
        category: category || 'other',
      });

      res.status(201).json(document);
    } catch (error) {
      // Delete uploaded file if database operation fails
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      res.status(400).json({ message: error.message });
    }
  });
});

// Faculty: Get all documents for a student
router.get('/student/:studentId', protect, async (req, res) => {
  try {
    if (req.userRole !== 'faculty' && req.userRole !== 'admin' && req.userRole !== 'student') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Students can only view their own documents
    if (req.userRole === 'student' && req.student._id.toString() !== req.params.studentId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const documents = await StudentDocument.find({
      student: req.params.studentId,
      status: 'active'
    })
      .populate('uploadedBy', 'name email designation')
      .populate('verifiedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(documents);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Faculty: Delete document
router.delete('/:id', protect, async (req, res) => {
  try {
    if (req.userRole !== 'faculty' && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Faculty or admin access only' });
    }

    const document = await StudentDocument.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    // Delete file from filesystem
    const filePath = path.join(__dirname, '..', document.fileUrl);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Soft delete - mark as deleted
    document.status = 'deleted';
    await document.save();

    res.json({ message: 'Document deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Faculty: Verify document
router.put('/:id/verify', protect, async (req, res) => {
  try {
    if (req.userRole !== 'faculty' && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Faculty or admin access only' });
    }

    const { isVerified, remarks } = req.body;

    const document = await StudentDocument.findByIdAndUpdate(
      req.params.id,
      {
        isVerified: isVerified !== undefined ? isVerified : true,
        verifiedBy: req.userRole === 'faculty' ? req.faculty._id : req.admin._id,
        verifiedAt: new Date(),
        remarks: remarks || ''
      },
      { new: true }
    ).populate('student', 'name email');

    if (!document) return res.status(404).json({ message: 'Document not found' });

    // Notify Student
    await sendNotification({
      title: isVerified ? 'Document Verified' : 'Document Updated',
      message: `Your document "${document.documentName}" has been ${isVerified ? 'verified' : 'updated'}. ${remarks ? 'Note: ' + remarks : ''}`,
      type: 'document',
      students: [document.student._id],
      senderId: req.userRole === 'faculty' ? req.faculty._id : null,
      senderModel: req.userRole === 'faculty' ? 'Faculty' : 'Admin'
    });

    res.json({ success: true, data: document });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
});

// Faculty: Update document details (not file)
router.put('/:id', protect, async (req, res) => {
  try {
    if (req.userRole !== 'faculty' && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Faculty or admin access only' });
    }

    const { documentName, description, category, remarks } = req.body;
    const update = {};

    if (documentName) update.documentName = documentName.trim();
    if (description !== undefined) update.description = description.trim();
    if (category) update.category = category;
    if (remarks !== undefined) update.remarks = remarks.trim();

    const document = await StudentDocument.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true }
    )
      .populate('uploadedBy', 'name email')
      .populate('verifiedBy', 'name email');

    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    res.json(document);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ────────────────────────────────────────────────────────────
// STUDENT ROUTES (View Only)
// ────────────────────────────────────────────────────────────

// Student: Get own documents
router.get('/my-documents', protect, studentOnly, async (req, res) => {
  try {
    const documents = await StudentDocument.find({
      student: req.student._id,
      status: 'active'
    })
      .populate('uploadedBy', 'name designation')
      .populate('verifiedBy', 'name')
      .sort({ createdAt: -1 });

    // Group by category
    const grouped = {
      academic: documents.filter(d => d.category === 'academic'),
      personal: documents.filter(d => d.category === 'personal'),
      certificate: documents.filter(d => d.category === 'certificate'),
      identification: documents.filter(d => d.category === 'identification'),
      other: documents.filter(d => d.category === 'other'),
    };

    res.json({ documents, grouped });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ────────────────────────────────────────────────────────────
// ADMIN ROUTES (View All)
// ────────────────────────────────────────────────────────────

// Admin: Get all documents with filters
router.get('/', protect, async (req, res) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Admin access only' });
    }

    const { student, documentType, category, isVerified, status } = req.query;
    const query = {};

    if (student) query.student = student;
    if (documentType) query.documentType = documentType;
    if (category) query.category = category;
    if (isVerified !== undefined) query.isVerified = isVerified === 'true';
    if (status) query.status = status;
    else query.status = 'active'; // Default to active only

    const documents = await StudentDocument.find(query)
      .populate('student', 'name registerNumber email department')
      .populate('uploadedBy', 'name email designation')
      .populate('verifiedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(documents);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
