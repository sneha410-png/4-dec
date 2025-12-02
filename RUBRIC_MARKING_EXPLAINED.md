# Step-by-Step Rubric Marking System - Complete Guide

## Overview

The rubric-based marking system awards marks based on **code criteria** defined by the teacher, **independent of test case results**. This means students can earn marks for using correct programming concepts even if their code doesn't pass all test cases.

## How It Works

### 1. Two Independent Evaluation Systems

**Test Case Evaluation:**
- Checks if the code produces correct output
- Results: Pass/Fail for each test case
- Score: 0-100 based on passed test cases

**Rubric Evaluation (Step-by-Step Marks):**
- Checks if code contains specific programming concepts
- Results: Marks for each criterion met
- Score: Based on teacher-defined rubric (e.g., 0-45 marks)

### 2. Marking Logic

```
IF student uses required concepts (keywords found in code):
  → Award marks for that criterion
ELSE:
  → No marks for that criterion

Total Marks = Sum of all criterion marks earned
```

### 3. Perfect Score Condition

**100 marks awarded ONLY when:**
- ✅ All test cases pass (correct output)
- ✅ All rubric criteria met (correct concepts used)

**Otherwise:**
- Student gets marks based on criteria met
- Even if test cases fail, rubric marks are awarded

## Example Scenarios

### Scenario 1: Code Works but Missing Concepts

**Teacher's Rubric:**
```
1. Use if statement → 10 marks
2. Use printf → 20 marks
3. Use loop → 15 marks
Total: 45 marks
```

**Student's Code:**
```c
#include <stdio.h>
int main() {
    printf("Hello");  // No if, no loop
    return 0;
}
```

**Results:**
- Test Cases: 5/5 passed ✅
- Rubric Marks:
  - ❌ if statement: 0/10
  - ✅ printf: 20/20
  - ❌ loop: 0/15
- **Total: 20/45 marks**

**Explanation:** Code works correctly but doesn't use all required concepts.

---

### Scenario 2: Code Fails but Uses Correct Concepts

**Teacher's Rubric:**
```
1. Variable declaration → 5 marks
2. Input/Output → 10 marks
3. Conditional logic → 15 marks
Total: 30 marks
```

**Student's Code:**
```c
#include <stdio.h>
int main() {
    int num;              // Variable declared
    scanf("%d", &num);    // Input
    if (num > 10) {       // Conditional
        printf("Big");    // Output
    }
    return 0;
}
```

**Results:**
- Test Cases: 2/5 passed ❌ (wrong logic)
- Rubric Marks:
  - ✅ Variable declaration: 5/5
  - ✅ Input/Output: 10/10
  - ✅ Conditional logic: 15/15
- **Total: 30/30 marks**

**Explanation:** Code has bugs but uses all required programming concepts correctly.

---

### Scenario 3: Perfect Score

**Teacher's Rubric:**
```
1. Array usage → 10 marks
2. Loop → 10 marks
3. Function → 10 marks
Total: 30 marks
```

**Student's Code:**
```c
#include <stdio.h>
void display(int arr[], int n) {  // Function
    for(int i = 0; i < n; i++) {  // Loop
        printf("%d ", arr[i]);    // Array
    }
}
int main() {
    int arr[5] = {1,2,3,4,5};     // Array
    display(arr, 5);
    return 0;
}
```

**Results:**
- Test Cases: 5/5 passed ✅
- Rubric Marks:
  - ✅ Array usage: 10/10
  - ✅ Loop: 10/10
  - ✅ Function: 10/10
- **Total: 30/30 marks = 100% ✅**

**Explanation:** Code works perfectly AND uses all required concepts.

---

## Teacher Workflow

### Step 1: Create Rubric When Assigning Problem

1. Go to **Teacher Problem Bank**
2. Click **Assign** on any problem
3. In the dialog, click **Add Criterion**
4. For each criterion:
   - **Criterion Name:** What concept to check (e.g., "Use if statement")
   - **Keywords:** What to look for in code (e.g., "if", "else")
   - **Marks:** Points for this criterion (e.g., 10)
5. Set **Due Date**
6. Click **Assign Problem**

### Step 2: View Student Results

1. Go to **Graded Submissions** tab
2. Click **View Details** on any submission
3. See:
   - Test case results
   - Step-by-step marks breakdown
   - Which criteria were met
   - Total marks earned

---

## Student Workflow

### Step 1: Write and Submit Code

1. Open assigned problem
2. Write code in editor
3. Click **Run Code** to test (optional)
4. Click **Submit** (only once for assigned problems)

### Step 2: View Results

1. Go to **Results** tab
2. See:
   - Test case results (Pass/Fail)
   - **Step-by-Step Marks** card showing:
     - Each criterion with ✅ or ❌
     - Marks earned for each
     - Total marks

---

## Key Features

### ✅ Independent Evaluation
- Rubric marks awarded based on code content
- Test case results don't affect rubric marks
- Students can earn marks even if code has bugs

### ✅ Transparent Marking
- Students see exactly which criteria they met
- Clear breakdown of marks for each criterion
- Understand what concepts they used correctly

### ✅ Fair Assessment
- Rewards correct programming practices
- Encourages use of proper concepts
- Partial credit for incomplete solutions

### ✅ One Attempt Rule
- Assigned problems: Submit only once
- Practice problems: Unlimited attempts
- Simulates real exam conditions

---

## Technical Details

### Keyword Matching Algorithm

```sql
-- For each criterion in rubric:
FOR criterion IN rubric:
  all_keywords_found = TRUE
  
  FOR keyword IN criterion.keywords:
    IF keyword NOT IN code (case-insensitive):
      all_keywords_found = FALSE
      BREAK
  
  IF all_keywords_found:
    marks += criterion.marks
  ELSE:
    marks += 0

RETURN total_marks
```

### Database Schema

**problem_assignments:**
```json
{
  "rubric": [
    {
      "criterion": "Use if statement",
      "keywords": ["if"],
      "marks": 10
    }
  ],
  "max_marks": 30
}
```

**code_submissions:**
```json
{
  "rubric_results": [
    {
      "criterion": "Use if statement",
      "met": true,
      "marks": 10,
      "max_marks": 10
    }
  ],
  "total_marks": 10
}
```

---

## Best Practices for Teachers

### 1. Choose Specific Keywords
✅ Good: `["if", "else"]` - Checks for conditional logic
❌ Bad: `["int"]` - Too common, appears everywhere

### 2. Align with Learning Objectives
- If teaching loops → Add loop criterion
- If teaching functions → Add function criterion
- If teaching arrays → Add array criterion

### 3. Reasonable Mark Distribution
```
Example for 30 marks total:
- Basic concepts (variables, I/O): 5-10 marks
- Core logic (if/else, loops): 10-15 marks
- Advanced concepts (functions, arrays): 5-10 marks
```

### 4. Clear Criterion Names
✅ Good: "Use for loop to iterate"
❌ Bad: "Loop"

### 5. Test Your Rubric
- Write sample code
- Check if keywords are detected correctly
- Adjust keywords if needed

---

## Troubleshooting

### Problem: All criteria show 0 marks

**Possible Causes:**
1. Keywords not found in code
2. Spelling mismatch (e.g., "printf" vs "print")
3. Case sensitivity (system is case-insensitive, so this shouldn't happen)

**Solution:**
- Check if keywords actually appear in student's code
- Verify keyword spelling in rubric
- Use common variations (e.g., both "for" and "while" for loop criterion)

### Problem: Rubric results not showing

**Possible Causes:**
1. Problem not assigned with rubric
2. Student hasn't submitted yet
3. Page needs refresh

**Solution:**
- Verify problem was assigned with rubric
- Check if submission was successful
- Refresh the page
- Check "Results" tab

### Problem: Student can't resubmit

**This is normal behavior!**
- Assigned problems: One attempt only
- This is intentional to simulate exam conditions
- Students should test code thoroughly before submitting

---

## FAQ

**Q: Can students see the rubric before submitting?**
A: Currently no. This simulates real exam conditions where students must demonstrate knowledge without knowing exact marking criteria.

**Q: Can I edit rubric after assigning?**
A: No. You need to delete and reassign the problem with a new rubric.

**Q: What if student uses different syntax?**
A: Add multiple keywords. Example: For loops, use `["for", "while"]` to accept both types.

**Q: Can I give partial marks for a criterion?**
A: Currently no. It's all-or-nothing per criterion. To give partial marks, split into multiple criteria.

**Q: Does code quality affect marks?**
A: No. Only keyword presence is checked. Code quality, efficiency, and style are not evaluated.

**Q: Can I use this for theory questions?**
A: No. This system is designed for code evaluation only.

---

## Future Enhancements

Planned improvements:
- [ ] AST-based code analysis (understand code structure)
- [ ] Partial marks per criterion
- [ ] Code quality metrics (complexity, style)
- [ ] Custom evaluation functions
- [ ] Rubric templates for common problems
- [ ] Student preview of rubric criteria

---

## Support

For issues or questions:
1. Check this guide first
2. Review the RUBRIC_SYSTEM_GUIDE.md (Hindi version)
3. Contact system administrator
4. Report bugs through proper channels

---

**Last Updated:** 2025
**Version:** 1.0
