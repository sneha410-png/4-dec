import { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Download, FileSpreadsheet, FileText, Code, Eye } from 'lucide-react';
import type { CodingProblem, CodingSubmission, Profile } from '@/types/types';

interface SubmissionWithDetails extends CodingSubmission {
  profile?: Profile;
  problem?: CodingProblem;
}

export default function CodingSubmissionsView() {
  const [submissions, setSubmissions] = useState<SubmissionWithDetails[]>([]);
  const [problems, setProblems] = useState<CodingProblem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState<SubmissionWithDetails | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchData();

    // Subscribe to real-time changes
    const submissionsChannel = supabase
      .channel('coding_submissions_view_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'coding_submissions'
        },
        () => {
          fetchData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(submissionsChannel);
    };
  }, []);

  const fetchData = async () => {
    // Fetch all problems
    const { data: problemsData } = await supabase
      .from('coding_problems')
      .select('*')
      .order('created_at', { ascending: false });

    setProblems(Array.isArray(problemsData) ? problemsData : []);

    // Fetch all submissions with student profiles
    const { data: submissionsData } = await supabase
      .from('coding_submissions')
      .select(`
        *,
        profile:profiles(*)
      `)
      .order('submitted_at', { ascending: false });

    // Combine submissions with problem details
    const submissionsWithDetails = (submissionsData || []).map((sub) => {
      const problem = problemsData?.find((p) => p.id === sub.problem_id);
      return {
        ...sub,
        problem
      };
    });

    setSubmissions(submissionsWithDetails);
    setLoading(false);
  };

  const exportToCSV = () => {
    if (submissions.length === 0) {
      toast({
        title: 'No Data',
        description: 'No submissions to export',
        variant: 'destructive'
      });
      return;
    }

    // Create CSV content
    const headers = ['Student Name', 'Problem Title', 'Language', 'Status', 'Score', 'Similarity %', 'Matched Lines', 'Total Lines', 'Submitted At'];
    const rows = submissions.map((sub) => [
      sub.profile?.full_name || sub.profile?.username || 'Unknown',
      sub.problem?.title || 'Unknown Problem',
      sub.language || 'N/A',
      sub.status || 'pending',
      sub.auto_marks || 0,
      sub.similarity_percentage || 0,
      sub.matched_lines || 0,
      sub.total_reference_lines || 0,
      new Date(sub.submitted_at).toLocaleString()
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(','))
    ].join('\n');

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `coding_submissions_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: 'Success',
      description: 'Submissions exported to CSV'
    });
  };

  const exportToPDF = () => {
    if (submissions.length === 0) {
      toast({
        title: 'No Data',
        description: 'No submissions to export',
        variant: 'destructive'
      });
      return;
    }

    // Create HTML content for PDF
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Coding Submissions Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #333; text-align: center; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 12px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #4f46e5; color: white; }
          tr:nth-child(even) { background-color: #f9f9f9; }
          .header { text-align: center; margin-bottom: 30px; }
          .date { color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Coding Submissions Report</h1>
          <p class="date">Generated on: ${new Date().toLocaleString()}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Problem Title</th>
              <th>Language</th>
              <th>Status</th>
              <th>Score</th>
              <th>Similarity</th>
              <th>Matched Lines</th>
              <th>Submitted At</th>
            </tr>
          </thead>
          <tbody>
            ${submissions
              .map(
                (sub) => `
              <tr>
                <td>${sub.profile?.full_name || sub.profile?.username || 'Unknown'}</td>
                <td>${sub.problem?.title || 'Unknown Problem'}</td>
                <td>${sub.language || 'N/A'}</td>
                <td>${sub.status || 'pending'}</td>
                <td>${sub.auto_marks || 0}/100</td>
                <td>${sub.similarity_percentage || 0}%</td>
                <td>${sub.matched_lines || 0}/${sub.total_reference_lines || 0}</td>
                <td>${new Date(sub.submitted_at).toLocaleString()}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </body>
      </html>
    `;

    // Open in new window for printing
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 250);
    }

    toast({
      title: 'Success',
      description: 'PDF print dialog opened'
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'accepted':
        return <Badge variant="default">Accepted</Badge>;
      case 'wrong_answer':
        return <Badge variant="destructive">Wrong Answer</Badge>;
      case 'runtime_error':
        return <Badge variant="destructive">Runtime Error</Badge>;
      case 'time_limit_exceeded':
        return <Badge variant="secondary">Time Limit</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading submissions...</div>;
  }

  // Group submissions by problem
  const submissionsByProblem = problems.map((problem) => {
    const problemSubmissions = submissions.filter((sub) => sub.problem_id === problem.id);
    return {
      problem,
      submissions: problemSubmissions,
      totalSubmissions: problemSubmissions.length,
      acceptedCount: problemSubmissions.filter((s) => s.status === 'accepted').length,
      averageScore: problemSubmissions.length > 0
        ? Math.round(
            problemSubmissions.reduce((sum, s) => sum + (s.auto_marks || 0), 0) / problemSubmissions.length
          )
        : 0
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Student Submissions</h2>
          <p className="text-sm text-muted-foreground mt-1">
            View and export all student coding submissions
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={exportToCSV} variant="outline">
            <FileSpreadsheet className="w-4 h-4 mr-2" />
            Export Excel
          </Button>
          <Button onClick={exportToPDF} variant="outline">
            <FileText className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid xl:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Problems</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{problems.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Submissions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{submissions.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Accepted Solutions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {submissions.filter((s) => s.status === 'accepted').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Average Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {submissions.length > 0
                ? Math.round(
                    submissions.reduce((sum, s) => sum + (s.auto_marks || 0), 0) / submissions.length
                  )
                : 0}
              /100
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Submissions by Problem */}
      <div className="space-y-4">
        {submissionsByProblem.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              <Code className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No problems created yet</p>
            </CardContent>
          </Card>
        ) : (
          submissionsByProblem.map(({ problem, submissions: problemSubs, totalSubmissions, acceptedCount, averageScore }) => (
            <Card key={problem.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      <Code className="w-5 h-5" />
                      {problem.title}
                    </CardTitle>
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                      <span>Difficulty: <Badge variant="secondary">{problem.difficulty}</Badge></span>
                      <span>Language: {problem.language || 'N/A'}</span>
                      <span>Unit: {problem.unit || 'N/A'}</span>
                    </div>
                  </div>
                  <div className="flex gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold">{totalSubmissions}</div>
                      <div className="text-xs text-muted-foreground">Submissions</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-green-600">{acceptedCount}</div>
                      <div className="text-xs text-muted-foreground">Accepted</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{averageScore}</div>
                      <div className="text-xs text-muted-foreground">Avg Score</div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {problemSubs.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No submissions yet
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Language</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Score</TableHead>
                        <TableHead>Code Similarity</TableHead>
                        <TableHead>Output</TableHead>
                        <TableHead>Submitted</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {problemSubs.map((sub) => {
                        const outputMatches = sub.problem?.expected_output 
                          ? sub.actual_output?.trim() === sub.problem.expected_output?.trim()
                          : null;
                        
                        return (
                          <TableRow key={sub.id}>
                            <TableCell className="font-medium">
                              {sub.profile?.full_name || sub.profile?.username || 'Unknown'}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{sub.language || 'N/A'}</Badge>
                            </TableCell>
                            <TableCell>{getStatusBadge(sub.status || 'pending')}</TableCell>
                            <TableCell>
                              <span className="font-bold">{sub.auto_marks || 0}/100</span>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium">
                                  {sub.similarity_percentage || 0}%
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  ({sub.matched_lines || 0}/{sub.total_reference_lines || 0})
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              {outputMatches === null ? (
                                <span className="text-xs text-muted-foreground">N/A</span>
                              ) : outputMatches ? (
                                <Badge variant="default" className="bg-green-500">✓ Match</Badge>
                              ) : (
                                <Badge variant="destructive">✗ Wrong</Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(sub.submitted_at).toLocaleString()}
                            </TableCell>
                          <TableCell>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setSelectedSubmission(sub)}
                                >
                                  <Eye className="w-4 h-4 mr-1" />
                                  View
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle>
                                    Submission by {sub.profile?.full_name || sub.profile?.username}
                                  </DialogTitle>
                                </DialogHeader>
                                {selectedSubmission && (
                                  <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <p className="text-sm font-medium">Problem</p>
                                        <p className="text-sm text-muted-foreground">
                                          {selectedSubmission.problem?.title}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium">Language</p>
                                        <p className="text-sm text-muted-foreground">
                                          {selectedSubmission.language}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium">Status</p>
                                        {getStatusBadge(selectedSubmission.status || 'pending')}
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium">Score</p>
                                        <p className="text-sm font-bold">
                                          {selectedSubmission.auto_marks || 0}/100
                                        </p>
                                      </div>
                                    </div>
                                    
                                    {/* Similarity Information */}
                                    <div className="bg-muted p-4 rounded-lg space-y-2">
                                      <h4 className="font-semibold text-sm">Code Similarity Analysis</h4>
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <p className="text-xs text-muted-foreground">Similarity Percentage</p>
                                          <p className="text-lg font-bold">
                                            {selectedSubmission.similarity_percentage || 0}%
                                          </p>
                                        </div>
                                        <div>
                                          <p className="text-xs text-muted-foreground">Matched Lines</p>
                                          <p className="text-lg font-bold">
                                            {selectedSubmission.matched_lines || 0} / {selectedSubmission.total_reference_lines || 0}
                                          </p>
                                        </div>
                                      </div>
                                      <div className="w-full bg-background rounded-full h-3 mt-2">
                                        <div 
                                          className={`h-3 rounded-full transition-all ${
                                            (selectedSubmission.similarity_percentage || 0) >= 70 
                                              ? 'bg-green-500' 
                                              : 'bg-destructive'
                                          }`}
                                          style={{ width: `${selectedSubmission.similarity_percentage || 0}%` }}
                                        />
                                      </div>
                                    </div>
                                    
                                    <div>
                                      <p className="text-sm font-medium mb-2">Student Code</p>
                                      <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm font-mono">
                                        {selectedSubmission.code}
                                      </pre>
                                    </div>
                                    
                                    {/* Expected Output vs Actual Output Comparison */}
                                    {selectedSubmission.problem?.expected_output && (
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <p className="text-sm font-medium mb-2 text-green-600">Expected Output</p>
                                          <pre className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 p-4 rounded-lg overflow-x-auto text-sm">
                                            {selectedSubmission.problem.expected_output}
                                          </pre>
                                        </div>
                                        <div>
                                          <p className="text-sm font-medium mb-2 flex items-center gap-2">
                                            Student Output
                                            {selectedSubmission.actual_output?.trim() === selectedSubmission.problem.expected_output?.trim() ? (
                                              <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">✓ Match</span>
                                            ) : (
                                              <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">✗ Mismatch</span>
                                            )}
                                          </p>
                                          <pre className={`p-4 rounded-lg overflow-x-auto text-sm border ${
                                            selectedSubmission.actual_output?.trim() === selectedSubmission.problem.expected_output?.trim()
                                              ? 'bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800'
                                              : 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800'
                                          }`}>
                                            {selectedSubmission.actual_output || 'No output provided'}
                                          </pre>
                                        </div>
                                      </div>
                                    )}
                                    
                                    {!selectedSubmission.problem?.expected_output && selectedSubmission.actual_output && (
                                      <div>
                                        <p className="text-sm font-medium mb-2">Student Output</p>
                                        <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
                                          {selectedSubmission.actual_output}
                                        </pre>
                                      </div>
                                    )}
                                    {selectedSubmission.status === 'error' && (
                                      <div>
                                        <p className="text-sm font-medium mb-2 text-destructive">Status</p>
                                        <p className="bg-destructive/10 p-4 rounded-lg text-sm text-destructive">
                                          Execution error occurred
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </DialogContent>
                            </Dialog>
                          </TableCell>
                        </TableRow>
                      );
                      })}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
