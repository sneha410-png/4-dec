import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Play, Send, CheckCircle2, XCircle, Trophy, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/db/supabase';
import { useAuth } from 'miaoda-auth-react';
import type { CodingProblem } from '@/types/types';

interface CodeEditorProps {
  problem: CodingProblem;
  onSubmitSuccess?: () => void;
}

interface TestResult {
  passed: boolean;
  input: string;
  expected: string;
  actual: string;
  error?: string;
  marks: number;
  maxMarks: number;
}

export default function CodeEditor({ problem, onSubmitSuccess }: CodeEditorProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState<'javascript' | 'python' | 'cpp' | 'java' | 'kotlin' | 'csharp'>('javascript');
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<{
    passed: number;
    total: number;
    marks: number;
    maxMarks: number;
  } | null>(null);

  const getDefaultCode = () => {
    switch (language) {
      case 'javascript':
        return '// Write your JavaScript code here\nfunction solution(input) {\n  // Your code here\n  return output;\n}\n';
      case 'python':
        return '# Write your Python code here\ndef solution(input):\n    # Your code here\n    return output\n';
      case 'cpp':
        return '// Write your C++ code here\n#include <iostream>\nusing namespace std;\n\nint main() {\n    // Your code here\n    return 0;\n}\n';
      case 'java':
        return '// Write your Java code here\npublic class Solution {\n    public static void main(String[] args) {\n        // Your code here\n    }\n}\n';
      case 'kotlin':
        return '// Write your Kotlin code here\nfun main() {\n    // Your code here\n}\n';
      case 'csharp':
        return '// Write your C# code here\nusing System;\n\nclass Solution {\n    static void Main() {\n        // Your code here\n    }\n}\n';
      default:
        return '';
    }
  };

  const executeCode = (code: string, input: string): string => {
    try {
      if (language === 'javascript') {
        const func = new Function('input', `
          ${code}
          return solution(input);
        `);
        return String(func(input));
      } else {
        return `${language.toUpperCase()} execution not available in browser. Please submit for evaluation.`;
      }
      return '';
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : 'Execution error');
    }
  };

  const handleRun = () => {
    if (!code.trim()) {
      toast({
        title: 'Error',
        description: 'Please write some code first',
        variant: 'destructive'
      });
      return;
    }

    setRunning(true);
    setShowResults(true);
    const results: TestResult[] = [];
    const marksPerTest = Math.floor(100 / problem.test_cases.length);

    try {
      problem.test_cases.forEach((testCase) => {
        try {
          const output = executeCode(code, testCase.input);
          const passed = output.trim() === testCase.output.trim();
          results.push({
            passed,
            input: testCase.input,
            expected: testCase.output,
            actual: output,
            marks: passed ? marksPerTest : 0,
            maxMarks: marksPerTest
          });
        } catch (error) {
          results.push({
            passed: false,
            input: testCase.input,
            expected: testCase.output,
            actual: '',
            error: error instanceof Error ? error.message : 'Runtime error',
            marks: 0,
            maxMarks: marksPerTest
          });
        }
      });

      setTestResults(results);
      
      const passedCount = results.filter(r => r.passed).length;
      toast({
        title: passedCount === results.length ? 'All Tests Passed! ✓' : 'Some Tests Failed',
        description: `${passedCount}/${results.length} test cases passed`,
        variant: passedCount === results.length ? 'default' : 'destructive'
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to run code',
        variant: 'destructive'
      });
    }

    setRunning(false);
  };

  const handleSubmit = async () => {
    if (!user || !code.trim()) {
      toast({
        title: 'Error',
        description: 'Please write some code first',
        variant: 'destructive'
      });
      return;
    }

    setSubmitting(true);
    setShowResults(true);

    try {
      const results: TestResult[] = [];
      const marksPerTest = Math.floor(100 / problem.test_cases.length);

      problem.test_cases.forEach((testCase) => {
        try {
          const output = executeCode(code, testCase.input);
          const passed = output.trim() === testCase.output.trim();
          results.push({
            passed,
            input: testCase.input,
            expected: testCase.output,
            actual: output,
            marks: passed ? marksPerTest : 0,
            maxMarks: marksPerTest
          });
        } catch (error) {
          results.push({
            passed: false,
            input: testCase.input,
            expected: testCase.output,
            actual: '',
            error: error instanceof Error ? error.message : 'Runtime error',
            marks: 0,
            maxMarks: marksPerTest
          });
        }
      });

      setTestResults(results);

      const passedCount = results.filter(r => r.passed).length;
      const totalTests = results.length;
      const maxMarks = 100;
      const marks = Math.round((passedCount / totalTests) * maxMarks);
      const status = passedCount === totalTests ? 'passed' : 'failed';

      const { error } = await supabase.from('coding_submissions').insert({
        problem_id: problem.id,
        student_id: user.id,
        code,
        language,
        status,
        test_results: results,
        marks,
        max_marks: maxMarks
      });

      if (error) throw error;

      setSubmissionResult({
        passed: passedCount,
        total: totalTests,
        marks,
        maxMarks
      });

      toast({
        title: passedCount === totalTests ? '🎉 Congratulations!' : '😔 Keep Trying!',
        description: passedCount === totalTests 
          ? `Perfect! All test cases passed. Score: ${marks}/${maxMarks}`
          : `${passedCount}/${totalTests} test cases passed. Score: ${marks}/${maxMarks}`,
        variant: passedCount === totalTests ? 'default' : 'destructive'
      });

      onSubmitSuccess?.();
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to submit code',
        variant: 'destructive'
      });
    }

    setSubmitting(false);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{problem.title}</CardTitle>
              <CardDescription className="mt-2">
                <Badge variant={
                  problem.difficulty === 'easy' ? 'default' :
                  problem.difficulty === 'medium' ? 'secondary' : 'destructive'
                }>
                  {problem.difficulty}
                </Badge>
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="problem" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="problem">Problem</TabsTrigger>
              <TabsTrigger value="examples">Examples</TabsTrigger>
              <TabsTrigger value="constraints">Constraints</TabsTrigger>
            </TabsList>
            
            <TabsContent value="problem" className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {problem.description}
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Input Format</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {problem.input_format}
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Output Format</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {problem.output_format}
                </p>
              </div>
            </TabsContent>

            <TabsContent value="examples" className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Sample Input</h3>
                <pre className="bg-muted p-3 rounded text-sm">
                  {problem.sample_input}
                </pre>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Sample Output</h3>
                <pre className="bg-muted p-3 rounded text-sm">
                  {problem.sample_output}
                </pre>
              </div>
            </TabsContent>

            <TabsContent value="constraints">
              <div>
                <h3 className="font-semibold mb-2">Constraints</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {problem.constraints || 'No specific constraints provided'}
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Code Editor</CardTitle>
            <Select value={language} onValueChange={(val) => setLanguage(val as any)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="javascript">JavaScript</SelectItem>
                <SelectItem value="python">Python</SelectItem>
                <SelectItem value="cpp">C++</SelectItem>
                <SelectItem value="java">Java</SelectItem>
                <SelectItem value="kotlin">Kotlin</SelectItem>
                <SelectItem value="csharp">C#</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            value={code || getDefaultCode()}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Write your code here..."
            className="font-mono text-sm min-h-[400px]"
          />
          
          <div className="flex gap-2">
            <Button
              onClick={handleRun}
              disabled={running || submitting}
              variant="outline"
            >
              <Play className="w-4 h-4 mr-2" />
              {running ? 'Running...' : 'Run Code'}
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={running || submitting}
            >
              <Send className="w-4 h-4 mr-2" />
              {submitting ? 'Submitting...' : 'Submit Solution'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {showResults && submissionResult && (
        <Card className={submissionResult.passed === submissionResult.total ? 'border-green-500' : 'border-destructive'}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {submissionResult.passed === submissionResult.total ? (
                <>
                  <Trophy className="w-6 h-6 text-green-500" />
                  🎉 Congratulations!
                </>
              ) : (
                <>
                  <AlertCircle className="w-6 h-6 text-destructive" />
                  😔 Keep Trying!
                </>
              )}
            </CardTitle>
            <CardDescription>
              {submissionResult.passed === submissionResult.total
                ? 'Perfect! You solved the problem correctly!'
                : 'Some test cases failed. Review your solution and try again.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">Test Cases Passed</p>
                <p className="text-2xl font-bold">
                  {submissionResult.passed}/{submissionResult.total}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Score</p>
                <p className="text-2xl font-bold text-primary">
                  {submissionResult.marks}/{submissionResult.maxMarks}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {showResults && testResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Step-by-Step Test Results</span>
              <Badge variant="outline" className="text-base">
                Total: {testResults.reduce((sum, r) => sum + r.marks, 0)}/
                {testResults.reduce((sum, r) => sum + r.maxMarks, 0)} marks
              </Badge>
            </CardTitle>
            <CardDescription>
              Detailed breakdown of each test case execution
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {testResults.map((result, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border ${
                  result.passed ? 'border-green-500 bg-green-50 dark:bg-green-950' : 'border-destructive bg-red-50 dark:bg-red-950'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {result.passed ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-destructive" />
                    )}
                    <span className="font-semibold">
                      Test Case {index + 1}: {result.passed ? 'Passed ✓' : 'Failed ✗'}
                    </span>
                  </div>
                  <Badge variant={result.passed ? 'default' : 'destructive'} className="font-semibold">
                    {result.marks}/{result.maxMarks} marks
                  </Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium text-muted-foreground">Input: </span>
                    <code className="bg-muted px-2 py-1 rounded ml-2">{result.input}</code>
                  </div>
                  <div>
                    <span className="font-medium text-muted-foreground">Expected Output: </span>
                    <code className="bg-muted px-2 py-1 rounded ml-2">{result.expected}</code>
                  </div>
                  <div>
                    <span className="font-medium text-muted-foreground">Your Output: </span>
                    <code className={`px-2 py-1 rounded ml-2 ${
                      result.passed ? 'bg-green-100 dark:bg-green-900' : 'bg-red-100 dark:bg-red-900'
                    }`}>
                      {result.error || result.actual}
                    </code>
                  </div>
                  {!result.passed && !result.error && (
                    <div className="mt-2 p-2 bg-muted rounded text-xs">
                      <span className="font-medium">💡 Hint: </span>
                      Your output doesn't match the expected output. Check your logic and try again.
                    </div>
                  )}
                  {result.error && (
                    <div className="mt-2 p-2 bg-destructive/10 rounded text-xs text-destructive">
                      <span className="font-medium">⚠️ Error: </span>
                      {result.error}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
