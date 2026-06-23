# Modern LMS - Implementation Workflow & System Constraints

## 1. Faculty-Student Mentorship System
This module facilitates formal guidance and tracking of student academic and personal growth.

### 🔄 Operational Workflow
1.  **Relationship Establishment**: Admin assigns a Faculty member as a "Mentor" to a group of students (Mentees).
2.  **Session Initiation**:
    *   *Faculty-Led*: Mentor schedules and logs a meeting after an in-person session.
    *   *Student-Led*: Student submits a "Guidance Request" via their portal with a specific category (Career, Project, Personal).
3.  **Interaction Logging**: Faculty records the meeting summary, sets a "Follow-up Date," and assigns "Eco-Points" based on student engagement.
4.  **Feedback Loop**: The student receives a notification and can view the mentor's remarks and follow-up requirements in their historical timeline.

### 🛑 System Limits
- **Meeting Logs**: Max 2000 characters per summary.
- **Eco-Points**: Valid range 0-50 per session.
- **Follow-up**: Only one active follow-up date can be set per log.
- **Student Requests**: Limited to 3 pending requests at a time to prevent spam.

---

## 2. Advanced Rubric-Based Assignment System
A transition from simple mark-based grading to multi-criteria qualitative assessment.

### 🔄 Operational Workflow
1.  **Definition**: Faculty creates an assignment and defines a **Grading Rubric** (e.g., Logic: 40%, Documentation: 30%, Formatting: 30%).
2.  **Constraint Setting**: Faculty selects allowed file extensions (PDF, ZIP, DOCX) and sets a max file count.
3.  **Submission**: Student uploads **multiple files** (supporting complex projects with separate code and report files) and adds submission remarks.
4.  **Evaluation**: Faculty views all uploaded files and provides a score for **each rubric criterion**. The system automatically calculates the total marks.
5.  **Re-Submission**: If enabled, students can re-upload files based on faculty feedback; previous versions are archived.

### 🛑 System Limits
- **Multi-File**: Maximum of 5 files per submission.
- **File Size**: Hard limit of 10MB per file (Multer constraint).
- **Rubrics**: Max 5 distinct criteria per assignment.
- **Extensions**: Restricted to a pre-defined whitelist (PDF, JPG, PNG, ZIP, DOCX, JS, PY).

---

## 3. Attendance Intelligence & Risk Mitigation
A predictive module to identify and resolve compliance issues before they lead to detention.

### 🔄 Operational Workflow
1.  **Daily Marking**: Faculty marks attendance via a bulk-selection interface.
2.  **Background Analysis**: The system continuously calculates the attendance percentage for every student.
3.  **Risk Detection**: If a student's attendance drops below **75%**, they are flagged as "At Risk" in the Faculty Dashboard.
4.  **Intelligence Tool**: The student sees a "Predictive Card" stating: *"You need to attend exactly X more classes to reach 75%."*
5.  **Intervention**: Faculty can export a "Risk Report" (CSV) and trigger a "Targeted Notification" to the student or their parent.

### 🛑 System Limits
- **Bulk Marking**: Max 100 students per batch update.
- **Intelligence Threshold**: Hardcoded at 75% as per academic policy.
- **Export**: CSV reports generated in real-time for current department/semester filters only.

---

## 4. Targeted Notification & Alert System
Granular communication channel for academic and administrative updates.

### 🔄 Operational Workflow
1.  **Composer**: Admin or Faculty creates a notification.
2.  **Targeting**: Users select the target (Specific Student, Specific Department, or Entire Role).
3.  **Categorization**: Alerts are tagged (e.g., `academic_risk` or `reward`).
4.  **Reception**: Notifications appear with distinct icons and colors in the student dashboard.
5.  **Read Tracking**: Students mark notifications as "Read," providing the sender with proof of communication.

### 🛑 System Limits
- **Targeting**: Max 50 specific students can be selected for a single "Targeted Alert."
- **Persistence**: Notifications are stored for the duration of the current academic year.
- **Types**: Restricted to: `announcement`, `alert`, `reward`, `academic_risk`, `assignment`.

---

## 5. V3.0 Parent Portal & RBAC Enhancement
A unified monitoring ecosystem for parents with multi-child support and secure academic visibility.

### 🔄 Operational Workflow (Multi-Child)
1.  **Context Switching**: Parents use the "Switch Child" dropdown to toggle between linked students.
2.  **Compliance Monitoring**: Parents view real-time attendance ![alt text](image.png) and predictive "Classes required to 75%" logic.
3.  **Faculty Consultations**: Parents can request a formal meeting with their child's mentor through a specialized request portal.
4.  **Feedback Sync**: Mentors can share specific meeting notes and improvement plans directly with the parent dashboard.

### 🛑 Access Control Matrix (RBAC)
| Capability | Admin | Faculty | Student | Parent |
| :--- | :--- | :--- | :--- | :--- |
| **Attendance** | Configure | Mark/Edit | View/Predict | Monitor Only |
| **Assignments** | Audit | Create/Grade | Submit | View Feedback |
| **Meetings** | - | Approve/Log | Request | Request |
| **Data Scope** | Global | Dept/Course | Self | Linked Child |

---
*Technical Documentation Version 3.0 - May 2026*
