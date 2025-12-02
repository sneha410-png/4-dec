# Fusion Educational Platform Requirements Document

## 1. Website Overview

### 1.1 Website Name
Fusion\n
### 1.2 Website Description
Fusion is a comprehensive student-teacher learning platform that integrates study materials, assignments, quizzes, coding practice, announcements, and chat systems into one unified educational environment with complete performance tracking and record management. The platform features a course-based structure with unit organization for streamlined content delivery, and includes an integrated LeetCode-style coding practice platform with step-by-step code evaluation.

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
- Display two course cards:\n  - C Programming\n  - C++ Programming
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
    - **i. Practice Problems:** Access to all140 coding questions for self-practice, scoring tracked but not sent to teacher, unlimited attempts allowed
    - **ii. Teacher Assigned Questions:** View problems assigned by teacher for current unit only, scoring tracked and automatically sent to teacher, **each assigned question can be attempted only once**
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
  - Assignment posting with title, description, deadline, and file attachments for current unit
  - Posted assignments automatically displayed on student side within current unit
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
  - Click on any question to open assignment interface
  - **Step-by-Step Evaluation Setup Interface:**
    - Opens when teacher clicks on a question to assign\n    - Interface displays:
      - Question title and description
      - Section for defining evaluation criteria
      - Add evaluation rule button
    - **Evaluation Rule Configuration:**
      - Each rule contains:
        - Code element/keyword to check (e.g., 'if', 'printf', 'for loop', 'function definition', specific variable names)
        - Marks to be awarded for using that element (numeric input)
        - Optional: Additional conditions or context for the element
      - Add multiple evaluation rules (unlimited)
      - Remove rule button for each entry
      - Reorder rules functionality
      - Total marks calculation displayed (sum of all rule marks)
    - **Example Configuration Display:**
      - Rule 1: If student uses 'if statement' → Award 10 marks
      - Rule 2: If student uses 'printf' → Award 20 marks
      - Rule 3: If student uses 'for loop' → Award 15 marks\n      - Total Marks: 45\n    - Save and Assign button to finalize assignment
  - **Unit-specific assignment:** Assigned problems only appear in the specific unit where they were assigned
  - Assignment triggers notification to all students in that unit
  - Set deadline for problem completion (optional)
  - Assign multiple questions at once with individual evaluation criteria
  - Unassign functionality\n  - **View Student Coding Results:**
    - Complete submission history for each student (both practice problems and teacher-assigned problems)
    - Receive automatic results for teacher-assigned questions only
    - **Step-by-step marks breakdown:**
      - Display each evaluation rule and whether student met the criteria
      - Marks awarded for each rule
      - Total marks obtained
    - Test case pass/fail details
    - Execution time and memory usage
    - Code submissions with syntax highlighting
    - Overall performance metrics
  - **Export Student Coding Performance:**
    - PDF format option: Formatted report with student coding results including step-by-step evaluation breakdown
    - Excel format option: Spreadsheet with detailed coding performance data including evaluation criteria and marks
    - Export includes submission history, marks, test case results, step-by-step evaluation details, and completion status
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
- Submit quiz functionality\n- Instant results display
- Correct/incorrect answer highlighting
- Quiz history and scores
\n### 2.8 Integrated Coding Practice Platform (LeetCode-Style Clone)
\n**Platform Name:** CodeMaster (integrated within Fusion)

**Core Features:**
\n#### 2.8.1 Student Coding Interface
- **Two Separate Problem Views:**
  - **i. Practice Problems:**
    - Access to all 140 coding questions for self-practice
    - Filter by difficulty (Easy/Medium/Hard)
    - Filter by topic tags
    - Show completion status for each problem
    - Display acceptance rate and difficulty rating
    - Students can assign problems to themselves
    - Scoring tracked in personal dashboard but not sent to teacher
    - **Unlimited attempts allowed**
  - **ii. Teacher Assigned Questions:**
    - Display only problems assigned by teacher for current unit\n    - Unit-specific display: Problems assigned in Unit 1 only appear in Unit 1, etc.
    - Filter by difficulty and topic tags
    - Show completion status and deadline
    - **Each assigned question can be attempted only once**
    - Attempt status indicator (Not Attempted/Attempted)\n    - Scoring automatically sent to teacher upon submission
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
  - **Test Case Validation:**\n    - Sample test cases visible to students
    - **Run Code button:** Execute code against sample test cases (does not count as submission for assigned questions)
    - View input, expected output, and actual output during run
    - **Output display shows:**
      - Test case results\n      - Execution status
      - Error messages (if any)
    - Hidden test cases executed upon final submission
  - **Code Submission (for Teacher Assigned Questions):**
    - Submit button to finalize submission (can only be used once per assigned question)
    - Confirmation dialog:'You can only submit once. Are you sure?'
    - Real-time execution status display
    - **Results showing:**
      - Test cases passed/failed
      - Execution time
      - Memory usage\n      - Error messages (if any)
      - **Step-by-Step Evaluation Breakdown:**
        - Display each evaluation rule set by teacher
        - Show whether student's code met each criterion
        - Marks awarded for each rule with checkmark or cross icon
        - Example display:
          -✓ Used 'if statement' → 10 marks awarded
          - ✓ Used 'printf' → 20 marks awarded
          - ✗ Used 'for loop' → 0 marks (not found in code)
        - Total marks obtained from step-by-step evaluation
      - Final score calculation (test case marks + step-by-step evaluation marks)
    - **Result routing:** Practice problem scores saved locally, teacher-assigned problem scores sent to teacher automatically with step-by-step breakdown

- **Submission History:**
  - View all previous submissions for each problem (both practice and assigned)
  - For assigned questions: Show single submission with complete evaluation details
  - Timestamp for each submission
  - Status (Accepted/Wrong Answer/Time Limit Exceeded/Runtime Error)
  - Code view for each submission
  - Performance metrics (time and memory)\n  - Step-by-step evaluation breakdown for assigned questions

- **User Ranking System:**
  - Global leaderboard showing top performers
  - Ranking based on:\n    - Number of problems solved (both practice and assigned)
    - Acceptance rate
    - Average execution time
  - Class-specific leaderboard
  - Personal ranking display on profile
  - Achievement badges for milestones

- **User Account Features:**
  - Profile page with:
    - User statistics (problems solved, acceptance rate)\n    - Submission calendar showing daily activity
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
  - Questions categorized by:\n    - Difficulty: Easy (40questions), Medium (60 questions), Hard (40 questions)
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
\n- **Question Assignment with Step-by-Step Evaluation:**\n  - Click on any question to open assignment interface\n  - **Step-by-Step Evaluation Setup Interface:**
    - Question details displayed at top
    - Evaluation criteria configuration section
    - Add Rule button to create new evaluation criterion
    - **Each evaluation rule contains:**
      - Input field for code element/keyword (e.g., 'if', 'printf', 'for', 'while', function names, variable names)
      - Input field for marks to be awarded (numeric)
      - Optional description field for additional context
      - Delete rule button\n    - Drag-and-drop to reorder rules
    - Real-time total marks calculation display
    - Preview section showing how evaluation will appear to students
  - **Assignment Configuration:**
    - Set deadline (optional)
    - Select target unit (current unit by default)
    - Notification message customization
  - Save and Assign button to finalize\n  - **Unit-specific assignment:** Assigned problems only appear in the specific unit where they were assigned
  - Assignment triggers notification:'New Coding Problem Assigned by Teacher' to students in that unit
  - Assign multiple questions at once with individual evaluation criteria for each
  - Unassign functionality with confirmation dialog
\n- **Student Results Dashboard:**
  - View results for teacher-assigned questions only (practice problem results not visible to teacher)
  - Automatic result submission when students complete assigned problems
  - Student-wise performance table showing:
    - Student name
    - Submission status (Submitted/Not Submitted)
    - Test cases passed/total test cases
    - **Step-by-step evaluation marks breakdown:**
      - Each evaluation rule and marks awarded
      - Total marks from step-by-step evaluation
    - Final marks (test case marks + step-by-step evaluation marks)
    - Execution time\n    - Memory usage
    - Submission timestamp
    - Attempt count (always 1 for assigned questions)
- Click on student name to view detailed submission:\n    - Complete code submission with syntax highlighting
    - Test case results breakdown
    - **Detailed step-by-step evaluation:**
      - Each rule with pass/fail status
      - Code snippets showing where criteria were met
      - Marks awarded per rule
    - Execution logs\n    - Provide feedback and comments
  - Class-wide statistics:
    - Average marks\n    - Acceptance rate
    - Most common errors
    - Time distribution chart
    - Step-by-step evaluation performance (which criteria students commonly meet/miss)

- **Export Functionality:**
  - **Export Student Coding Results:**
    - PDF format:\n      - Formatted report with student coding performance\n      - Includes charts and tables
      - Summary statistics
      - Individual student breakdowns
      - Step-by-step evaluation details with marks breakdown
    - Excel format:
      - Spreadsheet with detailed data\n      - Columns: Student Name, Problem Title, Test Case Marks, Step-by-Step Evaluation Marks, Total Marks, Execution Time, Memory Usage, Submission Date, Status
      - Additional columns for each evaluation rule showing marks awarded
      - Separate sheets for each assigned problem
      - Summary sheet with overall performance\n  - Export options:
    - Export all students for selected problem
    - Export all problems for selected student
    - Export entire class performance
    - Date range filtering
\n#### 2.8.3 Code Execution Engine
- **Judge0 API Integration:**
  - Secure code execution in isolated environment
  - Support for C, C++, and Java
  - Execution flow:\n    1. Student writes code and clicks Run (for testing) or Submit (for final submission)
    2. Code sent to Judge0 API with test cases
    3. Judge0 executes code securely
    4. Returns execution output, time, and memory usage
    5. Backend compares output with expected results
    6. **For assigned questions upon submission:**
       - Backend performs step-by-step evaluation by scanning code for teacher-defined keywords/elements
       - Marks calculated for each evaluation rule
       - Test case marks calculated: (Test Cases Passed / Total Test Cases) × Test Case Weight
       - Step-by-step evaluation marks calculated: Sum of marks from all met criteria
       - Final marks = Test Case Marks + Step-by-Step Evaluation Marks
7. Results saved and displayed to student with complete breakdown
    8. **Result routing:** If problem is teacher-assigned, results automatically sent to teacher with step-by-step evaluation details; if practice problem, results saved locally only
    9. **Attempt restriction:** For assigned questions, submission button disabled after first submission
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
- Coding practice scores with detailed metrics from CodeMaster platform (separate tracking for practice problems and teacher-assigned problems)
- Step-by-step evaluation breakdown for assigned coding problems
- Visual charts and progress indicators
- **Download performance report with format selection:**
  - PDF format option: Generates formatted PDF report with charts and tables including step-by-step evaluation details
  - Excel format option: Generates spreadsheet with detailed performance data including evaluation criteria breakdown\n  - Report includes all academic records (assignments, quizzes, coding practice)
\n**For Teachers:**
- Individual student performance profiles
- Complete academic records per student
- Class-wide performance analytics
- Submission tracking across all activities
- Grade book with filtering and sorting\n- **Export student records with format selection:**
  - PDF format option: Generates formatted PDF report for selected student including step-by-step coding evaluation
  - Excel format option: Generates spreadsheet with complete student data including evaluation rule breakdown
  - Export includes all performance metrics and submission history
- Performance comparison tools
- Step-by-step evaluation analytics showing which criteria students commonly meet or miss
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
  - sample_test_cases
  - hidden_test_cases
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
  - evaluation_criteria (JSON field storing array of evaluation rules)
\n- **evaluation_rules table:**
  - rule_id
  - assignment_id
  - code_element (keyword/syntax to check)
  - marks_awarded\n  - description
  - rule_order
\n- **student_submissions table:**
  - submission_id\n  - problem_id
  - student_id\n  - code\n  - language (C/C++/Java)
  - submission_time
  - execution_status
  - test_cases_passed
  - total_test_cases
  - test_case_marks
  - step_by_step_marks (JSON field storing marks breakdown per rule)
  - total_marks (test_case_marks + sum of step_by_step_marks)
  - execution_time
  - memory_used
  - error_message
  - submission_type (practice/assigned)
  - sent_to_teacher (boolean, true only for assigned problems)
  - attempt_count (always 1 for assigned questions)

- **user_rankings table:**
  - user_id
  - problems_solved
  - acceptance_rate
  - average_execution_time
  - rank_score
  - last_updated
\n## 3. Design Style\n
### 3.1 Color Scheme
- Primary colors: Indigo and Purple for main interface elements and navigation
- Accent colors: Teal for interactive elements, Yellow for highlights and notifications
- Background: White base with Soft Grey sections for visual separation
- Success indicator: Green for passed test cases, accepted submissions, and met evaluation criteria
- Error indicator: Red for failed test cases, errors, and unmet evaluation criteria
- Warning indicator: Orange for warnings and pending actions
- Difficulty badges: Green (Easy), Orange (Medium), Red (Hard)
- Evaluation status: Green checkmark for met criteria, Red cross for unmet criteria

### 3.2 Typography\n- Font families: Poppins, Inter, or Nunito for clean readability
- Monospace font (Fira Code, Monaco, or Consolas) for code editor and output display
\n### 3.3 Visual Elements
- Rounded card components with soft drop shadows for depth
- Smooth spacing and consistent padding throughout interface
- Rounded edges on buttons and containers
- Minimal and clean UI approach avoiding visual clutter
- Split-panel layout for coding problems (description on left, editor on right)
- Clear visual indicators for test case results with color-coded badges
- **Step-by-step evaluation display:**
  - Card-based layout for each evaluation rule
  - Checkmark/cross icons for met/unmet criteria
  - Progress bar showing total marks obtained
  - Collapsible sections for detailed breakdown
- Progress bars for submission history and performance metrics
- Achievement badges and ranking displays with icons
- Question cards with difficulty badges and topic tags
- Export buttons with clear PDF and Excel icons
- Visual distinction between Practice Problems and Teacher Assigned Questions sections
- Attempt status indicators (Not Attempted/Attempted) for assigned questions
- Confirmation dialogs for one-time submission warnings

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
- **Step-by-step evaluation interface:**
  - Teacher assignment page: Form-based layout with add/remove rule functionality
  - Student results page: Expandable cards showing evaluation breakdown
  - Visual hierarchy emphasizing total marks and individual rule contributions