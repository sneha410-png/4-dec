import { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from 'miaoda-auth-react';
import { Trophy, Target, BookOpen, Code, Award, Download, FileSpreadsheet, FileText, CheckCircle2, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { exportToExcel, generatePerformancePDFContent } from '@/lib/exportUtils';
import type { Submission, QuizAttempt } from '@/types/types';

interface PerformanceStats {
  totalAssignments: number;
  submittedAssignments: number;
  averageGrade: number;
  totalQuizzes: number;
  attemptedQuizzes: number;
  averageQuizScore: number;
  totalCodingProblems: number;
  solvedProblems: number;
}

export default function PerformanceView() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [stats, setStats] = useState<PerformanceStats>({
    totalAssignments: 0,
    submittedAssignments: 0,
    averageGrade: 0,
    totalQuizzes: 0,
    attemptedQuizzes: 0,
    averageQuizScore: 0,
    totalCodingProblems: 0,
    solvedProblems: 0
  });
  const [recentSubmissions, setRecentSubmissions] = useState<any[]>([]);
  const [recentQuizzes, setRecentQuizzes] = useState<any[]>([]);
  const [codingSubmissions, setCodingSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPerformanceData();
  }, [user]);

  const fetchPerformanceData = async () => {
    if (!user) return;

    const { data: assignments } = await supabase
      .from('assignments')
      .select('*');

    const { data: submissions } = await supabase
      .from('submissions')
      .select('*, assignment:assignment_id(title)')
      .eq('student_id', user.id)
      .order('submitted_at', { ascending: false });

    const { data: quizzes } = await supabase
      .from('quizzes')
      .select('*');

    const { data: quizAttempts } = await supabase
      .from('quiz_attempts')
      .select('*, quiz:quiz_id(title)')
      .eq('student_id', user.id)
      .order('attempted_at', { ascending: false });

    const { data: codingProblems } = await supabase
      .from('coding_problems')
      .select('*');

    const { data: codingSubmissions } = await supabase
      .from('code_submissions')
      .select(`
        *,
        problem:problem_id(title, difficulty),
        assignment:assignment_id(id, rubric, max_marks)
      `)
      .eq('user_id', user.id)
      .order('submitted_at', { ascending: false })
      .limit(10);

    const submissionsArray = Array.isArray(submissions) ? submissions : [];
    const quizAttemptsArray = Array.isArray(quizAttempts) ? quizAttempts : [];
    const codingSubmissionsArray = Array.isArray(codingSubmissions) ? codingSubmissions : [];

    const gradedSubmissions = submissionsArray.filter(s => s.marks !== null);
    const avgGrade = gradedSubmissions.length > 0
      ? gradedSubmissions.reduce((sum, s) => sum + (s.marks || 0), 0) / gradedSubmissions.length
      : 0;

    const avgQuizScore = quizAttemptsArray.length > 0
      ? quizAttemptsArray.reduce((sum, a) => sum + ((a.score / a.total_questions) * 100), 0) / quizAttemptsArray.length
      : 0;

    setStats({
      totalAssignments: Array.isArray(assignments) ? assignments.length : 0,
      submittedAssignments: submissionsArray.length,
      averageGrade: avgGrade,
      totalQuizzes: Array.isArray(quizzes) ? quizzes.length : 0,
      attemptedQuizzes: quizAttemptsArray.length,
      averageQuizScore: avgQuizScore,
      totalCodingProblems: Array.isArray(codingProblems) ? codingProblems.length : 0,
      solvedProblems: codingSubmissionsArray.length
    });

    setRecentSubmissions(submissionsArray.slice(0, 5));
    setRecentQuizzes(quizAttemptsArray.slice(0, 5));
    setCodingSubmissions(codingSubmissionsArray);
    setLoading(false);
  };

  const handleExportExcel = () => {
    try {
      const exportData = [
        {
          Category: 'Assignments',
          Completed: stats.submittedAssignments,
          Total: stats.totalAssignments,
          Average: `${stats.averageGrade.toFixed(2)}%`
        },
        {
          Category: 'Quizzes',
          Completed: stats.attemptedQuizzes,
          Total: stats.totalQuizzes,
          Average: `${stats.averageQuizScore.toFixed(2)}%`
        },
        {
          Category: 'Coding Problems',
          Completed: stats.solvedProblems,
          Total: stats.totalCodingProblems,
          Average: 'N/A'
        }
      ];

      exportToExcel(
        exportData,
        `performance_report_${new Date().toISOString().split('T')[0]}`,
        ['Category', 'Completed', 'Total', 'Average']
      );

      toast({
        title: 'Success',
        description: 'Performance data exported to Excel successfully'
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to export data',
        variant: 'destructive'
      });
    }
  };

  const handleExportPDF = () => {
    try {
      const pdfContent = generatePerformancePDFContent({
        studentName: user?.email || 'Student',
        stats,
        submissions: recentSubmissions,
        quizzes: recentQuizzes,
        codingSubmissions
      });

      // Create a temporary div for PDF content
      const tempDiv = document.createElement('div');
      tempDiv.id = 'pdf-content';
      tempDiv.innerHTML = pdfContent;
      tempDiv.style.position = 'absolute';
      tempDiv.style.left = '-9999px';
      document.body.appendChild(tempDiv);

      // Open print dialog
      const printWindow = window.open('', '', 'height=600,width=800');
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Performance Report</title>
              <style>
                @media print {
                  body { margin: 0; padding: 20px; }
                }
              </style>
            </head>
            <body>
              ${pdfContent}
            </body>
          </html>
        `);
        printWindow.document.close();
        setTimeout(() => {
          printWindow.focus();
          printWindow.print();
          printWindow.close();
          document.body.removeChild(tempDiv);
        }, 250);

        toast({
          title: 'Success',
          description: 'Opening print dialog for PDF export'
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate PDF',
        variant: 'destructive'
      });
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading performance data...</div>;
  }

  const completionRate = stats.totalAssignments > 0
    ? (stats.submittedAssignments / stats.totalAssignments) * 100
    : 0;

  const quizCompletionRate = stats.totalQuizzes > 0
    ? (stats.attemptedQuizzes / stats.totalQuizzes) * 100
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">My Performance</h2>
        <div className="flex gap-2">
          <Button onClick={handleExportExcel} variant="outline" size="sm">
            <FileSpreadsheet className="w-4 h-4 mr-2" />
            Export Excel
          </Button>
          <Button onClick={handleExportPDF} variant="outline" size="sm">
            <FileText className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      <div className="grid xl:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Assignment Completion</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completionRate.toFixed(0)}%</div>
            <p className="text-xs text-muted-foreground">
              {stats.submittedAssignments} of {stats.totalAssignments} submitted
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Grade</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.averageGrade.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              Based on {recentSubmissions.filter(s => s.marks !== null).length} graded assignments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quiz Performance</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.averageQuizScore.toFixed(0)}%</div>
            <p className="text-xs text-muted-foreground">
              {stats.attemptedQuizzes} of {stats.totalQuizzes} attempted
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Coding Problems</CardTitle>
            <Code className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.solvedProblems}</div>
            <p className="text-xs text-muted-foreground">
              of {stats.totalCodingProblems} problems attempted
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid xl:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Assignment Grades</CardTitle>
            <CardDescription>Your latest assignment submissions</CardDescription>
          </CardHeader>
          <CardContent>
            {recentSubmissions.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No submissions yet</p>
            ) : (
              <div className="space-y-3">
                {recentSubmissions.map((submission) => (
                  <div key={submission.id} className="flex items-center justify-between p-3 rounded-lg bg-muted">
                    <div className="flex-1">
                      <div className="font-medium text-sm">{submission.assignment?.title || 'Assignment'}</div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(submission.submitted_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="text-right">
                      {submission.marks !== null ? (
                        <div className="flex items-center gap-2">
                          <Award className="w-4 h-4 text-yellow" />
                          <span className="font-bold text-lg">
                            {submission.marks}/{submission.max_marks}
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">Pending</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Quiz Scores</CardTitle>
            <CardDescription>Your latest quiz attempts</CardDescription>
          </CardHeader>
          <CardContent>
            {recentQuizzes.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No quiz attempts yet</p>
            ) : (
              <div className="space-y-3">
                {recentQuizzes.map((attempt) => {
                  const percentage = (attempt.score / attempt.total_questions) * 100;
                  return (
                    <div key={attempt.id} className="flex items-center justify-between p-3 rounded-lg bg-muted">
                      <div className="flex-1">
                        <div className="font-medium text-sm">{attempt.quiz?.title || 'Quiz'}</div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(attempt.attempted_at).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-lg">{percentage.toFixed(0)}%</div>
                        <div className="text-xs text-muted-foreground">
                          {attempt.score}/{attempt.total_questions}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Coding Submissions with Rubric Results */}
      {codingSubmissions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Coding Problem Submissions</CardTitle>
            <CardDescription>Your recent coding submissions with step-by-step marks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {codingSubmissions.map((submission: any) => {
                const hasRubric = submission.rubric_results && submission.rubric_results.length > 0;
                const isPractice = submission.is_practice;
                
                return (
                  <div key={submission.id} className="border rounded-lg p-4 space-y-3">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold">{submission.problem?.title || 'Coding Problem'}</h4>
                          <Badge variant={submission.problem?.difficulty === 'Easy' ? 'default' : submission.problem?.difficulty === 'Medium' ? 'secondary' : 'destructive'}>
                            {submission.problem?.difficulty || 'Unknown'}
                          </Badge>
                          {isPractice && <Badge variant="outline">Practice</Badge>}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          Submitted: {new Date(submission.submitted_at).toLocaleString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant={submission.status === 'Accepted' ? 'default' : 'secondary'}>
                          {submission.status}
                        </Badge>
                        <div className="text-xs text-muted-foreground mt-1">
                          {submission.passed_tests}/{submission.total_tests} tests passed
                        </div>
                      </div>
                    </div>

                    {/* Rubric Results */}
                    {hasRubric && (
                      <div className="border-t pt-3">
                        <div className="flex items-center justify-between mb-3">
                          <h5 className="font-medium text-sm flex items-center gap-2">
                            <Code className="w-4 h-4" />
                            Step-by-Step Marks
                          </h5>
                          <div className="text-lg font-bold text-primary">
                            {submission.total_marks}/{submission.assignment?.max_marks || 100}
                          </div>
                        </div>
                        <div className="space-y-2">
                          {submission.rubric_results.map((result: any, idx: number) => (
                            <div
                              key={idx}
                              className={`flex items-center justify-between p-2 rounded-md border ${
                                result.met
                                  ? 'bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800'
                                  : 'bg-muted border-border'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                {result.met ? (
                                  <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
                                ) : (
                                  <XCircle className="w-4 h-4 text-muted-foreground" />
                                )}
                                <span className={`text-sm ${result.met ? 'font-medium' : 'text-muted-foreground'}`}>
                                  {result.criterion}
                                </span>
                              </div>
                              <Badge variant={result.met ? 'default' : 'secondary'} className="text-xs">
                                {result.marks}/{result.max_marks}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* No Rubric Message */}
                    {!hasRubric && !isPractice && (
                      <div className="text-sm text-muted-foreground text-center py-2 border-t">
                        No rubric evaluation available for this submission
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}