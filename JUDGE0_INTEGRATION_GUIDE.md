# Judge0 Code Execution Engine Integration Guide

## Overview

This guide explains how the Judge0 API integration works for executing and testing student code submissions in the Learning Management System.

## What is Judge0?

Judge0 is an open-source online code execution system that provides:
- **Secure Code Execution**: Runs code in isolated sandboxed environments
- **Multiple Languages**: Supports 60+ programming languages
- **Test Case Validation**: Automatically compares outputs with expected results
- **Performance Metrics**: Provides execution time and memory usage statistics

## Architecture

```
┌─────────────┐      ┌──────────────────┐      ┌─────────────┐      ┌──────────┐
│   Student   │─────▶│  React Frontend  │─────▶│   Supabase  │─────▶│  Judge0  │
│   Browser   │      │  (Monaco Editor) │      │ Edge Function│      │   API    │
└─────────────┘      └──────────────────┘      └─────────────┘      └──────────┘
       ▲                                               │                    │
       │                                               ▼                    │
       │                                        ┌─────────────┐            │
       └────────────────────────────────────────│  Supabase   │◀───────────┘
                    Results + Score             │  Database   │
                                                 └─────────────┘
```

## Components

### 1. Frontend: SolveCodingProblem.tsx

**Location**: `src/pages/SolveCodingProblem.tsx`

**Features**:
- Monaco code editor with syntax highlighting
- Language selection (Python, JavaScript, C++, C, Java)
- Custom input testing
- Run button for quick testing
- Submit button for graded evaluation
- Real-time test results display

**Key Functions**:

```typescript
// Run code with custom input
const handleRun = async () => {
  const { data } = await supabase.functions.invoke('execute-code', {
    body: { code, language, input: customInput }
  });
  setOutput(data.output);
};

// Submit code for grading
const handleSubmit = async () => {
  const { data } = await supabase.functions.invoke('execute-code', {
    body: { code, language, testCases }
  });
  // Save submission with score
  await supabase.from('coding_submissions').insert({
    problem_id, student_id, code, language,
    status: data.passedCount === data.totalCount ? 'accepted' : 'wrong_answer',
    score: data.score,
    test_results: data.results
  });
};
```

### 2. Backend: execute-code Edge Function

**Location**: `supabase/functions/execute-code/index.ts`

**Purpose**: Securely handles code execution requests and communicates with Judge0 API

**Flow**:
1. Receives code, language, and test cases from frontend
2. Validates input and maps language to Judge0 language ID
3. Encodes code and inputs in base64
4. Sends submission to Judge0 API
5. Waits for execution results
6. Decodes outputs and compares with expected results
7. Calculates score and returns results

**Language Support**:
```typescript
const LANGUAGE_IDS = {
  javascript: 63, // Node.js
  python: 71,     // Python 3
  cpp: 54,        // C++ (GCC 9.2.0)
  c: 50,          // C (GCC 9.2.0)
  java: 62,       // Java (OpenJDK 13.0.1)
};
```

### 3. Database Schema

**coding_problems table**:
```sql
CREATE TABLE coding_problems (
  id uuid PRIMARY KEY,
  title text NOT NULL,
  description text NOT NULL,
  input_format text NOT NULL,
  output_format text NOT NULL,
  constraints text,
  sample_input text NOT NULL,
  sample_output text NOT NULL,
  test_cases jsonb NOT NULL,  -- Array of {input, expected_output}
  difficulty text NOT NULL,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now()
);
```

**coding_submissions table**:
```sql
CREATE TABLE coding_submissions (
  id uuid PRIMARY KEY,
  problem_id uuid REFERENCES coding_problems(id),
  student_id uuid REFERENCES profiles(id),
  code text NOT NULL,
  language text NOT NULL,
  status text NOT NULL,  -- 'accepted', 'wrong_answer', 'runtime_error', etc.
  score integer,
  test_results jsonb,
  submitted_at timestamptz DEFAULT now()
);
```

## Setup Instructions

### Step 1: Get Judge0 API Key

1. Go to [RapidAPI Judge0](https://rapidapi.com/judge0-official/api/judge0-ce)
2. Sign up for a free account
3. Subscribe to the Judge0 CE (Community Edition) plan
4. Copy your API key from the dashboard

### Step 2: Configure Environment Variables

The following environment variables have been added to your Supabase project:

```bash
JUDGE0_API_URL=https://judge0-ce.p.rapidapi.com
JUDGE0_API_HOST=judge0-ce.p.rapidapi.com
JUDGE0_API_KEY=YOUR_RAPIDAPI_KEY_HERE  # ⚠️ REPLACE THIS
```

**To update the API key**:
1. Go to your Supabase Dashboard
2. Navigate to Project Settings → Edge Functions → Secrets
3. Update the `JUDGE0_API_KEY` value with your actual RapidAPI key

### Step 3: Install Dependencies

The Monaco Editor has been added to `package.json`:

```bash
pnpm install
```

### Step 4: Deploy Edge Function

The `execute-code` Edge Function has already been deployed to your Supabase project.

**To redeploy** (if you make changes):
```bash
supabase functions deploy execute-code
```

## Usage Guide

### For Teachers: Creating Coding Problems

1. Go to Dashboard → Coding Problems (Manage)
2. Click "Create New Problem"
3. Fill in the form:
   - **Title**: Problem name (e.g., "Two Sum")
   - **Description**: Problem statement
   - **Input Format**: How input is provided
   - **Output Format**: Expected output format
   - **Constraints**: Limits and constraints
   - **Sample Input**: Example input
   - **Sample Output**: Expected output for sample
   - **Test Cases**: Add multiple test cases in JSON format

**Test Cases Format**:
```json
[
  {
    "input": "5\n1 2 3 4 5",
    "expected_output": "15"
  },
  {
    "input": "3\n10 20 30",
    "expected_output": "60"
  }
]
```

### For Students: Solving Problems

1. Go to Dashboard → Coding Problems
2. Click "Solve Problem" on any problem card
3. Read the problem description and sample test cases
4. Select your preferred programming language
5. Write your code in the Monaco editor
6. **Test with custom input**:
   - Switch to "Custom Input" tab
   - Enter test input
   - Click "Run Code"
   - View output in the output panel
7. **Submit for grading**:
   - Click "Submit" button
   - Code runs against all hidden test cases
   - View results in "Test Results" tab
   - See your score and which tests passed/failed

## Code Execution Flow

### Run Code (Testing)

```
Student writes code
       ↓
Clicks "Run Code"
       ↓
Frontend sends: { code, language, input }
       ↓
Edge Function → Judge0 API
       ↓
Judge0 executes code with custom input
       ↓
Returns: { output, stderr, time, memory }
       ↓
Frontend displays output
```

### Submit Code (Grading)

```
Student writes code
       ↓
Clicks "Submit"
       ↓
Frontend sends: { code, language, testCases }
       ↓
Edge Function loops through all test cases
       ↓
For each test case:
  - Submit to Judge0
  - Get output
  - Compare with expected output
  - Mark as passed/failed
       ↓
Calculate score: (passed / total) * 100
       ↓
Save submission to database
       ↓
Return results to frontend
       ↓
Display test results and score
```

## Judge0 Response Statuses

| Status ID | Description | Meaning |
|-----------|-------------|---------|
| 1 | In Queue | Submission is waiting to be processed |
| 2 | Processing | Code is being executed |
| 3 | Accepted | Code executed successfully and output matches |
| 4 | Wrong Answer | Code executed but output doesn't match |
| 5 | Time Limit Exceeded | Code took too long to execute |
| 6 | Compilation Error | Code failed to compile |
| 7 | Runtime Error (SIGSEGV) | Segmentation fault |
| 8 | Runtime Error (SIGXFSZ) | Output size exceeded |
| 9 | Runtime Error (SIGFPE) | Floating point exception |
| 10 | Runtime Error (SIGABRT) | Aborted |
| 11 | Runtime Error (NZEC) | Non-zero exit code |
| 12 | Runtime Error (Other) | Other runtime error |
| 13 | Internal Error | Judge0 system error |
| 14 | Exec Format Error | Invalid executable format |

## Security Features

### 1. Isolated Execution
- Judge0 runs code in Docker containers
- Each submission is isolated from others
- No access to file system or network

### 2. Resource Limits
- **Time Limit**: 5 seconds per execution
- **Memory Limit**: 128 MB
- **Output Limit**: 1 MB

### 3. API Key Protection
- API key stored in Supabase secrets
- Never exposed to frontend
- Only Edge Function can access it

### 4. Input Validation
- Code and language are required
- Language must be supported
- Test cases must be valid JSON

## Error Handling

### Frontend Errors
```typescript
try {
  const { data, error } = await supabase.functions.invoke('execute-code', {...});
  if (error) {
    const errorMsg = await error?.context?.text();
    toast({ title: 'Error', description: errorMsg, variant: 'destructive' });
  }
} catch (err) {
  toast({ title: 'Error', description: 'Failed to execute code' });
}
```

### Backend Errors
- Invalid language → 400 Bad Request
- Judge0 API error → 500 Internal Server Error
- Network timeout → Retry mechanism

### Common Issues

1. **"Unsupported language" error**
   - Check language name matches supported languages
   - Ensure language ID mapping is correct

2. **"Judge0 API error" message**
   - Verify API key is correct
   - Check RapidAPI subscription is active
   - Ensure API quota is not exceeded

3. **Compilation errors**
   - Check code syntax
   - Verify language-specific requirements
   - Review error messages in output panel

4. **Wrong answer on test cases**
   - Check output format matches exactly
   - Verify no extra spaces or newlines
   - Test with sample input first

## Performance Optimization

### 1. Batch Test Cases
- All test cases run in parallel when possible
- Results aggregated before returning

### 2. Base64 Encoding
- Reduces payload size
- Handles special characters safely

### 3. Wait Parameter
- `wait=true` in API call
- Eliminates need for polling
- Faster response times

## Monitoring and Analytics

### Track Submissions
```sql
-- View all submissions for a problem
SELECT 
  s.id,
  p.nickname as student_name,
  s.language,
  s.status,
  s.score,
  s.submitted_at
FROM coding_submissions s
JOIN profiles p ON s.student_id = p.id
WHERE s.problem_id = 'problem-uuid'
ORDER BY s.submitted_at DESC;
```

### Calculate Success Rate
```sql
-- Success rate per problem
SELECT 
  cp.title,
  COUNT(*) as total_submissions,
  COUNT(*) FILTER (WHERE cs.status = 'accepted') as accepted,
  ROUND(
    COUNT(*) FILTER (WHERE cs.status = 'accepted')::numeric / 
    COUNT(*)::numeric * 100, 
    2
  ) as success_rate
FROM coding_problems cp
LEFT JOIN coding_submissions cs ON cp.id = cs.problem_id
GROUP BY cp.id, cp.title;
```

## Pricing

### Judge0 CE (Community Edition) on RapidAPI

**Free Tier**:
- 50 requests/day
- Suitable for small classes or testing

**Basic Plan** ($5/month):
- 500 requests/day
- Good for small to medium classes

**Pro Plan** ($15/month):
- 2000 requests/day
- Suitable for large classes

**Mega Plan** ($50/month):
- 10000 requests/day
- For multiple classes or institutions

### Cost Estimation

- Average student: 10-20 submissions per problem
- Class of 30 students: 300-600 submissions per assignment
- Recommended: Basic or Pro plan for most use cases

## Alternative: Self-Hosted Judge0

For unlimited usage, you can self-host Judge0:

1. **Requirements**:
   - Docker and Docker Compose
   - Linux server (2GB RAM minimum)
   - Public IP or domain

2. **Setup**:
```bash
git clone https://github.com/judge0/judge0.git
cd judge0
docker-compose up -d
```

3. **Update Environment Variables**:
```bash
JUDGE0_API_URL=http://your-server-ip:2358
JUDGE0_API_KEY=  # Leave empty for self-hosted
```

## Troubleshooting

### Issue: Monaco Editor not loading
**Solution**: Ensure `@monaco-editor/react` is installed
```bash
pnpm install @monaco-editor/react
```

### Issue: Edge Function timeout
**Solution**: Increase timeout in function configuration
```typescript
// In index.ts
Deno.serve({ timeout: 30 }, async (req) => {...});
```

### Issue: Test cases not parsing
**Solution**: Ensure test_cases is valid JSON array
```typescript
const testCases = Array.isArray(problem.test_cases) 
  ? problem.test_cases 
  : JSON.parse(problem.test_cases);
```

### Issue: Output mismatch despite correct answer
**Solution**: Trim whitespace and normalize line endings
```typescript
const stdout = result.stdout ? atob(result.stdout).trim() : "";
const expected = testCase.expected_output.trim();
```

## Future Enhancements

### Planned Features
- [ ] Code plagiarism detection
- [ ] Syntax highlighting for test results
- [ ] Code execution history
- [ ] Leaderboard based on execution time
- [ ] Support for more languages
- [ ] Code templates for each language
- [ ] Hints system for students
- [ ] Partial credit for partially correct solutions

### Advanced Features
- [ ] Real-time collaborative coding
- [ ] Code review by teachers
- [ ] Automated code quality analysis
- [ ] Performance benchmarking
- [ ] Contest mode with time limits

## Support

For issues or questions:
1. Check this documentation first
2. Review Judge0 API documentation: https://ce.judge0.com/
3. Check Supabase Edge Functions logs
4. Contact system administrator

## Conclusion

The Judge0 integration provides a robust, secure, and scalable solution for code execution in the LMS. Students can practice coding problems with instant feedback, while teachers can create and manage coding assignments with automatic grading.

**Key Benefits**:
- ✅ Secure code execution
- ✅ Multiple language support
- ✅ Automatic grading
- ✅ Real-time feedback
- ✅ Performance metrics
- ✅ Easy to use interface
- ✅ Scalable architecture

**Remember to update your Judge0 API key in Supabase secrets before using the system!**
