# Fusion Educational Platform Requirements Document

## 1. Website Overview

### 1.1 Website Name
Fusion\n
### 1.2 Website Description
Fusion is a comprehensive student-teacher learning platform that integrates study materials, assignments, quizzes, coding practice, announcements, and chat systems into one unified educational environment with complete performance tracking and record management. The platform features a course-based structure with unit organization for streamlined content delivery.

### 1.3 Core Positioning
An all-in-one educational platform designed to streamline the learning and teaching experience by combining essential academic tools with comprehensive student performance tracking in a modern, accessible interface.

## 2. Main Features

### 2.1 User Authentication
**Sign Up:**
- Role selection: Student or Teacher (mandatory selection before registration)
- Registration form fields:\n  - Full Name
  - Email Address
  - Password
  - Confirm Password\n  - Role-specific fields (e.g., Student ID for students, Department for teachers)
- Email verification process
\n**Login:**
- Role selection: Student or Teacher (mandatory selection before login)
- Login form fields:
  - Email Address
  - Password
- Remember Me option
- Forgot Password functionality
- Redirect to Course Selection Page after successful login

### 2.2 Home Page
- Hero section with headline:'Study. Practice. Grow — All in One Place.'
- Subheadline explaining platform capabilities
- Call-to-action buttons: Get Started and Explore Features
- Hero illustration showcasing students studying and coding
- Features showcase section with4 cards:
  - Study Materials: Download notes, PDFs, videos, and teacher uploads
  - Assignments: Submit work, track marks, view feedback
  - MCQ Quizzes: Attempt timed quizzes with instant scoring
  - Coding Practice: Solve teacher-assigned problems with code submission and grading
\n### 2.3 Course Selection Page
**After Login Interface (Both Student and Teacher):**
- Display two course cards:
  - C Programming\n  - C++ Programming
- Each course card shows:
  - Course name and icon
  - Brief description
  - Click to enter course dashboard
- Clean card-based layout with visual separation
- User can select one course to proceed to respective dashboard

### 2.4 Course Dashboard Structure
**After Selecting Course (C or C++):**
- Display4 unit cards:
  - Unit 1\n  - Unit 2
  - Unit 3
  - Unit 4
- Each unit contains identical features:
  - Study Materials
  - Assignments\n  - MCQ Quizzes
  - Coding Practice
  - Announcements
  - Chat\n- Unit navigation for easy switching between units
- All content and activities are organized within respective units

### 2.5 Student Dashboard (Within Selected Course and Unit)
- Profile card displaying name and image
- Current course and unit indicator
- **Study materials access:**
  - View all materials uploaded by teachers for current unit
  - Download functionality for all uploaded files (PDFs, images, videos)
  - Material preview before download
  - File type icons and size display
- **Assignments section:**
  - View all assignments posted for current unit
  - Download assignment files and attachments
  - Assignment submission interface with file upload
  - Submission status tracking (submitted/pending/late)
  - View grades and feedback after teacher evaluation
- Marks and feedback display for all submissions
- MCQ quizzes interface with attempt and submission functionality for current unit
- Coding practice problems with submission capability for current unit
- **Personal Performance Record:**
  - Overall grade summary per course
  - Assignment scores and submission history
  - Quiz results with date and score
  - Coding practice scores and submission history
  - Progress charts and analytics
  - **Download performance report with format selection:**
    - PDF format option\n    - Excel format option
    - Report includes all performance data (assignments, quizzes, coding practice)
- Announcements feed for current unit
- Messaging system for current unit
- Clean sidebar navigation with unit switcher

### 2.6 Teacher Dashboard (Within Selected Course and Unit)
- Teacher profile and course information management
- Current course and unit indicator
- **Study Materials Upload:**
  - File upload functionality (PDF, images, videos) for current unit
  - Uploaded materials automatically displayed on student side within current unit
  - Students can view and download all uploaded materials
  - Material management (edit, delete, reorder)\n- **Assignment Management:**
  - Assignment posting with title, description, deadline, and file attachments for current unit
  - Posted assignments automatically displayed on student side within current unit\n  - Students can view assignment details and download attached files
  - View all student submissions\n  - Track submission status (submitted/pending/late)
  - Grade assignments and provide feedback
  - Maintain submission records for each student
- MCQ quiz creation and management system for current unit
- **Quiz Management:**
  - View student quiz attempts\n  - Track quiz scores automatically
  - Display total number of questions in each quiz
  - Maintain quiz performance records per student
- Coding practice problem addition and management for current unit
- **Coding Practice Management:**
  - Problem creation form with fields:\n    - Problem Title
    - Problem Description
    - Test Case Input/Output Editor (for defining expected inputs and outputs)
    - Assign to Class option
  - View student code submissions
  - View test case execution results
  - Provide feedback on submissions
  - Track completion status
  - Maintain coding performance records\n- **Student Performance Records:**
  - Individual student performance dashboard
  - Complete submission history per student
  - Grade book with all scores (assignments, quizzes, coding)\n  - Performance analytics and trends
  - **Export student records with format selection:**
    - PDF format option
    - Excel format option
    - Export includes complete performance data for selected student
  - Class-wide performance comparison
- Announcement posting for current unit
- Student chat interface for current unit
- Organized sidebar navigation with unit switcher
- **Content Management:** All uploaded materials (study materials, assignments, quizzes, coding problems) are automatically displayed on the student side within the respective units and students can interact with them\n
### 2.7 MCQ Quiz System
**Teacher Interface:**
- Quiz creation page for current unit
- MCQ question addition\n- Time limit configuration
- Correct answer selection\n- Display total number of questions in quiz overview
- View all student attempts and scores
- Automatic grading and record keeping
- Quiz performance analytics per student

**Student Interface:**
- Access quizzes within current unit
- Quiz overview showing total number of questions before starting
- Quiz attempt page with countdown timer
- Submit quiz functionality
- Instant results display
- Correct/incorrect answer highlighting
- Quiz history and scores
\n### 2.8 Coding Practice Section
**Teacher Interface:**
- **Create Coding Question Page:**
  - Problem Title field
  - Problem Description field\n  - Test Case Input/Output Editor:\n    - Add multiple test cases\n    - Define input for each test case
    - Define expected output for each test case
    - Mark test cases as sample (visible to students) or hidden\n  - Assign to Class option
  - Save and publish functionality
- View all student submissions
- View test case execution results for each submission
- Provide feedback and comments on student code
- Track completion status per student
- Maintain coding performance records

**Student Interface:**
- **Solve Coding Question Page:**\n  - Left panel: Problem Description and Sample Test Cases display
  - Right panel: Monaco Code Editor with syntax highlighting
  - **Run Button:** Execute code against sample test cases and display output
  - **Submit Button:** Submit code for evaluation against all test cases (including hidden ones)
  - **Output Panel:** Display execution results, test case pass/fail status, and any error messages
- View submission history with timestamps and scores
- Track problem completion status
\n### 2.9 Assignment System
**Teacher Interface:**
- Assignment creation with title, description, deadline, and file attachments for current unit
- Uploaded assignments automatically displayed on student side within current unit
- Students can download assignment files and attachments
- View all student submissions with timestamps
- Grade submissions and provide detailed feedback
- Track submission status (submitted/pending/late)
- Maintain complete assignment records per student

**Student Interface:**
- Access assignments within current unit
- View all posted assignments with details
- Download assignment files and attachments provided by teacher
- Submit assignments with file upload
- Track submission status
- View grades and feedback
- Assignment history and performance\n
### 2.10 Communication Features
- Teacher announcement broadcasting system for current unit
- Student-teacher chat interface for current unit
- Clean message UI design
\n### 2.11 Performance Tracking System
**For Students:**
- Personal dashboard showing overall performance per course
- Assignment grades and history
- Quiz scores and attempts
- Coding practice scores and submission history
- Visual charts and progress indicators
- **Download performance report with format selection:**\n  - PDF format option: Generates formatted PDF report with charts and tables
  - Excel format option: Generates spreadsheet with detailed performance data
  - Report includes all academic records (assignments, quizzes, coding practice)
\n**For Teachers:**
- Individual student performance profiles
- Complete academic records per student
- Class-wide performance analytics
- Submission tracking across all activities
- Grade book with filtering and sorting
- **Export student records with format selection:**
  - PDF format option: Generates formatted PDF report for selected student
  - Excel format option: Generates spreadsheet with complete student data
  - Export includes all performance metrics and submission history
- Performance comparison tools

### 2.12 Additional Features
- Search functionality\n- Filter options\n- Dark/Light mode toggle
- Notifications panel
- Deadline countdown timers
- Analytics dashboard for administrators
\n### 2.13 Code Execution Engine Integration
**Judge0 API Integration:**
- Integrate Judge0 API for secure code execution
- **Execution Flow:**
  1. Student writes code in Monaco editor and clicks Submit
  2. Backend sends code and test cases to Judge0 API
  3. Judge0 executes code securely in isolated environment
  4. Judge0 returns execution output and status
  5. Backend compares actual output with expected output for each test case
  6. Marks are automatically assigned based on number of test cases passed
  7. Submission details (code, results, marks) are saved in database
  8. Results are displayed to student in output panel
- Support for multiple programming languages (C, C++, Python, Java, etc.)
- Execution time and memory usage tracking
- Error handling and timeout management

### 2.14 Database Requirements
**Database Schema:**
- coding_problems table:
  - problem_id\n  - title
  - description
  - unit_id
  - course_id
  - created_by (teacher_id)
  - created_at
- test_cases table:
  - test_case_id
  - problem_id
  - input\n  - expected_output
  - is_sample (boolean: true for visible, false for hidden)
- student_submissions table:
  - submission_id
  - problem_id
  - student_id
  - code\n  - language
  - submission_time\n  - execution_status
  - test_cases_passed
  - total_test_cases
  - marks\n  - feedback
\n## 3. Design Style

### 3.1 Color Scheme
- Primary colors: Indigo and Purple for main interface elements and navigation
- Accent colors: Teal for interactive elements, Yellow for highlights and notifications
- Background: White base with Soft Grey sections for visual separation
- Success indicator: Green for passed test cases and positive feedback
- Error indicator: Red for failed test cases and errors
- Warning indicator: Orange for warnings and pending actions

### 3.2 Typography
- Font families: Poppins, Inter, or Nunito for clean readability
- Monospace font (e.g., Fira Code, Monaco, Consolas) for code editor and output display
\n### 3.3 Visual Elements
- Rounded card components with soft drop shadows for depth
- Smooth spacing and consistent padding throughout interface
- Rounded edges on buttons and containers
- Minimal and clean UI approach avoiding visual clutter
- Split-panel layout for coding problems (description on left, editor on right)
- Clear visual indicators for test case results (pass/fail badges)
- Download icons and buttons with clear visual indicators

### 3.4 Layout Style
- Modern dashboard-style layout with card-based organization
- Responsive design adapting to different screen sizes
- Sidebar navigation for easy access to main sections and unit switching
- Professional appearance similar to enterprise dashboards
- LeetCode-inspired coding interface with clean separation of problem description and code editor
- Clear visual hierarchy in output panel showing test results and execution details