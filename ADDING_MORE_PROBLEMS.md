# Adding More Problems to CodeMaster

## Current Status
✅ 30 problems inserted (10 Easy, 10 Medium, 10 Hard)
⏳ 70 more problems can be added to reach 100

## How to Add More Problems

### Method 1: Using SQL Insert Statements

1. Open a new SQL file or use the existing migration files:
   - `supabase/migrations/00004_insert_original_problems.sql` (Easy problems)
   - `supabase/migrations/00005_insert_medium_hard_problems.sql` (Medium/Hard problems)

2. Add new INSERT statements following this format:

```sql
INSERT INTO code_problems (
  problem_number, 
  title, 
  difficulty, 
  category, 
  tags, 
  description, 
  input_format, 
  output_format, 
  constraints, 
  examples, 
  test_cases
) VALUES (
  31,  -- Problem number (continue from 31)
  'Your Problem Title',
  'Easy',  -- or 'Medium' or 'Hard'
  'Arrays',  -- Category: Arrays, Strings, Math, Trees, Graphs, DP, etc.
  ARRAY['array', 'sorting'],  -- Tags
  'Problem description here...',
  'Input format description',
  'Output format description',
  'Constraints: 1 <= n <= 10^5',
  '[{"input": "5 3", "output": "8", "explanation": "Example explanation"}]'::jsonb,
  '[{"input": "5 3", "output": "8"}, {"input": "10 20", "output": "30"}]'::jsonb
);
```

3. Execute the SQL using Supabase SQL editor or:
```bash
supabase_execute_sql --query "YOUR_INSERT_STATEMENT"
```

### Method 2: Using the Teacher Interface (Future Feature)

A "Create Problem" button can be added to the Teacher Problem Bank to allow teachers to create problems through the UI.

## Problem Categories

Distribute problems across these categories:
- **Arrays** (20-25 problems)
- **Strings** (15-20 problems)
- **Math** (10-15 problems)
- **Trees** (10-12 problems)
- **Graphs** (8-10 problems)
- **Dynamic Programming** (10-12 problems)
- **Sorting** (5-8 problems)
- **Searching** (5-8 problems)
- **Backtracking** (5-7 problems)
- **Greedy** (5-7 problems)

## Difficulty Distribution

For 100 problems, aim for:
- **Easy**: 40 problems (40%)
- **Medium**: 40 problems (40%)
- **Hard**: 20 problems (20%)

## Problem Ideas by Category

### Arrays (Need 15 more)
- Two Sum
- Best Time to Buy and Sell Stock
- Container With Most Water
- Product of Array Except Self
- Sliding Window Maximum
- Subarray Sum Equals K
- Longest Consecutive Sequence
- Spiral Matrix
- Set Matrix Zeroes
- Pascal's Triangle
- Plus One
- Remove Duplicates from Sorted Array
- Move Zeroes
- Find All Duplicates
- Majority Element

### Strings (Need 15 more)
- Longest Substring Without Repeating Characters
- Group Anagrams
- Longest Common Prefix
- Valid Anagram
- Implement strStr()
- Count and Say
- String to Integer (atoi)
- Zigzag Conversion
- Letter Combinations of Phone Number
- Generate Parentheses
- Simplify Path
- Decode String
- Word Break
- Palindrome Partitioning
- Wildcard Matching

### Trees (Need 10 more)
- Binary Tree Inorder Traversal
- Binary Tree Level Order Traversal
- Maximum Depth of Binary Tree
- Validate Binary Search Tree
- Symmetric Tree
- Path Sum
- Construct Binary Tree from Preorder and Inorder
- Flatten Binary Tree to Linked List
- Binary Tree Maximum Path Sum
- Lowest Common Ancestor

### Graphs (Need 8 more)
- Number of Islands
- Clone Graph
- Course Schedule
- Pacific Atlantic Water Flow
- Graph Valid Tree
- Network Delay Time
- Cheapest Flights Within K Stops
- Minimum Height Trees

### Dynamic Programming (Need 10 more)
- Climbing Stairs
- House Robber
- Coin Change
- Unique Paths
- Jump Game II
- Decode Ways
- Word Break
- Partition Equal Subset Sum
- Target Sum
- Longest Common Subsequence

### Math (Need 8 more)
- Reverse Integer
- Palindrome Number
- Power of Two
- Happy Number
- Excel Sheet Column Number
- Sqrt(x)
- Pow(x, n)
- Divide Two Integers

## Test Case Guidelines

Each problem should have:
- **Minimum 3 test cases** (for basic testing)
- **Recommended 5-10 test cases** (for thorough testing)
- Include edge cases:
  - Empty input
  - Single element
  - Maximum constraints
  - Negative numbers (if applicable)
  - Special characters (for strings)

Example test cases structure:
```json
[
  {"input": "normal case", "output": "expected"},
  {"input": "edge case 1", "output": "expected"},
  {"input": "edge case 2", "output": "expected"},
  {"input": "maximum constraint", "output": "expected"},
  {"input": "minimum constraint", "output": "expected"}
]
```

## Example: Adding Problem #31

```sql
INSERT INTO code_problems (
  problem_number, title, difficulty, category, tags, 
  description, input_format, output_format, constraints, examples, test_cases
) VALUES (
  31,
  'Two Sum',
  'Easy',
  'Arrays',
  ARRAY['array', 'hash-table'],
  'Given an array of integers nums and an integer target, return indices of the two numbers that add up to target.',
  'First line: integer n (array size). Second line: n space-separated integers. Third line: target integer.',
  'Two space-separated integers representing the indices (0-based)',
  '2 <= n <= 10^4, -10^9 <= nums[i] <= 10^9, -10^9 <= target <= 10^9',
  '[{"input": "4\n2 7 11 15\n9", "output": "0 1", "explanation": "nums[0] + nums[1] = 2 + 7 = 9"}]'::jsonb,
  '[
    {"input": "4\n2 7 11 15\n9", "output": "0 1"},
    {"input": "3\n3 2 4\n6", "output": "1 2"},
    {"input": "2\n3 3\n6", "output": "0 1"}
  ]'::jsonb
);
```

## Bulk Insert Script

For adding many problems at once, create a script:

```sql
-- File: supabase/migrations/00006_insert_more_problems.sql

INSERT INTO code_problems (problem_number, title, difficulty, category, tags, description, input_format, output_format, constraints, examples, test_cases) VALUES
(31, 'Problem 31', 'Easy', 'Arrays', ARRAY['array'], 'Description...', 'Input...', 'Output...', 'Constraints...', '[...]'::jsonb, '[...]'::jsonb),
(32, 'Problem 32', 'Easy', 'Strings', ARRAY['string'], 'Description...', 'Input...', 'Output...', 'Constraints...', '[...]'::jsonb, '[...]'::jsonb),
-- ... continue for all problems
(100, 'Problem 100', 'Hard', 'DP', ARRAY['dp'], 'Description...', 'Input...', 'Output...', 'Constraints...', '[...]'::jsonb, '[...]'::jsonb);
```

## Verification

After adding problems, verify with:

```sql
-- Check total count
SELECT COUNT(*) FROM code_problems;

-- Check distribution by difficulty
SELECT difficulty, COUNT(*) FROM code_problems GROUP BY difficulty;

-- Check distribution by category
SELECT category, COUNT(*) FROM code_problems GROUP BY category ORDER BY COUNT(*) DESC;

-- View all problem numbers
SELECT problem_number, title, difficulty FROM code_problems ORDER BY problem_number;
```

## Tips for Creating Original Problems

1. **Don't copy from LeetCode** - Create original problems or significantly modify existing ones
2. **Clear descriptions** - Make sure the problem statement is unambiguous
3. **Good examples** - Provide 2-3 examples with explanations
4. **Comprehensive test cases** - Cover edge cases and corner cases
5. **Realistic constraints** - Set appropriate limits for time/space complexity
6. **Gradual difficulty** - Easy problems should be solvable by beginners
7. **Educational value** - Each problem should teach a concept or technique

## Resources for Problem Ideas

- Classic algorithms textbooks (CLRS, Sedgewick)
- Competitive programming sites (Codeforces, AtCoder)
- Interview preparation books (Cracking the Coding Interview)
- Academic papers on algorithms
- Real-world programming challenges

## Maintenance

- Regularly review problem difficulty based on acceptance rates
- Update test cases if students find edge cases
- Add hints or explanations for difficult problems
- Monitor which problems are most/least popular
- Adjust categories and tags as needed
