# CodeMaster Platform - Quick Start Guide

## 🎉 What's New

The coding section has been completely replaced with **CodeMaster**, a modern LeetCode-style coding platform with:

- ✅ 30 original coding problems (10 Easy, 10 Medium, 10 Hard)
- ✅ Support for C, C++, and Java
- ✅ Real-time code execution and testing
- ✅ Student problem list with filters
- ✅ Teacher problem bank with assignment features
- ✅ Export student results to Excel and PDF
- ✅ Automatic ranking system
- ✅ Submission history tracking

## 🚀 Getting Started

### Step 1: Set Up Judge0 API (Required for Code Execution)

1. Get a free API key from [RapidAPI Judge0](https://rapidapi.com/judge0-official/api/judge0-ce)
2. Add it to your `.env` file:
   ```
   VITE_JUDGE0_API_KEY=your_actual_api_key_here
   ```
3. See `JUDGE0_SETUP.md` for detailed instructions

### Step 2: Access the Platform

**For Students:**
1. Login to the system
2. Go to Dashboard → Click the "Coding" tab
3. You'll see the CodeMaster problem list

**For Teachers:**
1. Login as a teacher
2. Go to Dashboard → Click the "Coding" tab
3. You'll see the Problem Bank with all 30 problems

## 📚 For Students

### Browsing Problems
- View all 30 problems in a table
- Filter by difficulty (Easy/Medium/Hard)
- Filter by category (Arrays, Strings, Math, etc.)
- Search by problem title
- See your solved problems marked with ✓
- View acceptance rate for each problem

### Solving a Problem
1. Click on any problem to open it
2. Read the problem description on the left
3. Write your code in the editor on the right
4. Select your language (C, C++, or Java)
5. Click "Run Code" to test with custom input
6. Click "Submit" to run all test cases
7. View your results immediately

### Understanding Results
- **Accepted**: All test cases passed ✅
- **Wrong Answer**: Some test cases failed ❌
- **Compilation Error**: Code doesn't compile
- **Runtime Error**: Code crashed during execution
- **Time Limit Exceeded**: Code took too long

## 👨‍🏫 For Teachers

### Viewing Problems
- See all 30 problems in the Problem Bank
- Filter and search like students
- View submission counts for each problem

### Assigning Problems
1. Click "Assign" next to any problem
2. The problem is assigned to all students
3. Students can see assigned problems in their dashboard

### Viewing Student Results
1. Click "Results" next to any problem
2. See all student submissions
3. View:
   - Student name
   - Programming language used
   - Status (Accepted/Wrong Answer/etc.)
   - Test case pass rate (e.g., 3/5)
   - Execution time
   - Submission timestamp

### Exporting Results
1. Open the results dialog for a problem
2. Click "Excel" to download .xlsx file
3. Click "PDF" to print/save as PDF
4. Use for grading and reporting

## 🎯 Sample Problems

### Easy Problems (1-10)
1. Sum of Two Numbers
2. Find Maximum in Array
3. Count Even Numbers
4. Reverse a String
5. Check Palindrome
6. Factorial Calculation
7. Check Prime Number
8. Array Sum
9. Find Minimum
10. Count Vowels

### Medium Problems (11-20)
11. Binary Search
12. Merge Sorted Arrays
13. Valid Parentheses
14. Maximum Subarray Sum
15. Rotate Array
16. Find Duplicate
17. Longest Palindrome Substring
18. Three Sum Zero
19. Sort Colors
20. Jump Game

### Hard Problems (21-30)
21. Median of Two Sorted Arrays
22. Longest Valid Parentheses
23. N-Queens Count
24. Word Ladder Length
25. Minimum Window Substring
26. Largest Rectangle in Histogram
27. Edit Distance
28. Longest Increasing Subsequence
29. Trapping Rain Water
30. Regular Expression Matching

## 💡 Tips for Students

### Writing Good Code
- Read the problem carefully
- Understand input/output format
- Check the constraints
- Test with the provided examples first
- Handle edge cases

### Debugging
- Use "Run Code" to test with custom input
- Add print statements to debug
- Check for:
  - Array index out of bounds
  - Integer overflow
  - Null pointer errors
  - Off-by-one errors

### Language-Specific Tips

**C:**
```c
#include <stdio.h>
int main() {
    // Use scanf for input
    // Use printf for output
    return 0;
}
```

**C++:**
```cpp
#include <iostream>
using namespace std;
int main() {
    // Use cin for input
    // Use cout for output
    return 0;
}
```

**Java:**
```java
import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // Use sc.nextInt(), sc.nextLine(), etc.
        // Use System.out.println() for output
    }
}
```

## 📊 Ranking System

Your rank is calculated based on:
- Total problems solved
- Difficulty of problems (Hard > Medium > Easy)
- Acceptance rate
- Number of submissions

View the leaderboard to see top performers!

## 🔧 Troubleshooting

### "Failed to execute code"
- Check if Judge0 API key is set in `.env`
- Verify you haven't exceeded the daily limit (50 requests/day on free plan)

### "Compilation Error"
- Check your syntax
- Make sure you selected the correct language
- Verify all required headers are included

### "Wrong Answer"
- Check the expected output format
- Test with the provided examples
- Look for edge cases you might have missed

### "Time Limit Exceeded"
- Your algorithm is too slow
- Optimize your solution
- Consider a better algorithm (e.g., O(n) instead of O(n²))

## 📖 Additional Resources

- `CODEMASTER_README.md` - Complete implementation details
- `JUDGE0_SETUP.md` - Detailed Judge0 API setup
- `ADDING_MORE_PROBLEMS.md` - Guide to add more problems
- `CODEMASTER_IMPLEMENTATION_PLAN.md` - Full technical documentation

## 🎓 Learning Path

### Beginners (Start Here)
1. Sum of Two Numbers (#1)
2. Find Maximum in Array (#2)
3. Reverse a String (#4)
4. Array Sum (#8)
5. Count Vowels (#10)

### Intermediate
1. Binary Search (#11)
2. Valid Parentheses (#13)
3. Maximum Subarray Sum (#14)
4. Rotate Array (#15)
5. Find Duplicate (#16)

### Advanced
1. Median of Two Sorted Arrays (#21)
2. N-Queens Count (#23)
3. Edit Distance (#27)
4. Longest Increasing Subsequence (#28)
5. Regular Expression Matching (#30)

## 🤝 Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Review the documentation files
3. Contact your system administrator
4. Check Judge0 API status on RapidAPI

## 🎯 Next Steps

1. ✅ Set up Judge0 API key
2. ✅ Login and explore the problem list
3. ✅ Try solving an easy problem
4. ✅ Submit your first solution
5. ✅ Check your ranking
6. ✅ (Teachers) Assign problems to students
7. ✅ (Teachers) Export results for grading

Happy Coding! 🚀
