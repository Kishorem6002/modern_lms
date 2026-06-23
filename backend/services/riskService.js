const Attendance = require('../models/Attendance');
const Assignment = require('../models/Assignment');

/**
 * Unified Risk Prediction Logic
 * Calculates high/medium/low risk based on attendance and pending tasks
 */
exports.calculateStudentRisk = async (studentId, facultyId = null) => {
  const [attCount, pendingAssign] = await Promise.all([
    Attendance.find({ student: studentId }),
    Assignment.find({ 
      isActive: true, 
      'submissions.student': { $ne: studentId } 
    })
  ]);

  const total = attCount.length;
  const present = attCount.filter(a => a.status === 'present').length;
  const absent = total - present;
  const attPct = total > 0 ? (present / total) * 100 : 100;
  
  // Calculate classes required to reach 75%
  // formula: (present + x) / (total + x) = 0.75
  // present + x = 0.75 * total + 0.75 * x
  // 0.25 * x = 0.75 * total - present
  // x = (0.75 * total - present) / 0.25
  let requiredFor75 = 0;
  if (attPct < 75) {
    requiredFor75 = Math.ceil((0.75 * total - present) / 0.25);
  }

  let riskLevel = 'Low';
  let reasons = [];

  if (attPct < 75) { 
    riskLevel = 'High'; 
    reasons.push('Low Attendance (<75%)'); 
  }

  if (pendingAssign.length > 2) { 
    riskLevel = 'High'; 
    reasons.push(`${pendingAssign.length} Pending Assignments`); 
  } else if (pendingAssign.length > 0) { 
    riskLevel = riskLevel === 'High' ? 'High' : 'Medium'; 
    reasons.push('Unfinished Assignments');
  }

  return {
    studentId,
    riskLevel,
    attPct: Math.round(attPct),
    total,
    present,
    absent,
    requiredFor75,
    pendingCount: pendingAssign.length,
    reasons
  };
};
