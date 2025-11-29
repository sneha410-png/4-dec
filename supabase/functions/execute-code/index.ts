import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const JUDGE0_API_URL = Deno.env.get("JUDGE0_API_URL") || "https://judge0-ce.p.rapidapi.com";
const JUDGE0_API_KEY = Deno.env.get("JUDGE0_API_KEY") || "";
const JUDGE0_API_HOST = Deno.env.get("JUDGE0_API_HOST") || "judge0-ce.p.rapidapi.com";

// Language ID mapping for Judge0
const LANGUAGE_IDS: Record<string, number> = {
  javascript: 63, // Node.js
  python: 71,     // Python 3
  cpp: 54,        // C++ (GCC 9.2.0)
  c: 50,          // C (GCC 9.2.0)
  java: 62,       // Java (OpenJDK 13.0.1)
};

interface ExecuteCodeRequest {
  code: string;
  language: string;
  input?: string;
  testCases?: Array<{ input: string; expected_output: string }>;
}

interface Judge0Submission {
  source_code: string;
  language_id: number;
  stdin?: string;
  expected_output?: string;
}

interface Judge0Response {
  stdout: string | null;
  stderr: string | null;
  compile_output: string | null;
  message: string | null;
  status: {
    id: number;
    description: string;
  };
  time: string | null;
  memory: number | null;
}

Deno.serve(async (req: Request) => {
  // Handle CORS
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  }

  try {
    const { code, language, input, testCases }: ExecuteCodeRequest = await req.json();

    // Validate input
    if (!code || !language) {
      return new Response(
        JSON.stringify({ error: "Code and language are required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Get language ID
    const languageId = LANGUAGE_IDS[language.toLowerCase()];
    if (!languageId) {
      return new Response(
        JSON.stringify({ error: `Unsupported language: ${language}` }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // If testCases are provided, run against all test cases
    if (testCases && testCases.length > 0) {
      const results = [];
      let passedCount = 0;

      for (const testCase of testCases) {
        const submission: Judge0Submission = {
          source_code: btoa(code),
          language_id: languageId,
          stdin: btoa(testCase.input),
          expected_output: btoa(testCase.expected_output.trim()),
        };

        // Submit to Judge0
        const submitResponse = await fetch(`${JUDGE0_API_URL}/submissions?base64_encoded=true&wait=true`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-RapidAPI-Key": JUDGE0_API_KEY,
            "X-RapidAPI-Host": JUDGE0_API_HOST,
          },
          body: JSON.stringify(submission),
        });

        if (!submitResponse.ok) {
          throw new Error(`Judge0 API error: ${submitResponse.statusText}`);
        }

        const result: Judge0Response = await submitResponse.json();

        // Decode output
        const stdout = result.stdout ? atob(result.stdout).trim() : "";
        const stderr = result.stderr ? atob(result.stderr) : "";
        const compileOutput = result.compile_output ? atob(result.compile_output) : "";

        const passed = result.status.id === 3 && stdout === testCase.expected_output.trim();
        if (passed) passedCount++;

        results.push({
          input: testCase.input,
          expected_output: testCase.expected_output,
          actual_output: stdout,
          stderr,
          compile_output: compileOutput,
          status: result.status.description,
          passed,
          time: result.time,
          memory: result.memory,
        });
      }

      return new Response(
        JSON.stringify({
          success: true,
          results,
          passedCount,
          totalCount: testCases.length,
          score: Math.round((passedCount / testCases.length) * 100),
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      );
    } else {
      // Single execution with optional input
      const submission: Judge0Submission = {
        source_code: btoa(code),
        language_id: languageId,
      };

      if (input) {
        submission.stdin = btoa(input);
      }

      // Submit to Judge0
      const submitResponse = await fetch(`${JUDGE0_API_URL}/submissions?base64_encoded=true&wait=true`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-RapidAPI-Key": JUDGE0_API_KEY,
          "X-RapidAPI-Host": JUDGE0_API_HOST,
        },
        body: JSON.stringify(submission),
      });

      if (!submitResponse.ok) {
        throw new Error(`Judge0 API error: ${submitResponse.statusText}`);
      }

      const result: Judge0Response = await submitResponse.json();

      // Decode output
      const stdout = result.stdout ? atob(result.stdout) : "";
      const stderr = result.stderr ? atob(result.stderr) : "";
      const compileOutput = result.compile_output ? atob(result.compile_output) : "";

      return new Response(
        JSON.stringify({
          success: true,
          output: stdout,
          stderr,
          compile_output: compileOutput,
          status: result.status.description,
          time: result.time,
          memory: result.memory,
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      );
    }
  } catch (error) {
    console.error("Error executing code:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
});
