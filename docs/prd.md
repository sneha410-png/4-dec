# Fusion Educational Platform Requirements Document

## 1. Website Overview

### 1.1 Website Name
Fusion\n
### 1.2 Website Description
Fusion is a comprehensive student-teacher learning platform that integrates study materials, assignments, quizzes, coding practice, announcements, and chat systems into one unified educational environment with complete performance tracking and record management. The platform features a course-based structure with unit organization for streamlined content delivery, and includes an integrated LeetCode-style coding practice platform.\n
### 1.3 Core Positioning
An all-in-one educational platform designed to streamline the learning and teaching experience by combining essential academic tools with comprehensive student performance tracking in a modern, accessible interface.

## 2. Main Features

### 2.1 User Authentication
**Direct Dashboard Access:**
- Remove separate login/signup pages
- Users land directly on their respective dashboards (Student Dashboard or Teacher Dashboard)
- Role-based dashboard display based on user session
- User account features including profile management, password reset, and account settings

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
- Display 4 unit cards:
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
- **Unit-specific problem assignment:** Problems assigned by teacher in a specific unit will only appear in that unit, not in other units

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
- **Integrated Coding Practice Platform (LeetCode-style):**
  - Access through dedicated coding section in student dashboard
  - **Two separate interfaces:**
    - **i. Practice Problems:** Access to all 140coding questions for self-practice, scoring tracked but not sent to teacher
    - **ii. Teacher Assigned Questions:** View problems assigned by teacher for current unit only, scoring tracked and automatically sent to teacher
  - **Problem Assignment Capability:** Students can assign problems to themselves from the practice problem bank
  - Complete coding interface with problem-solving capabilities for both sections
- **Personal Performance Record:**
  - Overall grade summary per course
  - Assignment scores and submission history
  - Quiz results with date and score
  - Coding practice scores with detailed performance metrics (separate tracking for practice problems and teacher-assigned problems)
  - Progress charts and analytics
  - **Download performance report with format selection:**
    - PDF format option\n    - Excel format option
    - Report includes all performance data (assignments, quizzes, coding practice)
- Announcements feed for current unit
- Messaging system for current unit
- Clean sidebar navigation with unit switcher
\n### 2.6 Teacher Dashboard (Within Selected Course and Unit)
- Teacher profile and course information management
- Current course and unit indicator
- **Study Materials Upload:**
  - File upload functionality (PDF, images, videos) for current unit
  - Uploaded materials automatically displayed on student side within current unit\n  - Students can view and download all uploaded materials
  - Material management (edit, delete, reorder)\n- **Assignment Management:**
  - Assignment posting with title, description, deadline, and file attachments for current unit\n  - Posted assignments automatically displayed on student side within current unit
  - Students can view assignment details and download attached files
  - View all student submissions\n  - Track submission status (submitted/pending/late)
  - Grade assignments and provide feedback
  - Maintain submission records for each student
- MCQ quiz creation and management system for current unit
- **Quiz Management:**
  - View student quiz attempts
  - Track quiz scores automatically
  - Display total number of questions in each quiz
  - Maintain quiz performance records per student
- **Coding Practice Management:**
  - Access to 140 pre-loaded coding questions (100+ from LeetCode-style problems)
  - Question list display with filtering capabilities (no search functionality)
  - Each question shows:
    - Problem title
    - Difficulty level (Easy/Medium/Hard)
    - Topic tags
    - Assignment status
  - Click on any question to assign it to students in current unit
  - **Unit-specific assignment:** Assigned problems only appear in the specific unit where they were assigned
  - Assignment triggers notification to all students in that unit
  - **View Student Coding Results:**
    - Complete submission history for each student (both practice problems and teacher-assigned problems)
    - Receive automatic results for teacher-assigned questions only
    - Test case pass/fail details
    - Execution time and memory usage
    - Code submissions with syntax highlighting
    - Marks and performance metrics
  - **Export Student Coding Performance:**
    - PDF format option: Formatted report with student coding results
    - Excel format option: Spreadsheet with detailed coding performance data
    - Export includes submission history, marks, test case results, and completion status
- **Student Performance Records:**
  - Individual student performance dashboard
  - Complete submission history per student
  - Grade book with all scores (assignments, quizzes, coding)\n  - Performance analytics and trends
  - **Export student records with format selection:**
    - PDF format option\n    - Excel format option
    - Export includes complete performance data for selected student
  - Class-wide performance comparison
- Announcement posting for current unit
- Student chat interface for current unit
- Organized sidebar navigation with unit switcher

### 2.7 MCQ Quiz System
**Teacher Interface:**
- Quiz creation page for current unit
- MCQ question addition\n- Time limit configuration
- Correct answer selection
- Display total number of questions in quiz overview
- View all student attempts and scores
- Automatic grading and record keeping
- Quiz performance analytics per student
\n**Student Interface:**
- Access quizzes within current unit
- Quiz overview showing total number of questions before starting
- Quiz attempt page with countdown timer
- Submit quiz functionality
- Instant results display\n- Correct/incorrect answer highlighting
- Quiz history and scores

### 2.8 Integrated Coding Practice Platform (LeetCode-Style Clone)
\n**Platform Name:** CodeMaster (integrated within Fusion)

**Core Features:**

#### 2.8.1 Student Coding Interface
- **Two Separate Problem Views:**
  - **i. Practice Problems:**
    - Access to all 140 coding questions for self-practice
    - Filter by difficulty (Easy/Medium/Hard)
    - Filter by topic tags
    - Show completion status for each problem
    - Display acceptance rate and difficulty rating
    - Students can assign problems to themselves
    - Scoring tracked in personal dashboard but not sent to teacher
  - **ii. Teacher Assigned Questions:**
    - Display only problems assigned by teacher for current unit\n    - Unit-specific display: Problems assigned in Unit 1 only appear in Unit 1, etc.
    - Filter by difficulty and topic tags
    - Show completion status and deadline
    - Scoring automatically sent to teacher upon submission
\n- **Problem Solving Interface:**
  - Split-panel layout:\n    - Left panel: Problem description with examples and constraints
    - Right panel: Code editor with language selection
  - **Online Code Editor:**
    - Monaco Editor integration for professional coding experience
    - Syntax highlighting for C, C++, and Java
    - Auto-completion and code formatting
    - Line numbers and code folding
    - Theme selection (light/dark mode)
  - **Language Support:**
    - C\n    - C++
    - Java
  - **Test Case Validation:**
    - Sample test cases visible to students
    - Run code against sample test cases before submission
    - View input, expected output, and actual output
    - Hidden test cases executed upon final submission
  - **Code Submission:**
    - Submit button to run against all test cases
    - Real-time execution status display
    - Results showing:\n      - Test cases passed/failed
      - Execution time
      - Memory usage
      - Error messages (if any)
    - Automatic scoring based on test cases passed
    - **Result routing:** Practice problem scores saved locally, teacher-assigned problem scores sent to teacher automatically

- **Submission History:**
  - View all previous submissions for each problem (both practice and assigned)
  - Timestamp for each submission
  - Status (Accepted/Wrong Answer/Time Limit Exceeded/Runtime Error)
  - Code view for each submission
  - Performance metrics (time and memory)\n\n- **User Ranking System:**
  - Global leaderboard showing top performers
  - Ranking based on:
    - Number of problems solved (both practice and assigned)
    - Acceptance rate
    - Average execution time
  - Class-specific leaderboard
  - Personal ranking display on profile
  - Achievement badges for milestones

- **User Account Features:**
  - Profile page with:\n    - User statistics (problems solved, acceptance rate)\n    - Submission calendar showing daily activity
    - Progress charts by difficulty level
    - Language preference settings
  - Account settings:\n    - Profile picture upload
    - Display name customization
    - Email and password management
    - Notification preferences

#### 2.8.2 Teacher Coding Dashboard
- **Pre-loaded Question Bank:**
  - 140 coding questions available for assignment
  - 110+ questions inspired by LeetCode-style problems
  - Questions categorized by:
    - Difficulty: Easy (40questions), Medium (60 questions), Hard (40 questions)
    - Topics: Arrays, Strings, Linked Lists, Trees, Graphs, Dynamic Programming, Sorting, Searching, etc.
  - Each question includes:
    - Problem title
    - Problem description with examples
    - Input/output format
    - Constraints\n    - Multiple test cases (sample and hidden)
    - Expected time and space complexity
\n- **Question List Interface:**
  - Grid or list view of all 140 questions
  - Filter by difficulty level
  - Filter by topic tags
  - Sort by difficulty, topic, or assignment status
  - No search functionality
  - Each question card displays:
    - Question number and title
    - Difficulty badge
    - Topic tags
    - Assignment status (Assigned/Not Assigned)
    - Number of students who solved it
    - Average acceptance rate
\n- **Question Assignment:**
  - Click on any question to view full details
  - Assign button to assign question to all students in current unit only
  - **Unit-specific assignment:** Assigned problems only appear in the specific unit where they were assigned
  - Assignment triggers notification:'New Coding Problem Assigned by Teacher' to students in that unit
  - Set deadline for problem completion (optional)
  - Assign multiple questions at once
  - Unassign functionality

- **Student Results Dashboard:**
  - View results for teacher-assigned questions only (practice problem results not visible to teacher)
  - Automatic result submission when students complete assigned problems
  - Student-wise performance table showing:
    - Student name
    - Submission status (Submitted/Not Submitted)
    - Test cases passed/total test cases
    - Marks (calculated as: test_cases_passed / total_test_cases × 100)
    - Execution time
    - Memory usage
    - Submission timestamp
    - Number of attempts
  - Click on student name to view detailed submission:\n    - Complete code submission\n    - Test case results breakdown
    - Execution logs
    - Provide feedback and comments
  - Class-wide statistics:
    - Average marks\n    - Acceptance rate
    - Most common errors
    - Time distribution chart

- **Export Functionality:**
  - **Export Student Coding Results:**
    - PDF format:\n      - Formatted report with student coding performance
      - Includes charts and tables
      - Summary statistics
      - Individual student breakdowns
    - Excel format:\n      - Spreadsheet with detailed data
      - Columns: Student Name, Problem Title, Marks, Test Cases Passed, Execution Time, Memory Usage, Submission Date, Status
      - Separate sheets for each assigned problem
      - Summary sheet with overall performance
  - Export options:
    - Export all students for selected problem
    - Export all problems for selected student
    - Export entire class performance
    - Date range filtering
\n#### 2.8.3 Code Execution Engine
- **Judge0 API Integration:**
  - Secure code execution in isolated environment
  - Support for C, C++, and Java\n  - Execution flow:\n    1. Student writes code and clicks Submit
    2. Code sent to Judge0 API with test cases
    3. Judge0 executes code securely
    4. Returns execution output, time, and memory usage
    5. Backend compares output with expected results
    6. Marks calculated: (Test Cases Passed / Total Test Cases) × 100
    7. Results saved and displayed to student
    8. **Result routing:** If problem is teacher-assigned, results automatically sent to teacher; if practice problem, results saved locally only
  - Error handling for:
    - Compilation errors
    - Runtime errors\n    - Time limit exceeded
    - Memory limit exceeded
  - Execution limits:
    - Time limit: 2 seconds per test case
    - Memory limit: 256 MB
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
- Track submission status\n- View grades and feedback
- Assignment history and performance\n
### 2.10 Communication Features
- Teacher announcement broadcasting system for current unit
- Student-teacher chat interface for current unit
- Clean message UI design
\n### 2.11 Performance Tracking System
**For Students:**
- Personal dashboard showing overall performance per course\n- Assignment grades and history
- Quiz scores and attempts
- Coding practice scores with detailed metrics from CodeMaster platform (separate tracking for practice problems and teacher-assigned problems)
- Visual charts and progress indicators
- **Download performance report with format selection:**
  - PDF format option: Generates formatted PDF report with charts and tables
  - Excel format option: Generates spreadsheet with detailed performance data
  - Report includes all academic records (assignments, quizzes, coding practice)
\n**For Teachers:**
- Individual student performance profiles
- Complete academic records per student
- Class-wide performance analytics
- Submission tracking across all activities
- Grade book with filtering and sorting\n- **Export student records with format selection:**\n  - PDF format option: Generates formatted PDF report for selected student
  - Excel format option: Generates spreadsheet with complete student data
  - Export includes all performance metrics and submission history
- Performance comparison tools
\n### 2.12 Additional Features
- Filter options\n- Dark/Light mode toggle
- Notifications panel
- Deadline countdown timers
- Analytics dashboard for administrators
\n### 2.13 Database Requirements
**Database Schema:**
\n- **coding_problems table:**
  - problem_id\n  - title
  - description
  - difficulty (Easy/Medium/Hard)
  - topic_tags
  - sample_test_cases\n  - hidden_test_cases
  - time_limit
  - memory_limit
  - created_at
\n- **problem_assignments table:**
  - assignment_id
  - problem_id
  - unit_id (specific unit where problem is assigned)
  - course_id\n  - assigned_by (teacher_id)
  - assigned_at
  - deadline
\n- **student_submissions table:**
  - submission_id
  - problem_id
  - student_id
  - code\n  - language (C/C++/Java)
  - submission_time
  - execution_status
  - test_cases_passed
  - total_test_cases
  - marks (calculated as: test_cases_passed / total_test_cases × 100)
  - execution_time
  - memory_used
  - error_message
  - submission_type (practice/assigned)
  - sent_to_teacher (boolean, true only for assigned problems)

- **user_rankings table:**
  - user_id
  - problems_solved
  - acceptance_rate
  - average_execution_time
  - rank_score
  - last_updated

## 3. Design Style

### 3.1 Color Scheme
- Primary colors: Indigo and Purple for main interface elements and navigation
- Accent colors: Teal for interactive elements, Yellow for highlights and notifications
- Background: White base with Soft Grey sections for visual separation
- Success indicator: Green for passed test cases and accepted submissions
- Error indicator: Red for failed test cases and errors
- Warning indicator: Orange for warnings and pending actions
- Difficulty badges: Green (Easy), Orange (Medium), Red (Hard)

### 3.2 Typography
- Font families: Poppins, Inter, or Nunito for clean readability
- Monospace font (Fira Code, Monaco, or Consolas) for code editor and output display
\n### 3.3 Visual Elements
- Rounded card components with soft drop shadows for depth
- Smooth spacing and consistent padding throughout interface
- Rounded edges on buttons and containers
- Minimal and clean UI approach avoiding visual clutter
- Split-panel layout for coding problems (description on left, editor on right)
- Clear visual indicators for test case results with color-coded badges
- Progress bars for submission history and performance metrics
- Achievement badges and ranking displays with icons
- Question cards with difficulty badges and topic tags
- Export buttons with clear PDF and Excel icons
- Visual distinction between Practice Problems and Teacher Assigned Questions sections

### 3.4 Layout Style
- Modern dashboard-style layout with card-based organization
- Responsive design adapting to different screen sizes
- Sidebar navigation for easy access to main sections and unit switching
- Professional appearance similar to enterprise dashboards
- LeetCode-inspired coding interface with clean separation of problem description and code editor
- Leaderboard display with ranking tables and user statistics
- Question bank grid layout with filtering sidebar
- Student results table with sortable columns and export options
- Tabbed interface for Practice Problems and Teacher Assigned Questions in student dashboard