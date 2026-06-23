# Modern LMS V3.0 - Principal Architect's Design Blueprint

## 1. V3 Enhanced System Overview
Modern LMS V3.0 is a **Unified Educational Ecosystem** that bridges the communication gap between Faculty, Students, and Parents through data-driven insights. The core focus is **Visibility & Proactivity**—ensuring that academic risks are identified early and communicated to all stakeholders.

### Key Architectural Pillars:
- **Reactive Intelligence**: Predictive attendance and performance metrics.
- **Role-Based Isolation**: Secure data boundaries ensuring absolute privacy.
- **Engagement-First Design**: Gamified Eco-Points and badging across the student lifecycle.

---

## 2. Four-Portal Feature Map

| Module | Admin | Faculty | Student | Parent |
| :--- | :--- | :--- | :--- | :--- |
| **Dashboard** | Institutional KPI | Classroom Analytics | Personal Progress | Child Monitoring |
| **Mentorship** | System Policy | Logging & Feedback | Request Guidance | Mentor Visibility |
| **Assessments** | Audit Trail | Rubric Grading | Multi-file Submit | Progress View |
| **Communication** | Policy Alerts | Parent Meetings | Help Desk | Faculty Request |
| **Finances** | Fee Structure | - | Fee Payment | Billing & Receipts |

---

## 3. Parent Portal: Detailed Feature Plan
The Parent Portal is designed as a **Monitoring Hub** (Read-Only access to academic records) and a **Communication Bridge** (Interactive meetings).

### 3.1. Dashboards & Analytics
- **Child Multi-Switch**: Dropdown to toggle between siblings if multiple children are enrolled.
- **Academic Health Card**: Color-coded status (Green: Safe, Yellow: Warning, Red: Critical).
- **Performance vs. Avg**: Radar charts (Recharts) comparing ward's performance against class average.

### 3.2. Monitoring Features
- **Attendance shortfalls**: Real-time "Classes to 75%" prediction.
- **Assignment Tracker**: Status board (Pending, Submitted, Graded) with rubric breakdown.
- **Mentorship Tracker**: View meeting summaries shared by mentors for parents.

### 3.3. Engagement & Communication
- **Meeting Requests**: Direct portal to request 1-on-1 calls with mentors.
- **Eco-Point Ticker**: View reward history and behavioral points.

---

## 4. Updated MongoDB Schema Strategy

### Student Schema (Enhanced)
```javascript
{
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Parent' },
  points: { type: Number, default: 0 },
  badges: [String],
  academicStatus: { type: String, enum: ['excellent', 'safe', 'at_risk'], default: 'safe' }
}
```

### Parent Schema (Updated)
```javascript
{
  children: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
  emergencyContact: String,
  linkedPhone: { type: String, unique: true }
}
```

### MeetingRequest Schema (New)
```javascript
{
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Parent' },
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' },
  requestedBy: { type: String, enum: ['Student', 'Parent'] },
  type: { type: String, enum: ['Academic', 'Career', 'Behavioral'] },
  status: { type: String, enum: ['pending', 'approved', 'completed', 'cancelled'] },
  notes: String,
  meetingDate: Date
}
```

---

## 5. API Endpoint Plan (Parent Subset)

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/parent/children` | GET | Fetch all children linked to parent. |
| `/api/parent/child/:id/dashboard` | GET | Comprehensive analytics for specific child. |
| `/api/parent/child/:id/attendance` | GET | Detailed subject-wise attendance for child. |
| `/api/parent/child/:id/assignments`| GET | Assignment status and feedback for child. |
| `/api/parent/meetings/request` | POST | Request a new meeting with mentor. |
| `/api/parent/notifications` | GET | Specific alerts (Risk, Fee, Rewards). |

---

## 6. Implementation Roadmap

### Phase 1: Parent-Student Association
- Database migration to link Parent IDs to Student records.
- Backend middleware for `validateParentAccess` (Multi-child context).

### Phase 2: Visibility Layer
- Implementation of Child Dashboard and Attendance Monitoring.
- Recharts integration for performance trends.

### Phase 3: Communication & Meetings
- Meeting Request API and Faculty Approval UI.
- Mentor Feedback sharing logic.

---

## 7. Security & Data Integrity Rules
1. **Context Validation**: Every parent API must verify `studentId` belongs to the authenticated `parentId`.
2. **Read-Only Enforced**: All parent routes (except Meeting Requests & Documents) use strict GET methods.
3. **Data Masking**: Parents cannot see IDs or personal data of other students in the same class.
