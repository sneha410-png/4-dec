import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Send, CheckCircle2, XCircle, Trophy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/db/supabase';
import { useAuth } from 'miaoda-auth-react';
import type { CodingProblem } from '@/types/types';

interface CodeEditorProps {
  problem: CodingProblem;
  onSubmitSuccess?: () => void;
}

export default function CodeEditor({ problem, onSubmitSuccess }: CodeEditorProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState<'c' | 'cpp'>(problem.solution_language as 'c' | 'cpp' || 'c');
  const [output, setOutput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<{
    passed: boolean;
    marks: number;
    maxMarks: number;
  } | null>(null);

  const getDefaultCode = () => {
    if (language === 'c') {
      return '// Write your C code here\n#include <stdio.h>\n\nint main() {\n    // Your code here\n    return 0;\n}\n';
    } else {
      return '// Write your C++ code here\n#include <iostream>\nusing namespace std;\n\nint main() {\n    // Your code here\n    return 0;\n}\n';
    }
  };

  const handleSubmit = async () => {
    if (!user) return;

    if (!code.trim()) {
      toast({
        title: 'Error',
        description: 'Please write some code first',
        variant: 'destructive'
      });
      return;
    }

    if (!output.trim()) {
      toast({
        title: 'Error',
        description: 'Please provide the output of your code',
        variant: 'destructive'
      });
      return;
    }

    setSubmitting(true);

    const expectedOutput = problem.expected_output?.trim() || '';
    const actualOutput = output.trim();
    const passed = actualOutput === expectedOutput;
    const autoMarks = passed ? 100 : 0;

    const submissionData = {
      problem_id: problem.id,
      student_id: user.id,
      code,
      language,
      actual_output: actualOutput,
      auto_marks: autoMarks,
      status: passed ? 'accepted' : 'wrong_answer'
    };

    const { error } = await supabase
      .from('coding_submissions')
      .insert(submissionData);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } else {
      setSubmissionResult({
        passed,
        marks: autoMarks,
        maxMarks: 100
      });
      toast({
        title: passed ? 'Success!' : 'Submitted',
        description: passed 
          ? 'Your solution is correct! Full marks awarded.' 
          : 'Your output does not match the expected output. Please try again.',
        variant: passed ? 'default' : 'destructive'
      });
      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    }

    setSubmitting(false);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{problem.title}</CardTitle>
          <CardDescription>
            <Badge variant="secondary">{problem.difficulty}</Badge>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="problem" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="problem">Problem</TabsTrigger>
              <TabsTrigger value="testcases">Test Cases</TabsTrigger>
            </TabsList>

            <TabsContent value="problem" className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {problem.description}
                </p>
              </div>

              {problem.input_format && (
                <div>
                  <h3 className="font-semibold mb-2">Input Format</h3>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {problem.input_format}
                  </p>
                </div>
              )}

              {problem.output_format && (
                <div>
                  <h3 className="font-semibold mb-2">Output Format</h3>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {problem.output_format}
                  </p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="testcases" className="space-y-4">
              {problem.test_cases && problem.test_cases.length > 0 ? (
                problem.test_cases.map((testCase, index) => (
                  <Card key={index}>
                    <CardHeader>
                      <CardTitle className="text-sm">Test Case {index + 1}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div>
                        <Label className="text-xs">Input:</Label>
                        <pre className="text-xs bg-muted p-2 rounded mt-1 font-mono">
                          {testCase.input}
                        </pre>
                      </div>
                      <div>
                        <Label className="text-xs">Expected Output:</Label>
                        <pre className="text-xs bg-muted p-2 rounded mt-1 font-mono">
                          {testCase.output}
                        </pre>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No test cases available</p>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Code Editor</CardTitle>
          <CardDescription>Write your solution in {language === 'c' ? 'C' : 'C++'}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="language">Programming Language</Label>
            <Select value={language} onValueChange={(val) => setLanguage(val as 'c' | 'cpp')}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="c">C</SelectItem>
                <SelectItem value="cpp">C++</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="code">Your Code</Label>
            <Textarea
              id="code"
              value={code || getDefaultCode()}
              onChange={(e) => setCode(e.target.value)}
              placeholder={getDefaultCode()}
              className="font-mono text-sm min-h-[300px]"
            />
          </div>

          <div>
            <Label htmlFor="output">Output of Your Code *</Label>
            <Textarea
              id="output"
              value={output}
              onChange={(e) => setOutput(e.target.value)}
              placeholder="Paste the output of your code here after running it on your local machine..."
              className="font-mono text-sm min-h-[100px]"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Run your code on your local machine and paste the output here. The system will compare it with the expected output.
            </p>
          </div>

          <Button onClick={handleSubmit} disabled={submitting} className="w-full">
            <Send className="w-4 h-4 mr-2" />
            {submitting ? 'Submitting...' : 'Submit Solution'}
          </Button>

          {submissionResult && (
            <Card className={submissionResult.passed ? 'border-green-500' : 'border-destructive'}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {submissionResult.passed ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                      Accepted
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-destructive" />
                      Wrong Answer
                    </>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                  <span className="font-semibold">
                    Marks: {submissionResult.marks}/{submissionResult.maxMarks}
                  </span>
                </div>
                {!submissionResult.passed && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Your output does not match the expected output. Please review your code and try again.
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
