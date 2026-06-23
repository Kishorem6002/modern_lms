const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

// Load models
const Admin = require('../models/Admin');
const Department = require('../models/Department');
const Faculty = require('../models/Faculty');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Assignment = require('../models/Assignment');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected for Seeding...');
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const importData = async () => {
  try {
    await connectDB();

    console.log('Clearing existing data...');
    // We will not delete the admin if one exists, just append or reset others.
    // Let's clear just the mock stuff for safety, or clear all and create fresh.
    // For safety, let's just create if it doesn't exist.

    console.log('Creating Departments...');
    const cseDept = await Department.findOneAndUpdate(
      { code: 'CSE' },
      { name: 'Computer Science and Engineering', code: 'CSE', description: 'Computing dept' },
      { upsert: true, new: true }
    );
    const eceDept = await Department.findOneAndUpdate(
      { code: 'ECE' },
      { name: 'Electronics and Communication', code: 'ECE', description: 'Electronics dept' },
      { upsert: true, new: true }
    );

    console.log('Creating Admin...');
    let admin = await Admin.findOne({ email: 'admin@college.edu' });
    if (!admin) {
      admin = await Admin.create({
        name: 'System Admin',
        email: 'admin@college.edu',
        password: 'secure_password'
      });
    }

    console.log('Creating Faculty...');
    let faculty1 = await Faculty.findOne({ email: 'dr.smith@college.edu' });
    if (!faculty1) {
      faculty1 = await Faculty.create({
        name: 'Dr. John Smith',
        email: 'dr.smith@college.edu',
        password: 'password123',
        department: cseDept._id,
        designation: 'Professor'
      });
    }

    console.log('Creating Students...');
    let student1 = await Student.findOne({ email: 'alice@student.edu' });
    if (!student1) {
      student1 = await Student.create({
        name: 'Alice Johnson',
        email: 'alice@student.edu',
        password: 'password123',
        department: cseDept._id,
        registerNumber: '2023CSE001',
        semester: '5',
        points: 500
      });
    }

    let student2 = await Student.findOne({ email: 'bob@student.edu' });
    if (!student2) {
      student2 = await Student.create({
        name: 'Bob Williams',
        email: 'bob@student.edu',
        password: 'password123',
        department: cseDept._id,
        registerNumber: '2023CSE002',
        semester: '5',
        points: 300
      });
    }

    console.log('Creating Courses...');
    let course1 = await Course.findOne({ code: 'CS501' });
    if (!course1) {
      course1 = await Course.create({
        title: 'Advanced Web Development',
        code: 'CS501',
        department: cseDept._id,
        faculty: faculty1._id,
        semester: '5',
        credits: 4,
        enrolledStudents: [student1._id, student2._id]
      });
    } else {
      // Ensure students are enrolled
      await Course.findByIdAndUpdate(course1._id, {
        $addToSet: { enrolledStudents: { $each: [student1._id, student2._id] } }
      });
    }

    console.log('Creating Assignments...');
    let assignment1 = await Assignment.findOne({ title: 'React Frontend Project' });
    if (!assignment1) {
      assignment1 = await Assignment.create({
        title: 'React Frontend Project',
        description: 'Build a full stack React application.',
        course: course1._id,
        department: cseDept._id,
        createdBy: faculty1._id,
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        maxMarks: 100,
        rubrics: [
          { criterion: 'UI Design', maxMarks: 30 },
          { criterion: 'Functionality', maxMarks: 40 },
          { criterion: 'Code Quality', maxMarks: 30 }
        ]
      });
    }

    console.log('Creating Activities...');
    const Activity = require('../models/Activity');
    let activity1 = await Activity.findOne({ title: 'Campus Clean-up Drive' });
    if (!activity1) {
      await Activity.create({
        student: student1._id,
        title: 'Campus Clean-up Drive',
        description: 'Participated in the weekend campus clean-up collecting 5kg of plastic waste.',
        category: 'cleanup',
        status: 'pending',
        pointsAwarded: 0,
        aiVerification: { result: 'real', confidence: 85 }
      });
    }

    console.log('Creating Engagement Activities...');
    const EngagementActivity = require('../models/EngagementActivity');
    let engActivity = await EngagementActivity.findOne({ title: 'Global Tech Hackathon' });
    if (!engActivity) {
      await EngagementActivity.create({
        title: 'Global Tech Hackathon',
        description: 'Join the ultimate 48-hour coding marathon. Build solutions for smart cities and win exciting prizes!',
        type: 'hackathon',
        startDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 5 days from now
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],   // 7 days from now
        venue: 'Main Auditorium / Online',
        maxParticipants: 100,
        prizes: '1st: ₹50,000 | 2nd: ₹25,000',
        status: 'upcoming',
        audience: { allStudents: true, departments: [], specificStudents: [] },
        participants: [],
        isPublished: true,
        createdBy: admin._id,
        createdByRole: 'Admin'
      });
    }

    console.log('Data Imported Successfully!');
    process.exit();
  } catch (error) {
    console.error(`Error with seeding data: ${error.message}`);
    process.exit(1);
  }
};

importData();
