import { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from 'miaoda-auth-react';
import { useToast } from '@/hooks/use-toast';
import { Code, CheckCircle2, XCircle, Edit } from 'lucide-react';
import type { CodingSubmission, CodingProblem, Profile } from '@/types/types';

interface SubmissionWithDetails extends CodingSubmission {
  problem?: CodingProblem;
  student?: Profile;
}

export default function GradeSubmissions() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [submissions, setSubmissions] = useState<SubmissionWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [grading, setGrading] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<SubmissionWithDetails | null>(null);

  useEffect(() => {
    fetchSubmissions();
  }, [user]);

  const fetchSubmissions = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('coding_submissions')
      .select(`
        *,
        problem:problem_id(id, title, difficulty, created_by, solution, solution_language, test_cases),
        student:student_id(id, username, full_name)
      `)
      .order('submitted_at', { ascending: false });

    const teacherSubmissions = (data || []).filter(
      (sub: any) => sub.problem?.created_by === user.id
    );

    setSubmissions(teacherSubmissions);
    setLoading(false);
  };

  const handleGrade = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedSubmission) return;

    setGrading(true);
    const formData = new FormData(e.currentTarget);
    const marks = parseInt(formData.get('marks') as string);
    const feedback = formData.get('feedback') as string;

    const { error } = await supabase
      .from('coding_submissions')
      .update({
        marks,
        feedback,
        graded_at: new Date().toISOString()
      })
      .eq('id', selectedSubmission.id);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Success',
        description: 'Submission graded successfully'
      });
      setSelectedSubmission(null);
      fetchSubmissions();
    }

    setGrading(false);
  };

  if (loading) {
    return <div className="text-center py-8">Loading submissions...</div>;
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Coding Submissions</h2>

      {submissions.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            <Code className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No submissions yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {submissions.map((submission) => (
            <Card key={submission.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      <Code className="w-5 h-5" />
                      {submission.problem?.title}
                    </CardTitle>
                    <CardDescription className="mt-2 space-y-1">
                      <div>Student: {submission.student?.full_name || submission.student?.username}</div>
                      <div>Language: {submission.language.toUpperCase()}</div>
                      <div>Submitted: {new Date(submission.submitted_at).toLocaleString()}</div>
                    </CardDescription>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge variant={submission.status === 'passed' ? 'default' : 'destructive'}>
                      {submission.status}
                    </Badge>
                    {submission.marks !== null && (
                      <Badge variant="secondary">
                        Score: {submission.marks}/{submission.max_marks}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {submission.problem?.solution && (
                  <div className="border-b pb-4">
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <Code className="w-4 h-4" />
                      Reference Solution ({submission.problem.solution_language?.toUpperCase()}):
                    </h4>
                    <pre className="bg-primary/5 border border-primary/20 p-4 rounded text-sm overflow-x-auto">
                      <code>{submission.problem.solution}</code>
                    </pre>
                    <p className="text-xs text-muted-foreground mt-2">
                      💡 Use this reference solution to compare with student submissions and provide accurate feedback
                    </p>
                  </div>
                )}

                <div>
                  <h4 className="font-semibold mb-2">Student's Submitted Code ({submission.language.toUpperCase()}):</h4>
                  <pre className="bg-muted p-4 rounded text-sm overflow-x-auto">
                    <code>{submission.code}</code>
                  </pre>
                </div>

                {submission.test_results && submission.test_results.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Step-by-Step Test Results:</h4>
                    <div className="space-y-2">
                      {submission.test_results.map((result: any, index: number) => (
                        <div
                          key={index}
                          className={`p-3 rounded border text-sm ${
                            result.passed
                              ? 'border-green-500 bg-green-50 dark:bg-green-950'
                              : 'border-destructive bg-red-50 dark:bg-red-950'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              {result.passed ? (
                                <CheckCircle2 className="w-4 h-4 text-green-500" />
                              ) : (
                                <XCircle className="w-4 h-4 text-destructive" />
                              )}
                              <span className="font-medium">
                                Test Case {index + 1}: {result.passed ? 'Passed ✓' : 'Failed ✗'}
                              </span>
                            </div>
                            {result.marks !== undefined && (
                              <Badge variant={result.passed ? 'default' : 'destructive'} className="text-xs">
                                {result.marks}/{result.maxMarks} marks
                              </Badge>
                            )}
                          </div>
                          <div className="ml-6 space-y-1 text-xs">
                            <div>
                              <span className="text-muted-foreground">Input:</span>{' '}
                              <code className="bg-muted px-1 py-0.5 rounded">{result.input}</code>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Expected:</span>{' '}
                              <code className="bg-muted px-1 py-0.5 rounded">{result.expected}</code>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Got:</span>{' '}
                              <code className={`px-1 py-0.5 rounded ${
                                result.passed ? 'bg-green-100 dark:bg-green-900' : 'bg-red-100 dark:bg-red-900'
                              }`}>
                                {result.actual || result.error}
                              </code>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {submission.feedback && (
                  <div>
                    <h4 className="font-semibold mb-2">Teacher Feedback:</h4>
                    <p className="text-sm text-muted-foreground bg-muted p-3 rounded">
                      {submission.feedback}
                    </p>
                  </div>
                )}

                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      onClick={() => setSelectedSubmission(submission)}
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      {submission.marks !== null ? 'Update Grade' : 'Grade Submission'}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Grade Submission</DialogTitle>
                      <DialogDescription>
                        Provide marks and feedback for this submission
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleGrade} className="space-y-4">
                      <div>
                        <Label htmlFor="marks">Marks (out of {submission.max_marks}) *</Label>
                        <Input
                          id="marks"
                          name="marks"
                          type="number"
                          min="0"
                          max={submission.max_marks}
                          defaultValue={submission.marks || 0}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="feedback">Feedback</Label>
                        <Textarea
                          id="feedback"
                          name="feedback"
                          placeholder="Provide feedback to the student..."
                          rows={4}
                          defaultValue={submission.feedback || ''}
                        />
                      </div>
                      <Button type="submit" disabled={grading} className="w-full">
                        {grading ? 'Saving...' : 'Save Grade'}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
