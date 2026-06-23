# Modern LMS V3.0 - Workflow Mapping

## 1. Academic Risk Intervention Workflow
| Trigger | Action | Visibility |
| :--- | :--- | :--- |
| **Detection** | System flags student with < 75% attendance. | Faculty Dashboard (Risk Card). |
| **Alert** | Faculty sends "Academic Risk Alert" via Notification. | Student Dashboard & Parent Dashboard. |
| **Insight** | Student/Parent views the "Predictive Calculator". | Student/Parent Portal. |
| **Meeting** | Parent requests meeting with Mentor. | Parent Portal (Pending Status). |
| **Resolution** | Faculty approves and logs meeting notes. | All parties (Timeline update). |

## 2. Assignment Feedback Workflow
| Trigger | Action | Visibility |
| :--- | :--- | :--- |
| **Creation** | Faculty creates assignment with Rubrics. | Student (Due Alert), Parent (Tracker). |
| **Submission** | Student uploads multiple files + Remarks. | Faculty (Grading Queue). |
| **Grading** | Faculty scores each rubric criterion + Feedback. | Student (Grade Card), Parent (Result View). |

## 3. Engagement & Eco-Point Workflow
| Trigger | Action | Visibility |
| :--- | :--- | :--- |
| **Marking** | Faculty logs mentorship session with 20 points. | Student Profile (Point Increase). |
| **Badging** | Student reaches 500 points. | Badge unlocked on Leaderboard. |
| **Monitoring** | Parent views point growth trend. | Parent Dashboard (Engagement Card). |

---

## 4. Parent-Child Data Permission Matrix (Technical)

```javascript
// Middleware Implementation Logic
const parentAuth = (req, res, next) => {
  const { childId } = req.params;
  if (!req.parent.students.includes(childId)) {
    throw new UnauthorizedError("Data Isolation Violation");
  }
  next();
}
```

- **Scope**: Parents can read all academic records of `students` listed in their profile.
- **Constraints**: No write access to Attendance, Marks, or Courses.
- **Exceptions**: Write access allowed for `MeetingRequest` and `DocumentUpload` (Parent documents).
