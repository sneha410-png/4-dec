# Fusion Educational Platform Requirements Document

## 1. Website Overview

### 1.1 Website Name
Fusion
\n### 1.2 Website Description
Fusion is a comprehensive student-teacher learning platform that integrates study materials, assignments, quizzes, coding practice, announcements, and chat systems into one unified educational environment with complete performance tracking and record management. The platform features a course-based structure with unit organization for streamlined content delivery.\n
### 1.3 Core Positioning
An all-in-one educational platform designed to streamline the learning and teaching experience by combining essential academic tools with comprehensive student performance tracking in a modern, accessible interface.

## 2. Main Features

### 2.1 User Authentication
**Sign Up:**
- Role selection: Student or Teacher (mandatory selection before registration)
- Registration form fields:
  - Full Name
  - Email Address
  - Password
  - Confirm Password
  - Role-specific fields (e.g., Student ID for students, Department for teachers)
- Email verification process

**Login:**
- Role selection: Student or Teacher (mandatory selection before login)
- Login form fields:
  - Email Address
  - Password
  - Remember Me option
- Forgot Password functionality\n- Redirect to Course Selection Page after successful login

### 2.2 Home Page\n- Hero section with headline: 'Study. Practice. Grow — All in One Place.'
- Subheadline explaining platform capabilities
- Call-to-action buttons: Get Started and Explore Features
- Hero illustration showcasing students studying and coding
- Features showcase section with 4 cards:
  - Study Materials: Download notes, PDFs, videos, and teacher uploads
  - Assignments: Submit work, track marks, view feedback\n  - MCQ Quizzes: Attempt timed quizzes with instant scoring
  - Coding Practice: Solve teacher-assigned problems with code submission and grading

### 2.3 Course Selection Page
**After Login Interface (Both Student and Teacher):**
- Display two course cards:
  - C Programming\n  - C++ Programming
- Each course card shows:
  - Course name and icon
  - Brief description
  - Click to enter course dashboard
- Clean card-based layout with visual separation\n- User can select one course to proceed to respective dashboard

### 2.4 Course Dashboard Structure
**After Selecting Course (C or C++):**
- Display 4 unit cards:
  - Unit 1
  - Unit 2
  - Unit 3
  - Unit 4
- Each unit contains identical features:
  - Study Materials
  - Assignments
  - MCQ Quizzes
  - Coding Practice
  - Announcements
  - Chat
- Unit navigation for easy switching between units
- All content and activities are organized within respective units\n
### 2.5 Student Dashboard (Within Selected Course and Unit)
- Profile card displaying name and image
- Current course and unit indicator
- **Study materials access:**
  - View all materials uploaded by teachers for current unit\n  - Download functionality for all uploaded files (PDFs, images, videos)
  - Material preview before download
  - File type icons and size display
- **Assignments section:**
  - View all assignments posted for current unit
  - Download assignment files and attachments\n  - Assignment submission interface with file upload
  - Submission status tracking (submitted/pending/late)\n  - View grades and feedback after teacher evaluation
- Marks and feedback display for all submissions
- MCQ quizzes interface with attempt and submission functionality for current unit
- Coding practice problems with submission capability for current unit
- **Personal Performance Record:**
  - Overall grade summary per course
  - Assignment scores and submission history
  - Quiz results with date and score
  - Coding practice scores and submission history\n  - Progress charts and analytics\n  - **Download performance report with format selection:**
    - PDF format option
    - Excel format option
    - Report includes all performance data (assignments, quizzes, coding practice)
- Announcements feed for current unit
- Messaging system for current unit
- Clean sidebar navigation with unit switcher
\n### 2.6 Teacher Dashboard (Within Selected Course and Unit)\n- Teacher profile and course information management
- Current course and unit indicator
- **Study Materials Upload:**
  - File upload functionality (PDF, images, videos) for current unit
  - Uploaded materials automatically displayed on student side within current unit
  - Students can view and download all uploaded materials
  - Material management (edit, delete, reorder)
- **Assignment Management:**
  - Assignment posting with title, description, deadline, and file attachments for current unit
  - Posted assignments automatically displayed on student side within current unit
  - Students can view assignment details and download attached files\n  - View all student submissions\n  - Track submission status (submitted/pending/late)
  - Grade assignments and provide feedback
  - Maintain submission records for each student
- MCQ quiz creation and management system for current unit
- **Quiz Management:**
  - View student quiz attempts
  - Track quiz scores automatically
  - Display total number of questions in each quiz
  - Maintain quiz performance records per student
- Coding practice problem addition and management for current unit
- **Coding Practice Management:**
  - Problem creation form with fields:
    - Problem Title
    - Problem Description with examples
    - Input Specifications\n    - Output Specifications
    - **Teacher Reference Solution (Required):** Teacher must provide a reference solution code that will be used for line-by-line comparison with student submissions
    - Test Cases (both sample and hidden)
- Assign coding problems to students\n  - View student code submissions\n  - **Line-by-Line Similarity Grading System:**
    - System compares student code with teacher's reference solution line by line
    - Calculates similarity percentage based on matching code patterns and logic
    - Marks are awarded proportionally based on how much of the student's code matches the teacher's solution approach
    - Detailed breakdown showing which parts of the code match the reference solution
  - Provide feedback on code quality and correctness\n  - Track completion status
  - Maintain coding performance records
- **Student Performance Records:**
  - Individual student performance dashboard
  - Complete submission history per student
  - Grade book with all scores (assignments, quizzes, coding)
  - Performance analytics and trends
  - **Export student records with format selection:**\n    - PDF format option
    - Excel format option
    - Export includes complete performance data for selected student
  - Class-wide performance comparison
- Announcement posting for current unit
- Student chat interface for current unit
- Organized sidebar navigation with unit switcher\n- **Content Management:** All uploaded materials (study materials, assignments, quizzes, coding problems) are automatically displayed on the student side within the respective units and students can interact with them\n
### 2.7 MCQ Quiz System
**Teacher Interface:**
- Quiz creation page for current unit
- MCQ question addition
- Time limit configuration
- Correct answer selection
- Display total number of questions in quiz overview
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

### 2.8 Coding Practice Section
**Teacher Interface:**
- Problem creation form with fields:
  - Problem Title
  - Problem Description with examples and explanations\n  - Input Specifications (format and constraints)
  - Output Specifications (expected format)
  - **Reference Solution Code (Mandatory):** Teacher must provide a complete reference solution that demonstrates the expected approach and logic for solving the problem
  - Sample Test Cases (visible to students)
  - Hidden Test Cases (for evaluation)
  - Difficulty level (Easy/Medium/Hard)
  - Tags (e.g., Arrays, Strings, Dynamic Programming)
- Assign coding problems to students for current unit
- View student code submissions with detailed similarity analysis
- **Grading Interface:**
  - Side-by-side comparison view: Teacher's reference solution vs Student's submission
  - Line-by-line similarity highlighting showing matching and non-matching sections
  - Similarity percentage calculation
  - Breakdown of marks awarded for each section of code
  - Manual adjustment option for final marks if needed
- Review submission history and attempts per student
- Provide detailed feedback on code with specific line references
- Track completion and success rate per student
- Maintain coding performance records

**Student Interface:**
- Access coding problems within current unit
- LeetCode-style problem page layout:
  - Left panel: Problem Title, Problem Description, Input Specifications, Output Specifications, and Sample Test Cases\n  - Right panel: Code editor with language selection
- Language support: C++, Java, Python, JavaScript, Kotlin, C#\n- Interactive code editor features:
  - Syntax highlighting for all supported languages
  - Auto-completion
  - Line numbers
  - Code formatting
- Action buttons:
  - **Run button:** Execute code against sample test cases and display output
  - **Submit button:** Submit code for teacher evaluation and similarity-based grading
- **Grading Results Display:**
  - Similarity score showing percentage match with teacher's reference solution
  - Marks awarded based on similarity calculation
  - Detailed feedback highlighting which parts of the code match the expected approach
  - Visual representation of matching vs non-matching code sections
- Submission history with:
  - Timestamp
  - Language used
  - Similarity percentage
  - Marks received\n  - Teacher feedback
  - Code snapshot
- Progress tracking and problem completion status

### 2.9 Assignment System
**Teacher Interface:**
- Assignment creation with title, description, deadline, and file attachments for current unit
- Uploaded assignments automatically displayed on student side within current unit\n- Students can download assignment files and attachments
- View all student submissions with timestamps
- Grade submissions and provide detailed feedback
- Track submission status (submitted/pending/late)
- Maintain complete assignment records per student

**Student Interface:**
- Access assignments within current unit
- View all posted assignments with details
- Download assignment files and attachments provided by teacher\n- Submit assignments with file upload\n- Track submission status
- View grades and feedback
- Assignment history and performance

### 2.10 Communication Features\n- Teacher announcement broadcasting system for current unit
- Student-teacher chat interface for current unit
- Clean message UI design

### 2.11 Performance Tracking System
**For Students:**\n- Personal dashboard showing overall performance per course
- Assignment grades and history
- Quiz scores and attempts\n- Coding practice scores with similarity percentages and submission history
- Visual charts and progress indicators
- **Download performance report with format selection:**
  - PDF format option: Generates formatted PDF report with charts and tables
  - Excel format option: Generates spreadsheet with detailed performance data
  - Report includes all academic records (assignments, quizzes, coding practice)\n
**For Teachers:**\n- Individual student performance profiles
- Complete academic records per student
- Class-wide performance analytics
- Submission tracking across all activities\n- Grade book with filtering and sorting
- **Export student records with format selection:**
  - PDF format option: Generates formatted PDF report for selected student
  - Excel format option: Generates spreadsheet with complete student data
  - Export includes all performance metrics and submission history\n- Performance comparison tools
\n### 2.12 Additional Features
- Search functionality
- Filter options
- Dark/Light mode toggle
- Notifications panel
- Deadline countdown timers
- Analytics dashboard for administrators

### 2.13 Database Constraint Resolution
**Issue Resolution:**
- The error'new row for relation coding_problems violates check constraint coding_problems_solution_language_check' indicates a database constraint violation
- **Solution:** Remove or modify the 'solution_language' check constraint in the coding_problems table to allow teacher reference solutions to be stored without language restrictions, or ensure the reference solution language field accepts all supported languages (C++, Java, Python, JavaScript, Kotlin, C#)
- Ensure database schema allows storage of teacher reference solutions alongside problem definitions
- Update database migration scripts to reflect the new grading system requirements

## 3. Design Style

### 3.1 Color Scheme
- Primary colors: Indigo and Purple for main interface elements and navigation
- Accent colors: Teal for interactive elements, Yellow for highlights and notifications
- Background: White base with Soft Grey sections for visual separation
- Success indicator: Green for high similarity scores and positive feedback
- Warning indicator: Orange for medium similarity scores\n- Error indicator: Red for low similarity scores and areas needing improvement

### 3.2 Typography
- Font families: Poppins, Inter, or Nunito for clean readability
- Monospace font (e.g., Fira Code, Monaco) for code editor and code comparison views
\n### 3.3 Visual Elements
- Rounded card components with soft drop shadows for depth (used for course selection and unit cards)
- Smooth spacing and consistent padding throughout interface
- Rounded edges on buttons and containers\n- Minimal and clean UI approach avoiding visual clutter
- Split-panel layout for coding problems (description on left, editor on right)
- Side-by-side comparison view for teacher grading interface
- Color-coded similarity highlighting (green for matching lines, red for non-matching lines, yellow for partial matches)
- Download icons and buttons with clear visual indicators

### 3.4 Layout Style
- Modern dashboard-style layout with card-based organization
- Responsive design adapting to different screen sizes
- Sidebar navigation for easy access to main sections and unit switching
- Professional appearance similar to enterprise dashboards
- LeetCode-inspired coding interface with clean separation of problem description and code editor
- Diff-style comparison view for code similarity analysis