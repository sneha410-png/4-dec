# Judge0 API Setup Guide

## What is Judge0?
Judge0 is a robust, scalable, and open-source online code execution system. It's used by CodeMaster to compile and run C, C++, and Java code submissions.

## Getting a Free API Key

### Step 1: Sign up for RapidAPI
1. Go to [RapidAPI](https://rapidapi.com/)
2. Click "Sign Up" and create a free account
3. Verify your email address

### Step 2: Subscribe to Judge0 CE
1. Visit [Judge0 CE API](https://rapidapi.com/judge0-official/api/judge0-ce)
2. Click "Subscribe to Test"
3. Select the **FREE** plan (50 requests/day)
4. Click "Subscribe"

### Step 3: Get Your API Key
1. After subscribing, you'll see your API key in the "Code Snippets" section
2. Look for `X-RapidAPI-Key` in the header
3. Copy the key value

### Step 4: Add to Environment Variables
1. Open the `.env` file in the project root
2. Find the line: `VITE_JUDGE0_API_KEY=your_judge0_api_key_here`
3. Replace `your_judge0_api_key_here` with your actual API key
4. Save the file

Example:
```
VITE_JUDGE0_API_KEY=abc123def456ghi789jkl012mno345pqr
```

## Supported Languages

The CodeMaster platform uses these Judge0 language IDs:

| Language | Language ID | Compiler/Version |
|----------|-------------|------------------|
| C        | 50          | GCC 9.2.0        |
| C++      | 54          | G++ 9.2.0        |
| Java     | 62          | OpenJDK 13.0.1   |

## API Limits

### Free Plan
- **50 requests per day**
- Suitable for testing and small classes
- Resets every 24 hours

### Paid Plans (if needed)
- **Basic**: $10/month - 10,000 requests/month
- **Pro**: $50/month - 100,000 requests/month
- **Ultra**: $200/month - 1,000,000 requests/month

## Testing the Integration

After adding your API key:

1. Restart the development server
2. Login as a student
3. Go to Dashboard → Coding tab
4. Click on any problem
5. Write a simple program:
   ```cpp
   #include <iostream>
   using namespace std;
   
   int main() {
       cout << "Hello World";
       return 0;
   }
   ```
6. Click "Run Code"
7. You should see "Hello World" in the output

## Troubleshooting

### Error: "Failed to execute code"
- Check if your API key is correct
- Verify you haven't exceeded the daily limit
- Check your internet connection

### Error: "Compilation Error"
- Check your code syntax
- Make sure you selected the correct language

### Error: "Time Limit Exceeded"
- Your code is taking too long to execute
- Optimize your algorithm
- Judge0 has a 5-second timeout

## Alternative: Self-Hosted Judge0

For production use with many students, consider self-hosting Judge0:

1. Follow the [Judge0 installation guide](https://github.com/judge0/judge0)
2. Deploy on your own server or cloud platform
3. Update the API endpoint in the code:
   - File: `src/components/codemaster/ProblemDetail.tsx`
   - Replace `https://judge0-ce.p.rapidapi.com` with your endpoint
   - Remove the RapidAPI headers

## Security Notes

- Never commit your API key to version control
- Keep your `.env` file private
- Rotate your API key if it's exposed
- Monitor your API usage on RapidAPI dashboard

## Support

- Judge0 Documentation: https://ce.judge0.com/
- RapidAPI Support: https://rapidapi.com/support
- Judge0 GitHub: https://github.com/judge0/judge0
