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
  - Assignments
  - MCQ Quizzes
  - Coding Practice
  - Announcements
  - Chat
- Unit navigation for easy switching between units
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
  - View student quiz attempts
  - Track quiz scores automatically
  - Display total number of questions in each quiz
  - Maintain quiz performance records per student
- Coding practice problem addition and management for current unit
- **Coding Practice Management:**
  - Problem creation form with fields:\n    - Problem Title
    - Problem Description with examples
    - Input Specifications
    - Output Specifications
    - **Teacher Reference Solution (Required):** Teacher must provide a reference solution code in either C or C++ language that will be used for line-by-line comparison with student submissions
    - **Solution Language Selection:** Teacher must select the programming language (C or C++) for the reference solution, which will enforce the same language requirement for all student submissions
    - Test Cases (both sample and hidden)
  - Assign coding problems to students
  - View student code submissions
  - **Automatic Line-by-Line Similarity Grading System:**
    - Platform automatically compares student code with teacher's reference solution line by line upon submission
    - Calculates similarity percentage based on matching code patterns, logic structure, and syntax
    - Marks are awarded proportionally based on how many lines of the student's code match the teacher's solution
    - Detailed breakdown showing which lines of code match the reference solution
    - Grading results automatically displayed in teacher dashboard
  - **Teacher Dashboard Grading View:**
    - Side-by-side comparison: Teacher's reference solution vs Student's submission
    - Line-by-line highlighting showing matching lines (green) and non-matching lines (red)\n    - Similarity percentage prominently displayed\n    - Automatic marks calculation based on line matching percentage
    - Detailed feedback section for teacher comments
    - Manual adjustment option for final marks if needed
  - Provide feedback on code quality and correctness
  - Track completion status\n  - Maintain coding performance records
- **Student Performance Records:**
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
- **Content Management:** All uploaded materials (study materials, assignments, quizzes, coding problems) are automatically displayed on the student side within the respective units and students can interact with them

### 2.7 MCQ Quiz System
**Teacher Interface:**
- Quiz creation page for current unit
- MCQ question addition\n- Time limit configuration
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
  - Problem Description with examples and explanations
  - Input Specifications (format and constraints)
  - Output Specifications (expected format)
  - **Reference Solution Code (Mandatory):** Teacher must provide a complete reference solution in either C or C++ language\n  - **Language Selection (Mandatory):** Teacher must select the programming language (C or C++) for the reference solution. This selection will restrict students to submit code only in the same language
  - Sample Test Cases (visible to students)
  - Hidden Test Cases (for evaluation)
  - Difficulty level (Easy/Medium/Hard)
  - Tags (e.g., Arrays, Strings, Dynamic Programming)
- Assign coding problems to students for current unit
- **Automatic Grading Dashboard:**
  - View all student code submissions with automatic grading results
  - **Grading Display Interface:**
    - Side-by-side comparison view: Teacher's reference solution (left) vs Student's submission (right)\n    - Line-by-line color-coded highlighting:
      - Green highlighting: Lines that match the teacher's solution
      - Red highlighting: Lines that do not match\n      - Yellow highlighting: Partial matches or similar logic with different syntax
    - **Similarity Score:** Percentage of matching lines displayed prominently at the top
    - **Automatic Marks Calculation:** Marks awarded based on the similarity percentage (e.g., 80% similarity = 80% of total marks)
    - Line numbers displayed for easy reference
    - Detailed breakdown showing:\n      - Total lines in teacher's solution
      - Total lines in student's submission
      - Number of matching lines
      - Number of non-matching lines
  - Manual adjustment option for final marks if teacher wants to override automatic grading
  - Add detailed feedback comments for specific lines or overall submission
  - Review submission history and multiple attempts per student
  - Track completion and success rate per student
  - Maintain coding performance records with automatic grading history
\n**Student Interface:**
- Access coding problems within current unit
- **Language Restriction Display:** Problem page clearly shows the required programming language (C or C++) that must be used for submission
- LeetCode-style problem page layout:\n  - Left panel: Problem Title, Problem Description, Input Specifications, Output Specifications, Sample Test Cases, and Required Language indicator
  - Right panel: Code editor with language locked to the teacher's selected language (C or C++)
- **Language Enforcement:** Code editor only allows writing code in the language specified by the teacher (C or C++). Language selection dropdown is disabled and shows only the required language
- Interactive code editor features:
  - Syntax highlighting for the required language
  - Auto-completion\n  - Line numbers
  - Code formatting
- Action buttons:
  - **Run button:** Execute code against sample test cases and display output with real-time correctness checking
  - **Submit button:** Submit code for automatic platform evaluation and line-by-line similarity grading
- **Real-Time Code Checking (After Running Code):**
  - When student clicks'Run', the system executes the code against sample test cases\n  - **Correctness Indicator Display:**
    - Shows percentage of correct output compared to expected output
    - Line-by-line comparison of student's output vs expected output
    - **Red highlighting:** Lines in the output that are incorrect ordo not match expected results
    - **Green highlighting:** Lines in the output that are correct and match expected results
    - Detailed error messages for incorrect outputs
    - Visual feedback showing which test cases passed and which failed
  - Students can see exactly where their code is producing incorrect results before submission
  - Allows students to debug and improve their code based on real-time feedback
- **Automatic Grading Results Display (After Submission):**
  - Similarity score showing percentage match with teacher's reference solution
  - **Marks awarded automatically based on:**
    - Line-by-line code comparison with teacher's reference solution
    - Output correctness percentage from test case execution
    - Combined scoring considering both code similarity and output accuracy
  - **Detailed Feedback View:**
    - Side-by-side comparison of student's code and teacher's reference solution
    - Line-by-line highlighting showing matching (green) and non-matching (red) lines in the code
    - Output comparison showing correct (green) and incorrect (red) output lines
    - Breakdown of which parts of the code match the expected approach
    - Test case results with pass/fail indicators
    - Teacher's additional comments and feedback (if provided)
  - Visual representation of matching vs non-matching code sections and output accuracy
- Submission history with:\n  - Timestamp\n  - Language used (C or C++)
  - Similarity percentage
  - Output correctness percentage
  - Marks received (automatically calculated based on code similarity and output accuracy)
  - Teacher feedback
  - Code snapshot
- Progress tracking and problem completion status
\n### 2.9 Assignment System
**Teacher Interface:**\n- Assignment creation with title, description, deadline, and file attachments for current unit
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
- Coding practice scores with automatic similarity percentages, output correctness percentages, and submission history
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
- Grade book with filtering and sorting\n- **Automatic grading records:** All coding practice submissions show automatic similarity-based grades and output correctness scores in the grade book
- **Export student records with format selection:**
  - PDF format option: Generates formatted PDF report for selected student
  - Excel format option: Generates spreadsheet with complete student data
  - Export includes all performance metrics and submission history
- Performance comparison tools\n\n### 2.12 Additional Features
- Search functionality
- Filter options
- Dark/Light mode toggle
- Notifications panel
- Deadline countdown timers
- Analytics dashboard for administrators
\n### 2.13 Database and Technical Requirements
**Database Schema Updates:**
- coding_problems table must store:
  - Teacher reference solution code
  - Solution language (C or C++)
  - Language constraint for student submissions
  - Sample test cases with expected outputs
  - Hidden test cases with expected outputs
- student_submissions table must store:
  - Student code\n  - Submission language
  - Automatic similarity percentage
  - Output correctness percentage
  - Automatic marks calculation (combined score)
  - Line-by-line comparison results
  - Test case execution results
  - Timestamp of automatic grading
\n**Automatic Grading Algorithm Requirements:**
- Line-by-line code comparison engine
- Syntax normalization (handling whitespace, comments, formatting differences)
- Logic pattern matching (identifying similar algorithmic approaches)
- **Real-time code execution engine:**
  - Execute student code against sample test cases when'Run' is clicked
  - Compare actual output with expected output line by line
  - Calculate output correctness percentage
  - Highlight incorrect output lines in red and correct lines in green
- **Combined scoring system:**
  - Code similarity percentage calculation based on:
    - Exact line matches
    - Logical equivalence
    - Variable naming similarity
    - Control flow structure matching
  - Output correctness percentage based on test case results
  - Final marks calculation combining both code similarity and output accuracy
- Real-time grading upon student submission
- Storage of comparison results and test case execution results for teacher review

**Language Enforcement:**
- Problem creation must capture teacher's language selection (C or C++)
- Student code editor must be restricted to the same language as teacher's reference solution
- Submission validation to reject code in incorrect language
- Clear error messages if student attempts to submit code in wrong language
\n##3. Design Style\n
### 3.1 Color Scheme
- Primary colors: Indigo and Purple for main interface elements and navigation
- Accent colors: Teal for interactive elements, Yellow for highlights and notifications
- Background: White base with Soft Grey sections for visual separation
- Success indicator: Green for high similarity scores (70%+), matching code lines, correct output lines, and positive feedback
- Warning indicator: Orange for medium similarity scores (40-69%)
- Error indicator: Red for low similarity scores (below 40%), non-matching code lines, incorrect output lines, and areas needing improvement
- Neutral indicator: Yellow for partial matches and similar logic with different syntax

### 3.2 Typography
- Font families: Poppins, Inter, or Nunito for clean readability
- Monospace font (e.g., Fira Code, Monaco, Consolas) for code editor, code comparison views, and output display to ensure proper alignment
\n### 3.3 Visual Elements
- Rounded card components with soft drop shadows for depth (used for course selection and unit cards)
- Smooth spacing and consistent padding throughout interface
- Rounded edges on buttons and containers
- Minimal and clean UI approach avoiding visual clutter
- Split-panel layout for coding problems (description on left, editor on right)
- **Side-by-side comparison view for automatic grading display:**
  - Equal-width panels for teacher and student code
  - Synchronized scrolling between panels
  - Line-by-line color-coded highlighting (green for matches, red for non-matches, yellow for partial matches)
  - Clear visual separation between the two code panels
- **Output comparison view:**
  - Side-by-side display of expected output vs actual output
  - Line-by-line color-coded highlighting (green for correct lines, red for incorrect lines)
- Similarity percentage and output correctness percentage displayed as prominent circular progress indicators or percentage badges
- Download icons and buttons with clear visual indicators

### 3.4 Layout Style
- Modern dashboard-style layout with card-based organization
- Responsive design adapting to different screen sizes
- Sidebar navigation for easy access to main sections and unit switching
- Professional appearance similar to enterprise dashboards
- LeetCode-inspired coding interface with clean separation of problem description and code editor
- Diff-style comparison view for automatic code similarity analysis with color-coded line highlighting
- Clear visual hierarchy in grading dashboard showing similarity score, output correctness, marks, and detailed comparison