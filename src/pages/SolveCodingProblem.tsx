import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Play, Send, Loader2 } from 'lucide-react';
import type { CodingProblem } from '@/types/types';
import Editor from '@monaco-editor/react';

export default function SolveCodingProblem() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [problem, setProblem] = useState<CodingProblem | null>(null);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('python');
  const [customInput, setCustomInput] = useState('');
  const [output, setOutput] = useState('');
  const [testResults, setTestResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchProblem();
    }
  }, [id]);

  const fetchProblem = async () => {
    const { data, error } = await supabase
      .from('coding_problems')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error || !data) {
      toast({
        title: 'Error',
        description: 'Problem not found',
        variant: 'destructive'
      });
      navigate('/dashboard');
      return;
    }

    setProblem(data);
    setCode(getDefaultCode(language));
    setLoading(false);
  };

  const getDefaultCode = (lang: string) => {
    const templates: Record<string, string> = {
      python: '# Write your code here\n\ndef solution():\n    pass\n\nif __name__ == "__main__":\n    solution()',
      javascript: '// Write your code here\n\nfunction solution() {\n    // Your code\n}\n\nsolution();',
      cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your code here\n    return 0;\n}',
      c: '#include <stdio.h>\n\nint main() {\n    // Write your code here\n    return 0;\n}',
      java: 'public class Main {\n    public static void main(String[] args) {\n        // Write your code here\n    }\n}'
    };
    return templates[lang] || '';
  };

  const handleLanguageChange = (newLang: string) => {
    setLanguage(newLang);
    setCode(getDefaultCode(newLang));
  };

  const handleRun = async () => {
    if (!code.trim()) {
      toast({
        title: 'Error',
        description: 'Please write some code first',
        variant: 'destructive'
      });
      return;
    }

    setRunning(true);
    setOutput('');
    setTestResults([]);

    try {
      const { data, error } = await supabase.functions.invoke('execute-code', {
        body: {
          code,
          language,
          input: customInput
        }
      });

      if (error) {
        const errorMsg = await error?.context?.text();
        throw new Error(errorMsg || 'Failed to execute code');
      }

      if (data.stderr) {
        setOutput(`Error:\n${data.stderr}`);
      } else if (data.compile_output) {
        setOutput(`Compilation Error:\n${data.compile_output}`);
      } else {
        setOutput(data.output || '(No output)');
      }

      toast({
        title: 'Success',
        description: `Code executed in ${data.time || '0'}s`
      });
    } catch (err) {
      toast({
        title: 'Execution Error',
        description: err instanceof Error ? err.message : 'Failed to run code',
        variant: 'destructive'
      });
      setOutput('Execution failed. Please check your code.');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!code.trim()) {
      toast({
        title: 'Error',
        description: 'Please write some code first',
        variant: 'destructive'
      });
      return;
    }

    if (!problem) return;

    setSubmitting(true);
    setTestResults([]);

    try {
      // Parse test cases
      const testCases = Array.isArray(problem.test_cases) 
        ? problem.test_cases 
        : JSON.parse(problem.test_cases as any);

      // Execute code against all test cases
      const { data, error } = await supabase.functions.invoke('execute-code', {
        body: {
          code,
          language,
          testCases
        }
      });

      if (error) {
        const errorMsg = await error?.context?.text();
        throw new Error(errorMsg || 'Failed to execute code');
      }

      setTestResults(data.results || []);

      // Save submission to database
      const { data: user } = await supabase.auth.getUser();
      if (user.user) {
        await supabase.from('coding_submissions').insert({
          problem_id: problem.id,
          student_id: user.user.id,
          code,
          language,
          status: data.passedCount === data.totalCount ? 'accepted' : 'wrong_answer',
          score: data.score,
          test_results: data.results
        });
      }

      toast({
        title: data.passedCount === data.totalCount ? 'All Tests Passed! 🎉' : 'Some Tests Failed',
        description: `Passed ${data.passedCount}/${data.totalCount} test cases. Score: ${data.score}%`,
        variant: data.passedCount === data.totalCount ? 'default' : 'destructive'
      });
    } catch (err) {
      toast({
        title: 'Submission Error',
        description: err instanceof Error ? err.message : 'Failed to submit code',
        variant: 'destructive'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'default';
      case 'medium': return 'secondary';
      case 'hard': return 'destructive';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!problem) {
    return null;
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <Button
        variant="outline"
        onClick={() => navigate('/dashboard')}
        className="mb-4"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Dashboard
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Panel - Problem Description */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{problem.title}</CardTitle>
                <Badge variant={getDifficultyColor(problem.difficulty)}>
                  {problem.difficulty}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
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

              {problem.constraints && (
                <div>
                  <h3 className="font-semibold mb-2">Constraints</h3>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {problem.constraints}
                  </p>
                </div>
              )}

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
            </CardContent>
          </Card>
        </div>

        {/* Right Panel - Code Editor */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Code Editor</CardTitle>
                <Select value={language} onValueChange={handleLanguageChange}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="python">Python</SelectItem>
                    <SelectItem value="javascript">JavaScript</SelectItem>
                    <SelectItem value="cpp">C++</SelectItem>
                    <SelectItem value="c">C</SelectItem>
                    <SelectItem value="java">Java</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border rounded overflow-hidden">
                <Editor
                  height="400px"
                  language={language === 'cpp' ? 'cpp' : language}
                  value={code}
                  onChange={(value) => setCode(value || '')}
                  theme="vs-dark"
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    lineNumbers: 'on',
                    scrollBeyondLastLine: false,
                    automaticLayout: true
                  }}
                />
              </div>

              <Tabs defaultValue="custom" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="custom">Custom Input</TabsTrigger>
                  <TabsTrigger value="results">Test Results</TabsTrigger>
                  <TabsTrigger value="playground">Practice Playground</TabsTrigger>
                </TabsList>

                <TabsContent value="custom" className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Custom Input (Optional)
                    </label>
                    <Textarea
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                      placeholder="Enter custom input for testing..."
                      className="font-mono text-sm"
                      rows={4}
                    />
                  </div>

                  {output && (
                    <div>
                      <label className="text-sm font-medium mb-2 block">Output</label>
                      <pre className="bg-muted p-3 rounded text-sm whitespace-pre-wrap">
                        {output}
                      </pre>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="results">
                  {testResults.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      Submit your code to see test results
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {testResults.map((result, index) => (
                        <Card key={index} className={result.passed ? 'border-green-500' : 'border-red-500'}>
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-sm">Test Case {index + 1}</CardTitle>
                              <Badge variant={result.passed ? 'default' : 'destructive'}>
                                {result.passed ? 'Passed ✓' : 'Failed ✗'}
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-2 text-sm">
                            <div>
                              <span className="font-medium">Input:</span>
                              <pre className="bg-muted p-2 rounded mt-1 text-xs">
                                {result.input}
                              </pre>
                            </div>
                            <div>
                              <span className="font-medium">Expected:</span>
                              <pre className="bg-muted p-2 rounded mt-1 text-xs">
                                {result.expected_output}
                              </pre>
                            </div>
                            <div>
                              <span className="font-medium">Your Output:</span>
                              <pre className="bg-muted p-2 rounded mt-1 text-xs">
                                {result.actual_output || '(No output)'}
                              </pre>
                            </div>
                            {result.stderr && (
                              <div>
                                <span className="font-medium text-red-500">Error:</span>
                                <pre className="bg-red-50 p-2 rounded mt-1 text-xs text-red-700">
                                  {result.stderr}
                                </pre>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="playground" className="space-y-4">
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">
                      Practice coding in an interactive playground environment. This is a separate coding environment where you can experiment and learn.
                    </p>
                    <div className="border rounded-lg overflow-hidden bg-background">
                      <iframe
                        src="https://medo.dev/projects/app-7x22nlwpk54x"
                        className="w-full h-[600px] border-0"
                        title="Coding Practice Playground"
                        allow="clipboard-read; clipboard-write"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      💡 Tip: Use this playground to practice and experiment before writing your final solution in the main editor.
                    </p>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="flex gap-2">
                <Button
                  onClick={handleRun}
                  disabled={running || submitting}
                  variant="outline"
                  className="flex-1"
                >
                  {running ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Running...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-2" />
                      Run Code
                    </>
                  )}
                </Button>

                <Button
                  onClick={handleSubmit}
                  disabled={running || submitting}
                  className="flex-1"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Submit
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
