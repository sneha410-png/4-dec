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
  const [checking, setChecking] = useState(false);
  const [lineStatus, setLineStatus] = useState<{ line: string; correct: boolean; lineNumber: number }[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<{
    passed: boolean;
    marks: number;
    maxMarks: number;
    matchedLines?: number;
    totalLines?: number;
    similarity?: number;
  } | null>(null);

  // Normalize code for comparison (remove extra whitespace, comments, etc.)
  const normalizeCode = (code: string): string[] => {
    return code
      .split('\n')
      .map(line => line.trim())
      .filter(line => {
        // Remove empty lines
        if (line === '') return false;
        // Remove single-line comments
        if (line.startsWith('//')) return false;
        // Remove preprocessor directives (optional - can be included)
        // if (line.startsWith('#')) return false;
        return true;
      })
      .map(line => {
        // Remove inline comments
        const commentIndex = line.indexOf('//');
        if (commentIndex !== -1) {
          line = line.substring(0, commentIndex).trim();
        }
        return line;
      })
      .filter(line => line !== '');
  };

  // Calculate line-by-line similarity
  const calculateCodeSimilarity = (studentCode: string, teacherCode: string): {
    matchedLines: number;
    totalLines: number;
    similarity: number;
    marks: number;
  } => {
    const studentLines = normalizeCode(studentCode);
    const teacherLines = normalizeCode(teacherCode);

    if (teacherLines.length === 0) {
      return { matchedLines: 0, totalLines: 0, similarity: 0, marks: 0 };
    }

    let matchedLines = 0;

    // Check each student line against teacher lines
    studentLines.forEach(studentLine => {
      // Check if this line exists in teacher's code
      if (teacherLines.some(teacherLine => teacherLine === studentLine)) {
        matchedLines++;
      }
    });

    // Calculate similarity as percentage of teacher's lines that are matched
    const similarity = Math.round((matchedLines / teacherLines.length) * 100);
    
    // Award marks based on similarity
    // If student has at least 70% matching lines, they get proportional marks
    // Below 70%, they get reduced marks
    let marks = similarity;
    if (similarity < 70) {
      marks = Math.round(similarity * 0.7); // Penalty for low similarity
    }

    return {
      matchedLines,
      totalLines: teacherLines.length,
      similarity,
      marks: Math.min(marks, 100)
    };
  };

  const getDefaultCode = () => {
    if (language === 'c') {
      return '// Write your C code here\n#include <stdio.h>\n\nint main() {\n    // Your code here\n    return 0;\n}\n';
    } else {
      return '// Write your C++ code here\n#include <iostream>\nusing namespace std;\n\nint main() {\n    // Your code here\n    return 0;\n}\n';
    }
  };

  // Check code and show line-by-line comparison
  const handleCheckCode = () => {
    if (!code.trim()) {
      toast({
        title: 'Error',
        description: 'Please write some code first',
        variant: 'destructive'
      });
      return;
    }

    if (!problem.solution) {
      toast({
        title: 'Practice Mode',
        description: 'Teacher has not provided a reference solution yet. You can still write and submit code for practice!',
        variant: 'default'
      });
      return;
    }

    setChecking(true);

    // Get normalized lines
    const studentLines = code.split('\n');
    const teacherNormalizedLines = normalizeCode(problem.solution);
    
    // Check each student line
    const lineStatusArray = studentLines.map((line, index) => {
      const normalizedLine = line.trim();
      
      // Skip empty lines and comments for checking
      if (normalizedLine === '' || normalizedLine.startsWith('//')) {
        return { line, correct: true, lineNumber: index + 1 }; // Don't mark comments/empty as wrong
      }
      
      // Remove inline comments for comparison
      let lineToCheck = normalizedLine;
      const commentIndex = lineToCheck.indexOf('//');
      if (commentIndex !== -1) {
        lineToCheck = lineToCheck.substring(0, commentIndex).trim();
      }
      
      // Check if this line exists in teacher's solution
      const isCorrect = teacherNormalizedLines.some(teacherLine => teacherLine === lineToCheck);
      
      return { line, correct: isCorrect, lineNumber: index + 1 };
    });

    setLineStatus(lineStatusArray);
    setShowComparison(true);
    setChecking(false);

    // Calculate statistics
    const totalNonEmptyLines = lineStatusArray.filter(l => l.line.trim() !== '' && !l.line.trim().startsWith('//')).length;
    const correctLines = lineStatusArray.filter(l => l.correct && l.line.trim() !== '' && !l.line.trim().startsWith('//')).length;
    const percentage = totalNonEmptyLines > 0 ? Math.round((correctLines / totalNonEmptyLines) * 100) : 0;

    toast({
      title: 'Code Checked',
      description: `${correctLines}/${totalNonEmptyLines} lines match the reference solution (${percentage}%)`,
      variant: percentage >= 70 ? 'default' : 'destructive'
    });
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

    setSubmitting(true);

    // Check if teacher provided a solution for grading
    const hasSolution = problem.solution && problem.solution_language;
    
    let similarityResult = null;
    let outputMatches = null;
    let marks = 0;
    let status = 'practice';

    if (hasSolution) {
      // Check if output is required
      if (problem.expected_output && !output.trim()) {
        toast({
          title: 'Error',
          description: 'Please provide the output of your code',
          variant: 'destructive'
        });
        setSubmitting(false);
        return;
      }

      // Enforce language matching
      if (language !== problem.solution_language) {
        toast({
          title: 'Language Mismatch',
          description: `This problem requires ${problem.solution_language.toUpperCase()} language. Please switch to ${problem.solution_language.toUpperCase()}.`,
          variant: 'destructive'
        });
        setSubmitting(false);
        return;
      }

      // Calculate code similarity
      similarityResult = calculateCodeSimilarity(code, problem.solution);
    
      // Check output if expected output is provided
      outputMatches = true;
      if (problem.expected_output) {
        const expectedOutput = problem.expected_output.trim();
        const actualOutput = output.trim();
        outputMatches = expectedOutput === actualOutput;
      }

      // Determine final marks and status
      if (similarityResult.similarity === 0) {
        // Code is completely wrong - 0 marks
        marks = 0;
        status = 'wrong_answer';
      } else if (problem.expected_output) {
        // Both code similarity and output matter
        if (outputMatches && similarityResult.similarity >= 70) {
          // Perfect: good code + correct output
          marks = similarityResult.marks;
          status = 'accepted';
        } else if (outputMatches) {
          // Output correct but code similarity low
          marks = Math.round(similarityResult.marks * 0.5 + 30);
          status = 'accepted';
        } else if (similarityResult.similarity >= 70) {
          // Code good but output wrong
          marks = Math.round(similarityResult.marks * 0.7);
          status = 'wrong_answer';
        } else {
          // Both code and output have issues
          marks = similarityResult.marks;
          status = 'wrong_answer';
        }
      } else {
        // Only code similarity matters (no expected output)
        marks = similarityResult.marks;
        status = similarityResult.similarity >= 70 ? 'accepted' : 'wrong_answer';
      }
    } else {
      // No teacher solution - practice mode
      marks = 0;
      status = 'practice';
    }

    const submissionData = {
      problem_id: problem.id,
      student_id: user.id,
      code,
      language,
      actual_output: output.trim() || null,
      auto_marks: marks,
      status,
      similarity_percentage: similarityResult?.similarity || null,
      matched_lines: similarityResult?.matchedLines || null,
      total_reference_lines: similarityResult?.totalLines || null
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
      if (hasSolution && similarityResult) {
        // Graded submission
        setSubmissionResult({
          passed: status === 'accepted',
          marks,
          maxMarks: 100,
          matchedLines: similarityResult.matchedLines,
          totalLines: similarityResult.totalLines,
          similarity: similarityResult.similarity
        });
        
        let message = '';
        if (similarityResult.similarity === 0) {
          message = 'Your code does not match the reference solution at all. Please review and try again.';
        } else if (problem.expected_output) {
          if (outputMatches && similarityResult.similarity >= 70) {
            message = `Perfect! Your code matches ${similarityResult.similarity}% and output is correct.`;
          } else if (outputMatches) {
            message = `Output is correct but code similarity is ${similarityResult.similarity}%. Try to match the reference code better.`;
          } else if (similarityResult.similarity >= 70) {
            message = `Code matches ${similarityResult.similarity}% but output is incorrect. Check your logic.`;
          } else {
            message = `Code similarity: ${similarityResult.similarity}%, Output: incorrect. Both need improvement.`;
          }
        } else {
          message = similarityResult.similarity >= 70
            ? `Excellent! Your code matches ${similarityResult.similarity}% with the reference solution.`
            : `Your code matches ${similarityResult.similarity}% with the reference solution. Try to improve it!`;
        }

        toast({
          title: status === 'accepted' ? 'Success!' : 'Submitted',
          description: message,
          variant: status === 'accepted' ? 'default' : 'destructive'
        });
      } else {
        // Practice mode - no grading
        toast({
          title: 'Practice Submission Saved!',
          description: 'Your code has been saved. This is practice mode - no marks awarded yet. Teacher will add a solution for grading later.',
          variant: 'default'
        });
      }
      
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
          <CardDescription>
            {problem.solution_language 
              ? `This problem requires ${problem.solution_language.toUpperCase()} language`
              : `Write your solution in ${language === 'c' ? 'C' : 'C++'}`
            }
          </CardDescription>
          {!problem.solution && (
            <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
              <p className="text-sm text-blue-700 dark:text-blue-300">
                <strong>📝 Practice Mode:</strong> Teacher hasn't provided a reference solution yet. 
                You can still write and submit code for practice. Grading will be available once teacher adds a solution.
              </p>
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="language">Programming Language</Label>
            <Select 
              value={language} 
              onValueChange={(val) => setLanguage(val as 'c' | 'cpp')}
              disabled={!!problem.solution_language}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="c">C</SelectItem>
                <SelectItem value="cpp">C++</SelectItem>
              </SelectContent>
            </Select>
            {problem.solution_language && (
              <p className="text-xs text-muted-foreground mt-1">
                Language is locked to {problem.solution_language.toUpperCase()} as specified by the teacher
              </p>
            )}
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

          {/* Check Code Button */}
          <div className="flex gap-2">
            <Button 
              onClick={handleCheckCode} 
              disabled={checking || !code.trim()} 
              variant="outline"
              className="flex-1"
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              {checking ? 'Checking...' : 'Check Code'}
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={submitting} 
              className="flex-1"
            >
              <Send className="w-4 h-4 mr-2" />
              {submitting ? 'Submitting...' : 'Submit Solution'}
            </Button>
          </div>

          {/* Line-by-Line Comparison */}
          {showComparison && lineStatus.length > 0 && (
            <Card className="border-blue-500">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-blue-500" />
                  Code Analysis
                </CardTitle>
                <CardDescription>
                  Lines marked in red do not match the reference solution
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-muted p-4 rounded-lg">
                  <div className="font-mono text-sm space-y-1">
                    {lineStatus.map((lineInfo, index) => (
                      <div 
                        key={index}
                        className={`flex gap-2 p-1 rounded ${
                          !lineInfo.correct && lineInfo.line.trim() !== '' && !lineInfo.line.trim().startsWith('//')
                            ? 'bg-red-100 dark:bg-red-950 border-l-4 border-red-500' 
                            : ''
                        }`}
                      >
                        <span className="text-muted-foreground w-8 text-right select-none">
                          {lineInfo.lineNumber}
                        </span>
                        <span className={`flex-1 ${
                          !lineInfo.correct && lineInfo.line.trim() !== '' && !lineInfo.line.trim().startsWith('//')
                            ? 'text-red-700 dark:text-red-300 font-semibold' 
                            : ''
                        }`}>
                          {lineInfo.line || ' '}
                        </span>
                        {!lineInfo.correct && lineInfo.line.trim() !== '' && !lineInfo.line.trim().startsWith('//') && (
                          <span className="text-red-500 text-xs">✗</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    <strong>Tip:</strong> Red lines indicate code that doesn't match the teacher's reference solution. 
                    Review these lines and try to match the expected approach.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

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
                      Needs Improvement
                    </>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                  <span className="font-semibold">
                    Marks: {submissionResult.marks}/{submissionResult.maxMarks}
                  </span>
                </div>
                
                {submissionResult.similarity !== undefined && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Code Similarity:</span>
                      <span className="font-semibold">{submissionResult.similarity}%</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Matched Lines:</span>
                      <span className="font-semibold">
                        {submissionResult.matchedLines}/{submissionResult.totalLines}
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all ${
                          submissionResult.similarity >= 70 ? 'bg-green-500' : 'bg-destructive'
                        }`}
                        style={{ width: `${submissionResult.similarity}%` }}
                      />
                    </div>
                  </div>
                )}
                
                {!submissionResult.passed && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Your code matches {submissionResult.similarity}% with the reference solution. 
                    Try to match more lines from the teacher's solution to get better marks.
                  </p>
                )}
                
                {submissionResult.passed && (
                  <p className="text-sm text-green-600 mt-2">
                    Great job! Your code closely matches the reference solution.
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
