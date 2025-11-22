import { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { useUnit } from '@/contexts/UnitContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useAuth } from 'miaoda-auth-react';
import { Code, CheckCircle2, XCircle, Eye } from 'lucide-react';
import type { CodingSubmission, CodingProblem, Profile } from '@/types/types';

interface SubmissionWithDetails extends CodingSubmission {
  problem?: CodingProblem;
  student?: Profile;
}

export default function GradeSubmissions() {
  const { user } = useAuth();
  const { language, unit } = useUnit();
  const [submissions, setSubmissions] = useState<SubmissionWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState<SubmissionWithDetails | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    fetchSubmissions();
  }, [user, language, unit]);

  const fetchSubmissions = async () => {
    if (!user) return;

    const { data: problemsData } = await supabase
      .from('coding_problems')
      .select('id')
      .eq('created_by', user.id)
      .eq('language', language)
      .eq('unit', unit);

    const problemIds = (problemsData || []).map(p => p.id);

    if (problemIds.length === 0) {
      setSubmissions([]);
      setLoading(false);
      return;
    }

    const { data } = await supabase
      .from('coding_submissions')
      .select(`
        *,
        problem:problem_id(id, title, difficulty, expected_output),
        student:student_id(id, username, full_name)
      `)
      .in('problem_id', problemIds)
      .order('submitted_at', { ascending: false });

    setSubmissions(data || []);
    setLoading(false);
  };

  const handleViewSubmission = (submission: SubmissionWithDetails) => {
    setSelectedSubmission(submission);
    setDialogOpen(true);
  };

  if (loading) {
    return <div className="text-center py-8">Loading submissions...</div>;
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="w-5 h-5" />
            Student Submissions - {language} Unit {unit}
          </CardTitle>
          <CardDescription>
            View automatically graded coding submissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          {submissions.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No submissions yet
            </p>
          ) : (
            <div className="space-y-4">
              {submissions.map((submission) => (
                <Card key={submission.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">
                          {submission.problem?.title || 'Unknown Problem'}
                        </CardTitle>
                        <CardDescription>
                          Student: {submission.student?.full_name || submission.student?.username || 'Unknown'}
                        </CardDescription>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge
                          variant={submission.status === 'accepted' ? 'default' : 'secondary'}
                        >
                          {submission.status}
                        </Badge>
                        <Badge variant="outline">
                          {submission.auto_marks}/100
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>Language: {submission.language.toUpperCase()}</span>
                        <span>
                          Submitted: {new Date(submission.submitted_at).toLocaleString()}
                        </span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewSubmission(submission)}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Submission Details</DialogTitle>
            <DialogDescription>
              {selectedSubmission?.problem?.title} - {selectedSubmission?.student?.full_name || selectedSubmission?.student?.username}
            </DialogDescription>
          </DialogHeader>

          {selectedSubmission && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">Status</h4>
                  <Badge variant={selectedSubmission.status === 'accepted' ? 'default' : 'secondary'}>
                    {selectedSubmission.status === 'accepted' ? (
                      <CheckCircle2 className="w-4 h-4 mr-1" />
                    ) : (
                      <XCircle className="w-4 h-4 mr-1" />
                    )}
                    {selectedSubmission.status}
                  </Badge>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Auto Marks</h4>
                  <p className="text-2xl font-bold text-primary">
                    {selectedSubmission.auto_marks}/100
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Student Code</h4>
                <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm font-mono">
                  {selectedSubmission.code}
                </pre>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Student Output</h4>
                <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm font-mono">
                  {selectedSubmission.actual_output || 'No output provided'}
                </pre>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Expected Output</h4>
                <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm font-mono">
                  {selectedSubmission.problem?.expected_output || 'N/A'}
                </pre>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Submission Time</h4>
                <p className="text-sm text-muted-foreground">
                  {new Date(selectedSubmission.submitted_at).toLocaleString()}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
