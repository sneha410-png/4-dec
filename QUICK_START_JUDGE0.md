# Quick Start: Judge0 Code Execution

## 🚀 Get Started in 3 Steps

### Step 1: Get Your Judge0 API Key (5 minutes)

1. Visit [RapidAPI Judge0](https://rapidapi.com/judge0-official/api/judge0-ce)
2. Click "Sign Up" (or "Log In" if you have an account)
3. Subscribe to **Judge0 CE** (Free tier available)
4. Copy your **X-RapidAPI-Key** from the dashboard

### Step 2: Update Supabase Secret (2 minutes)

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to: **Project Settings** → **Edge Functions** → **Secrets**
4. Find `JUDGE0_API_KEY` and click **Edit**
5. Paste your RapidAPI key
6. Click **Save**

### Step 3: Test the System (3 minutes)

1. **As Teacher**:
   - Go to Dashboard → Coding Problems (Manage)
   - Click "Create New Problem"
   - Fill in the form with a simple problem:
     ```
     Title: Sum of Two Numbers
     Description: Write a program that reads two integers and prints their sum
     Input Format: Two integers on separate lines
     Output Format: One integer (the sum)
     Sample Input:
     5
     3
     Sample Output:
     8
     Test Cases:
     [
       {"input": "5\n3", "expected_output": "8"},
       {"input": "10\n20", "expected_output": "30"}
     ]
     ```
   - Click "Create Problem"

2. **As Student**:
   - Go to Dashboard → Coding Problems
   - Click "Solve Problem" on your created problem
   - Write code in Python:
     ```python
     a = int(input())
     b = int(input())
     print(a + b)
     ```
   - Click "Run Code" to test with custom input
   - Click "Submit" to run against all test cases
   - View your score and test results!

## ✅ That's It!

Your code execution engine is now ready. Students can:
- Write code in 5 languages (Python, JavaScript, C++, C, Java)
- Test with custom inputs
- Submit for automatic grading
- View detailed test results

## 📚 Need More Help?

See the complete guide: `JUDGE0_INTEGRATION_GUIDE.md`

## 🎯 Supported Languages

| Language | Version | Language ID |
|----------|---------|-------------|
| Python | 3.8+ | 71 |
| JavaScript | Node.js 12+ | 63 |
| C++ | GCC 9.2.0 | 54 |
| C | GCC 9.2.0 | 50 |
| Java | OpenJDK 13 | 62 |

## 💡 Tips

- **Free Tier**: 50 requests/day (good for testing)
- **Upgrade**: $5/month for 500 requests/day
- **Test Cases**: Add 3-5 test cases per problem
- **Output Format**: Ensure exact match (no extra spaces/newlines)

## 🔒 Security

- API key is stored securely in Supabase
- Code runs in isolated Docker containers
- No access to file system or network
- Resource limits: 5s timeout, 128MB memory

## 🐛 Troubleshooting

**Error: "Judge0 API error"**
- Check if API key is correct
- Verify RapidAPI subscription is active

**Error: "Unsupported language"**
- Use: python, javascript, cpp, c, or java

**Wrong Answer on correct code**
- Check output format (trim spaces)
- Verify newline characters

## 🎉 Success!

You now have a fully functional code execution engine integrated into your LMS!
