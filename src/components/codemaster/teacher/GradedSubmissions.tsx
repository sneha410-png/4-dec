import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { CheckCircle2, XCircle, Clock, MessageSquare, Eye, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from 'miaoda-auth-react';
import { codeMasterApi } from '@/db/api';
import * as XLSX from 'xlsx';

interface GradedSubmission {
  id: string;
  problem_id: string;
  user_id: string;
  language: string;
  code: string;
  status: string;
  passed_tests: number;
  total_tests: number;
  submitted_at: string;
  teacher_remarks?: string;
  problem_title: string;
  difficulty: string;
  username: string;
  full_name: string;
  due_date?: string;
  rubric_results?: any[];
  total_marks?: number;
  max_marks?: number;
}

export default function GradedSubmissions() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState<GradedSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState<GradedSubmission | null>(null);
  const [remarks, setRemarks] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchSubmissions();
    }
  }, [user]);

  const fetchSubmissions = async () => {
    if (!user) return;
    try {
      const data = await codeMasterApi.getGradedSubmissions(user.id);
      setSubmissions(data);
    } catch (error) {
      console.error('Error fetching graded submissions:', error);
      toast({
        title: 'Error',
        description: 'Failed to load graded submissions',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRemarks = async () => {
    if (!selectedSubmission) return;
    try {
      await codeMasterApi.updateTeacherRemarks(selectedSubmission.id, remarks);
      toast({
        title: 'Success',
        description: 'Remarks saved successfully'
      });
      setDialogOpen(false);
      fetchSubmissions();
    } catch (error) {
      console.error('Error saving remarks:', error);
      toast({
        title: 'Error',
        description: 'Failed to save remarks',
        variant: 'destructive'
      });
    }
  };

  const getStatusBadge = (submission: GradedSubmission) => {
    const score = Math.round((submission.passed_tests / submission.total_tests) * 100);
    
    if (submission.status === 'Accepted') {
      return (
        <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
          <CheckCircle2 className="w-3 h-3 mr-1" />
          Accepted ({score}/100)
        </Badge>
      );
    }
    
    return (
      <Badge variant="destructive">
        <XCircle className="w-3 h-3 mr-1" />
        {submission.status} ({score}/100)
      </Badge>
    );
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy':
        return 'default';
      case 'Medium':
        return 'secondary';
      case 'Hard':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const exportToExcel = () => {
    const exportData = submissions.map(sub => ({
      'Student Name': sub.full_name || sub.username,
      'Problem': sub.problem_title,
      'Difficulty': sub.difficulty,
      'Status': sub.status,
      'Score': `${Math.round((sub.passed_tests / sub.total_tests) * 100)}/100`,
      'Tests Passed': `${sub.passed_tests}/${sub.total_tests}`,
      'Language': sub.language.toUpperCase(),
      'Submitted At': new Date(sub.submitted_at).toLocaleString(),
      'Remarks': sub.teacher_remarks || 'No remarks'
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Graded Submissions');
    XLSX.writeFile(wb, `graded_submissions_${new Date().toISOString().split('T')[0]}.xlsx`);

    toast({
      title: 'Success',
      description: 'Submissions exported successfully'
    });
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8 text-muted-foreground">
            Loading graded submissions...
          </div>
        </CardContent>
      </Card>
    );
  }

  if (submissions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Graded Submissions</CardTitle>
          <CardDescription>
            View and manage student submissions for assigned problems
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            No graded submissions yet. Assign problems to students to see their submissions here.
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Graded Submissions</CardTitle>
            <CardDescription>
              View and manage student submissions for assigned problems
            </CardDescription>
          </div>
          <Button onClick={exportToExcel} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export to Excel
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Problem</TableHead>
                <TableHead>Difficulty</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Language</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {submissions.map((submission) => {
                const score = Math.round((submission.passed_tests / submission.total_tests) * 100);
                return (
                  <TableRow key={submission.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{submission.full_name || submission.username}</div>
                        <div className="text-xs text-muted-foreground">@{submission.username}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{submission.problem_title}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getDifficultyColor(submission.difficulty)}>
                        {submission.difficulty}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(submission)}
                    </TableCell>
                    <TableCell>
                      <div className="font-bold text-lg">{score}/100</div>
                      <div className="text-xs text-muted-foreground">
                        {submission.passed_tests}/{submission.total_tests} tests
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{submission.language.toUpperCase()}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {new Date(submission.submitted_at).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(submission.submitted_at).toLocaleTimeString()}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Dialog open={dialogOpen && selectedSubmission?.id === submission.id} onOpenChange={(open) => {
                        setDialogOpen(open);
                        if (open) {
                          setSelectedSubmission(submission);
                          setRemarks(submission.teacher_remarks || '');
                        }
                      }}>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Submission Details</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <h4 className="font-semibold mb-1">Student</h4>
                                <p>{submission.full_name || submission.username}</p>
                              </div>
                              <div>
                                <h4 className="font-semibold mb-1">Problem</h4>
                                <p>{submission.problem_title}</p>
                              </div>
                              <div>
                                <h4 className="font-semibold mb-1">Status</h4>
                                {getStatusBadge(submission)}
                              </div>
                              <div>
                                <h4 className="font-semibold mb-1">Score</h4>
                                <p className="text-2xl font-bold">{score}/100</p>
                              </div>
                            </div>

                            {/* Rubric Results */}
                            {submission.rubric_results && submission.rubric_results.length > 0 && (
                              <Card className="border-2 border-primary">
                                <CardHeader>
                                  <CardTitle className="flex items-center justify-between">
                                    <span>Step-by-Step Marks Breakdown</span>
                                    <Badge className="text-lg">
                                      {submission.total_marks}/{submission.max_marks || 100} marks
                                    </Badge>
                                  </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2">
                                  {submission.rubric_results.map((result: any, idx: number) => (
                                    <div
                                      key={idx}
                                      className={`p-3 rounded-lg border-2 ${
                                        result.met
                                          ? 'bg-green-50 border-green-300 dark:bg-green-950 dark:border-green-700'
                                          : 'bg-gray-50 border-gray-300 dark:bg-gray-950 dark:border-gray-700'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                          {result.met ? (
                                            <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                                          ) : (
                                            <XCircle className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                                          )}
                                          <span className={`font-medium ${
                                            result.met ? 'text-green-700 dark:text-green-300' : 'text-muted-foreground'
                                          }`}>
                                            {result.criterion}
                                          </span>
                                        </div>
                                        <Badge variant={result.met ? 'default' : 'secondary'}>
                                          {result.marks}/{result.max_marks} marks
                                        </Badge>
                                      </div>
                                    </div>
                                  ))}
                                </CardContent>
                              </Card>
                            )}

                            <div>
                              <h4 className="font-semibold mb-2">Submitted Code</h4>
                              <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm">
                                <code>{submission.code}</code>
                              </pre>
                            </div>

                            <div>
                              <h4 className="font-semibold mb-2">Teacher Remarks</h4>
                              <Textarea
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                placeholder="Add your remarks here..."
                                rows={4}
                              />
                              <Button onClick={handleSaveRemarks} className="mt-2">
                                <MessageSquare className="w-4 h-4 mr-2" />
                                Save Remarks
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
