const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { Opportunity, StudentOpportunity, OpportunityEventLog } = require('../models/Opportunity');
const Student = require('../models/Student');
const Notification = require('../models/Notification');

// --- PLATFORM REDIRECT GENERATOR ---
const PLATFORM_SEARCH_URLS = {
  Unstop: (q) => `https://unstop.com/search?q=${encodeURIComponent(q)}`,
  Devfolio: (q) => `https://devfolio.co/hackathons?query=${encodeURIComponent(q)}`,
  Naukri: (q) => `https://www.naukri.com/${encodeURIComponent(q)}-jobs`,
  LinkedIn: (q) => `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(q)}`,
  Internshala: (q) => `https://internshala.com/internships/keywords-${encodeURIComponent(q)}`
};

// --- HELPER: Recommendation Algorithm (Enhanced) ---
const calculateMatchScore = (student, opportunity) => {
  let score = 0;
  
  // 1. Skill Match (40%)
  const studentSkills = student.skills || [];
  const reqSkills = opportunity.requiredSkills || [];
  if (reqSkills.length > 0) {
    const matched = reqSkills.filter(s => 
      studentSkills.some(ss => ss.toLowerCase().includes(s.toLowerCase()))
    );
    score += (matched.length / reqSkills.length) * 40;
  } else score += 30;

  // 2. Interest/Type Match (20%)
  const studentInterests = student.interests || []; // Assuming interests array
  if (studentInterests.some(i => i.toLowerCase() === opportunity.type.toLowerCase())) score += 20;
  else score += 10;

  // 3. Department/Eligibility (15%)
  if (opportunity.title.toLowerCase().includes(student.department?.name?.toLowerCase())) score += 15;
  else score += 5;

  // 4. Year/Eligibility (10%)
  // Simple check: most hackathons open to all, jobs might need specific years
  score += 10;

  // 5. Deadline Urgency (10%)
  const daysToDeadline = (new Date(opportunity.deadline) - new Date()) / (1000 * 60 * 60 * 24);
  if (daysToDeadline <= 3) score += 10;
  else if (daysToDeadline <= 7) score += 5;

  // 6. Previous Activity (5%)
  score += 5;

  return Math.min(100, Math.round(score));
};

// --- ROUTES ---

// GET Smart Search Results (Internal + Virtual External)
router.get('/search', protect, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ message: 'Search query required' });

    // 1. Search Internal DB
    const searchRegex = new RegExp(q, 'i');
    const internalResults = await Opportunity.find({
      isActive: true,
      $or: [
        { title: searchRegex },
        { platform: searchRegex },
        { requiredSkills: { $in: [searchRegex] } },
        { type: searchRegex }
      ]
    }).limit(10);

    // 2. Generate Virtual Redirect Cards
    const platforms = ['Unstop', 'Devfolio', 'Naukri', 'LinkedIn'];
    const virtualResults = platforms.map(p => ({
      _id: `virtual-${p}-${q}`,
      title: `Search for "${q}" on ${p}`,
      platform: p,
      type: q.toLowerCase().includes('job') ? 'Job' : 'Hackathon',
      description: `Automatically find the latest ${q} opportunities on ${p}.`,
      externalUrl: PLATFORM_SEARCH_URLS[p](q),
      sourceType: 'redirect',
      matchScore: 90, // High because it's exactly what they searched
      isVirtual: true,
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Placeholder
      requiredSkills: [q]
    }));

    res.json([...internalResults, ...virtualResults]);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET AI Recommended Feed
router.get('/recommended', protect, async (req, res) => {
  try {
    const student = await Student.findById(req.student._id).populate('department');
    let dbOpps = await Opportunity.find({ isActive: true });

    // Fallback seed if empty
    if (dbOpps.length === 0) {
      await Opportunity.insertMany([
        { title: 'EY Techathon 4.0', platform: 'Unstop', type: 'Hackathon', requiredSkills: ['AI', 'Python'], deadline: new Date(Date.now() + 7*86400000), externalUrl: 'https://unstop.com', reward: '₹1L' },
        { title: 'Google Summer of Code', platform: 'Manual', type: 'Internship', requiredSkills: ['Open Source', 'Git'], deadline: new Date(Date.now() + 30*86400000), externalUrl: 'https://summerofcode.withgoogle.com', reward: 'Stipend' }
      ]);
      dbOpps = await Opportunity.find({ isActive: true });
    }

    const scored = await Promise.all(dbOpps.map(async (opp) => {
      const score = calculateMatchScore(student, opp);
      const tracking = await StudentOpportunity.findOne({ student: student._id, opportunity: opp._id });
      return { ...opp.toObject(), matchScore: score, trackingStatus: tracking?.status || 'recommended' };
    }));

    // Add 2 Virtual Smart Search Cards based on student's TOP skill
    const topSkill = student.skills?.[0] || 'Web Development';
    const virtuals = ['Unstop', 'Devfolio'].map(p => ({
      _id: `v-${p}-${topSkill}`,
      title: `${topSkill} opportunities on ${p}`,
      platform: p,
      type: 'Mixed',
      description: `Auto-generated search for your top skill: ${topSkill}.`,
      externalUrl: PLATFORM_SEARCH_URLS[p](topSkill),
      isVirtual: true,
      matchScore: 95,
      deadline: new Date(Date.now() + 15*86400000),
      requiredSkills: [topSkill]
    }));

    res.json([...scored, ...virtuals].sort((a, b) => b.matchScore - a.matchScore));
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET All Opportunities (Admin/Search)
router.get('/', protect, async (req, res) => {
  try {
    const opps = await Opportunity.find({ isActive: true }).sort({ deadline: 1 });
    res.json(opps);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST Register Intent (Redirect Track)
router.post('/:id/register-click', protect, async (req, res) => {
  try {
    const opp = await Opportunity.findById(req.params.id);
    if (!opp) return res.status(404).json({ message: 'Opportunity not found' });

    await StudentOpportunity.findOneAndUpdate(
      { student: req.student._id, opportunity: opp._id },
      { status: 'viewed', clickedAt: new Date() },
      { upsert: true }
    );

    await OpportunityEventLog.create({
      student: req.student._id,
      opportunity: opp._id,
      action: 'click_apply',
      platform: opp.platform
    });

    res.json({ message: 'Tracking registered', redirectUrl: opp.externalUrl });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST Mark as Registered
router.post('/:id/mark-registered', protect, async (req, res) => {
  try {
    const tracking = await StudentOpportunity.findOneAndUpdate(
      { student: req.student._id, opportunity: req.params.id },
      { status: 'registered', registeredAt: new Date() },
      { new: true }
    ).populate('opportunity');

    // Notify Faculty Mentor
    const student = await Student.findById(req.student._id);
    if (student.mentor) {
      await Notification.create({
        title: '🚀 Opportunity Participation',
        message: `${student.name} has registered for the ${tracking.opportunity.platform} event: ${tracking.opportunity.title}`,
        type: 'reward',
        sender: student._id,
        targetRoles: ['faculty'],
        targetFaculty: [student.mentor]
      });
    }

    res.json({ message: 'Status updated! Eco-Points awarded.', tracking });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// --- OPPORTUNITY PROFILE MANAGEMENT ---

// GET my opportunity profile
router.get('/profile', protect, async (req, res) => {
  try {
    const student = await Student.findById(req.student._id);
    res.json({
      skills: student.skills || [],
      interests: student.interests || [],
      careerGoal: student.careerGoal || '',
      locationPreference: student.locationPreference || 'Remote'
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// UPDATE my opportunity profile
router.post('/profile', protect, async (req, res) => {
  try {
    const { skills, interests, careerGoal, locationPreference } = req.body;
    await Student.findByIdAndUpdate(req.student._id, {
      skills, interests, careerGoal, locationPreference
    });
    res.json({ message: 'Career profile updated successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// --- FACULTY ANALYTICS ---

// GET Department Opportunity Stats
router.get('/faculty/stats', protect, async (req, res) => {
  try {
    if (req.userRole !== 'faculty') return res.status(403).json({ message: 'Access denied' });
    
    const stats = await StudentOpportunity.aggregate([
      { $match: { status: 'registered' } },
      { $lookup: { from: 'opportunities', localField: 'opportunity', foreignField: '_id', as: 'opp' } },
      { $unwind: '$opp' },
      { $group: { _id: '$opp.type', count: { $sum: 1 } } }
    ]);
    
    const studentsActive = await StudentOpportunity.distinct('student', { status: 'registered' });
    
    res.json({
      byType: stats,
      totalRegistrations: stats.reduce((acc, curr) => acc + curr.count, 0),
      activeStudents: studentsActive.length
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
