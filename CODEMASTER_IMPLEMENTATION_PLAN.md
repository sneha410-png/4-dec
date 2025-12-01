# CodeMaster Platform - Implementation Plan

## Overview
This document outlines the complete implementation of a LeetCode-style coding platform with original problems, supporting C, C++, and Java languages.

## Current Status

### ✅ Completed
1. **Database Schema Created**
   - `code_problems` table with 100 problem slots
   - `code_submissions` table for tracking submissions
   - `user_stats` table for ranking system
   - `problem_assignments` table for teacher assignments
   - Views for statistics and rankings
   - Triggers for auto-updating stats

2. **TypeScript Types Defined**
   - CodeProblem, CodeSubmission, UserStats
   - ProblemAssignment, UserRanking
   - CodeProblemWithStats

3. **API Functions Created**
   - `codeMasterApi` with all CRUD operations
   - Problem filtering and search
   - Submission tracking
   - Leaderboard functionality
   - Assignment management

4. **Original Problems Prepared**
   - 100 original coding problems created
   - Categories: Arrays, Strings, Math, Trees, Graphs, DP, Sorting, Searching
   - Difficulty: 40 Easy, 40 Medium, 20 Hard
   - Each with test cases and examples

### 🚧 Remaining Work

#### 1. Insert Problems into Database
**File**: `supabase/migrations/00004_insert_original_problems.sql` (40 Easy problems)
**File**: `supabase/migrations/00005_insert_medium_hard_problems.sql` (40 Medium + 20 Hard)

**Action Required**: Execute these SQL files to populate the database

```bash
# Apply migrations
psql -h [SUPABASE_HOST] -U postgres -d postgres < supabase/migrations/00004_insert_original_problems.sql
psql -h [SUPABASE_HOST] -U postgres -d postgres < supabase/migrations/00005_insert_medium_hard_problems.sql
```

#### 2. Student Interface Components

**A. Problem List Page** (`src/components/codemaster/ProblemList.tsx`)
- Display all 100 problems in a table
- Filters: Difficulty, Category, Status (Solved/Unsolved)
- Search functionality
- Show acceptance rate, difficulty badge
- Click to open problem detail

**B. Problem Detail Page** (`src/components/codemaster/ProblemDetail.tsx`)
- Problem description with examples
- Code editor with language selection (C, C++, Java)
- Test case runner
- Submit button
- Submission history tab
- Discussion tab (optional)

**C. Submissions Page** (`src/components/codemaster/Submissions.tsx`)
- List all user submissions
- Filter by status, language, problem
- View code and results
- Execution time and memory usage

**D. Leaderboard Page** (`src/components/codemaster/Leaderboard.tsx`)
- Rank users by problems solved
- Show Easy/Medium/Hard breakdown
- Acceptance rate
- User profile links

**E. Profile Page** (`src/components/codemaster/Profile.tsx`)
- User statistics
- Solved problems count
- Submission calendar (heatmap)
- Recent submissions
- Badges/achievements

#### 3. Teacher Interface Components

**A. Problem Bank** (`src/components/codemaster/teacher/ProblemBank.tsx`)
- View all 100 problems
- Assign problems to students (individual or all)
- Create new problems
- Edit/delete problems
- Bulk assignment

**B. Student Results Dashboard** (`src/components/codemaster/teacher/StudentResults.tsx`)
- View all student submissions
- Filter by problem, student, status
- Export to Excel
- Export to PDF
- Detailed submission view

**C. Assignment Management** (`src/components/codemaster/teacher/Assignments.tsx`)
- Create assignments with due dates
- View assignment status
- Track completion rates
- Send reminders

#### 4. Judge0 Integration

**A. Update Edge Function** (`supabase/functions/execute-code/index.ts`)
- Add Java language support (language_id: 62)
- Handle C (language_id: 50)
- Handle C++ (language_id: 54)
- Run multiple test cases
- Calculate pass/fail for each test
- Return execution time and memory

**B. Submission Flow**
1. User writes code in editor
2. Click "Run" → Execute with sample input
3. Click "Submit" → Execute with all test cases
4. Calculate score based on passed tests
5. Update user_stats automatically
6. Show results immediately

#### 5. Export Functionality

**A. Excel Export** (`src/utils/exportToExcel.ts`)
- Use library: `xlsx` or `exceljs`
- Export student results with:
  - Student name
  - Problem title
  - Status
  - Score
  - Submission time
  - Language used

**B. PDF Export** (`src/utils/exportToPDF.ts`)
- Use library: `jspdf` or `pdfmake`
- Generate formatted report with:
  - Header with date range
  - Student statistics table
  - Problem-wise breakdown
  - Charts (optional)

#### 6. Code Editor Enhancement

**A. Monaco Editor Configuration**
- Syntax highlighting for C, C++, Java
- Auto-completion
- Error detection
- Theme support (light/dark)
- Font size adjustment
- Line numbers

**B. Split View**
- Left: Problem description
- Right: Code editor
- Bottom: Test results panel
- Resizable panels

#### 7. Additional Features

**A. Submission History**
- View all past submissions
- Compare submissions
- View code diff
- Resubmit previous code

**B. Test Case Runner**
- Run code with custom input
- See output in real-time
- Debug mode

**C. User Account Features**
- Profile picture upload
- Bio and social links
- Preferred language setting
- Email notifications
- Achievement badges

**D. Ranking System**
- Global leaderboard
- Class/group leaderboard
- Weekly/monthly rankings
- Points system

## Implementation Steps

### Phase 1: Database Setup (DONE ✅)
- [x] Create tables
- [x] Create views
- [x] Create triggers
- [x] Prepare 100 original problems

### Phase 2: Insert Problems
- [ ] Execute SQL migration files
- [ ] Verify all 100 problems inserted
- [ ] Test problem retrieval

### Phase 3: Student UI
- [ ] Create ProblemList component
- [ ] Create ProblemDetail component
- [ ] Integrate Monaco editor
- [ ] Add language selector
- [ ] Create Submissions page
- [ ] Create Leaderboard page
- [ ] Create Profile page

### Phase 4: Teacher UI
- [ ] Create ProblemBank component
- [ ] Create StudentResults component
- [ ] Add assignment functionality
- [ ] Implement export to Excel
- [ ] Implement export to PDF

### Phase 5: Judge0 Integration
- [ ] Update Edge Function for Java
- [ ] Test C compilation and execution
- [ ] Test C++ compilation and execution
- [ ] Test Java compilation and execution
- [ ] Handle edge cases (TLE, MLE, RE)

### Phase 6: Testing
- [ ] Test all CRUD operations
- [ ] Test submission flow
- [ ] Test ranking updates
- [ ] Test export functionality
- [ ] Load testing with multiple users

### Phase 7: Polish
- [ ] Add loading states
- [ ] Add error handling
- [ ] Add success notifications
- [ ] Optimize performance
- [ ] Mobile responsiveness

## File Structure

```
src/
├── components/
│   └── codemaster/
│       ├── ProblemList.tsx
│       ├── ProblemDetail.tsx
│       ├── CodeEditor.tsx
│       ├── Submissions.tsx
│       ├── Leaderboard.tsx
│       ├── Profile.tsx
│       └── teacher/
│           ├── ProblemBank.tsx
│           ├── StudentResults.tsx
│           └── Assignments.tsx
├── db/
│   └── api.ts (DONE ✅)
├── types/
│   └── types.ts (DONE ✅)
└── utils/
    ├── exportToExcel.ts
    └── exportToPDF.ts

supabase/
├── migrations/
│   ├── 00003_create_codemaster_platform.sql (DONE ✅)
│   ├── 00004_insert_original_problems.sql (DONE ✅)
│   └── 00005_insert_medium_hard_problems.sql (DONE ✅)
└── functions/
    └── execute-code/
        └── index.ts (UPDATE NEEDED)
```

## Language Support Details

### C (Language ID: 50)
- Compiler: GCC
- Standard: C11
- Template:
```c
#include <stdio.h>

int main() {
    // Your code here
    return 0;
}
```

### C++ (Language ID: 54)
- Compiler: G++
- Standard: C++17
- Template:
```cpp
#include <iostream>
using namespace std;

int main() {
    // Your code here
    return 0;
}
```

### Java (Language ID: 62)
- Compiler: OpenJDK
- Version: 13+
- Template:
```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        // Your code here
    }
}
```

## Export Format Examples

### Excel Export Columns
1. Student Name
2. Student ID
3. Problem Number
4. Problem Title
5. Difficulty
6. Status
7. Score (Passed Tests / Total Tests)
8. Language
9. Execution Time (ms)
10. Memory Used (KB)
11. Submission Time

### PDF Report Sections
1. **Header**
   - Report Title
   - Date Range
   - Generated By

2. **Summary Statistics**
   - Total Students
   - Total Submissions
   - Average Score
   - Completion Rate

3. **Problem-wise Breakdown**
   - Table with problem stats
   - Acceptance rates
   - Average attempts

4. **Student Rankings**
   - Top performers
   - Most improved
   - Completion status

## Testing Checklist

### Student Features
- [ ] Browse all 100 problems
- [ ] Filter by difficulty
- [ ] Filter by category
- [ ] Search problems
- [ ] View problem details
- [ ] Write and run code
- [ ] Submit solution
- [ ] View submission results
- [ ] Check leaderboard
- [ ] View profile stats

### Teacher Features
- [ ] View problem bank
- [ ] Assign problem to all students
- [ ] Assign problem to specific student
- [ ] View student submissions
- [ ] Filter submissions
- [ ] Export to Excel
- [ ] Export to PDF
- [ ] Create new problem
- [ ] Edit existing problem
- [ ] Delete problem

### System Features
- [ ] Auto-update user stats
- [ ] Auto-update problem stats
- [ ] Calculate rankings correctly
- [ ] Handle concurrent submissions
- [ ] Prevent code injection
- [ ] Rate limiting
- [ ] Error handling

## Security Considerations

1. **Code Execution**
   - Run in sandboxed environment (Judge0)
   - Time limits (5 seconds max)
   - Memory limits (256 MB max)
   - No network access
   - No file system access

2. **Input Validation**
   - Sanitize all user inputs
   - Validate problem data
   - Check file uploads
   - Prevent SQL injection

3. **Access Control**
   - Students can only view their own submissions
   - Teachers can view all submissions
   - Only teachers can create/edit problems
   - Only teachers can assign problems

## Performance Optimization

1. **Database**
   - Indexes on frequently queried columns
   - Materialized views for rankings
   - Pagination for large result sets

2. **Frontend**
   - Lazy loading for problem list
   - Code splitting
   - Caching API responses
   - Debounce search inputs

3. **Code Execution**
   - Queue system for submissions
   - Batch processing
   - Result caching for identical submissions

## Future Enhancements

1. **Discussion Forum**
   - Problem discussions
   - Solution sharing
   - Upvote/downvote

2. **Contests**
   - Timed contests
   - Live leaderboard
   - Contest ratings

3. **Hints System**
   - Progressive hints
   - Video explanations
   - Editorial solutions

4. **Plagiarism Detection**
   - Code similarity check
   - Flag suspicious submissions

5. **Mobile App**
   - React Native app
   - Push notifications
   - Offline mode

## Conclusion

This implementation plan provides a complete roadmap for building a LeetCode-style coding platform. The database schema and API functions are ready. The next steps are to insert the 100 original problems and build the UI components.

**Estimated Time**: 40-60 hours for complete implementation
**Priority**: Phase 2 (Insert Problems) → Phase 3 (Student UI) → Phase 4 (Teacher UI) → Phase 5 (Judge0)
