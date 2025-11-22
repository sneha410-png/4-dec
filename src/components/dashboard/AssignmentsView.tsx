import { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Clock, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useAuth } from 'miaoda-auth-react';
import { useToast } from '@/hooks/use-toast';
import type { Assignment, Submission } from '@/types/types';

interface AssignmentWithSubmission extends Assignment {
  submission?: Submission;
}

export default function AssignmentsView() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [assignments, setAssignments] = useState<AssignmentWithSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);

  useEffect(() => {
    fetchAssignments();

    // Subscribe to real-time changes for assignments
    const assignmentsChannel = supabase
      .channel('assignments_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'assignments'
        },
        () => {
          fetchAssignments();
        }
      )
      .subscribe();

    // Subscribe to real-time changes for submissions
    const submissionsChannel = supabase
      .channel('submissions_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'submissions',
          filter: `student_id=eq.${user?.id}`
        },
        () => {
          fetchAssignments();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(assignmentsChannel);
      supabase.removeChannel(submissionsChannel);
    };
  }, [user]);

  const fetchAssignments = async () => {
    if (!user) return;

    const { data: assignmentsData } = await supabase
      .from('assignments')
      .select('*')
      .order('deadline', { ascending: true });

    const { data: submissionsData } = await supabase
      .from('submissions')
      .select('*')
      .eq('student_id', user.id);

    const assignmentsWithSubmissions = (assignmentsData || []).map(assignment => ({
      ...assignment,
      submission: (submissionsData || []).find(s => s.assignment_id === assignment.id)
    }));

    setAssignments(assignmentsWithSubmissions);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !selectedAssignment) return;

    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const content = formData.get('content') as string;

    const { error } = await supabase.from('submissions').insert({
      assignment_id: selectedAssignment.id,
      student_id: user.id,
      content
    });

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Success',
        description: 'Assignment submitted successfully'
      });
      setDialogOpen(false);
      fetchAssignments();
    }

    setSubmitting(false);
  };

  const getDeadlineStatus = (deadline: string) => {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diff = deadlineDate.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

    if (days < 0) return { text: 'Overdue', variant: 'destructive' as const };
    if (days === 0) return { text: 'Due Today', variant: 'default' as const };
    if (days <= 3) return { text: `${days} days left`, variant: 'default' as const };
    return { text: `${days} days left`, variant: 'secondary' as const };
  };

  if (loading) {
    return <div className="text-center py-8">Loading assignments...</div>;
  }

  return (
    <div className="space-y-4">
      {assignments.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No assignments available yet
          </CardContent>
        </Card>
      ) : (
        <div className="grid xl:grid-cols-2 gap-4">
          {assignments.map((assignment) => {
            const deadlineStatus = getDeadlineStatus(assignment.deadline);
            const isSubmitted = !!assignment.submission;

            return (
              <Card key={assignment.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{assignment.title}</CardTitle>
                      {assignment.description && (
                        <CardDescription className="mt-1">{assignment.description}</CardDescription>
                      )}
                    </div>
                    {isSubmitted ? (
                      <CheckCircle className="w-5 h-5 text-teal flex-shrink-0 ml-2" />
                    ) : (
                      <XCircle className="w-5 h-5 text-muted-foreground flex-shrink-0 ml-2" />
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      {new Date(assignment.deadline).toLocaleDateString()}
                    </div>
                    <Badge variant={deadlineStatus.variant}>{deadlineStatus.text}</Badge>
                  </div>

                  <div className="text-sm">
                    <span className="font-semibold">Max Marks:</span> {assignment.max_marks}
                  </div>

                  {isSubmitted ? (
                    <div className="space-y-2 p-3 bg-muted rounded-lg">
                      <div className="text-sm font-semibold">Submission Status</div>
                      {assignment.submission?.marks !== null ? (
                        <div className="space-y-1">
                          <div className="text-sm">
                            <span className="font-semibold">Marks:</span> {assignment.submission?.marks}/{assignment.max_marks}
                          </div>
                          {assignment.submission?.feedback && (
                            <div className="text-sm">
                              <span className="font-semibold">Feedback:</span> {assignment.submission.feedback}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-sm text-muted-foreground">Pending evaluation</div>
                      )}
                    </div>
                  ) : (
                    <Dialog open={dialogOpen && selectedAssignment?.id === assignment.id} onOpenChange={(open) => {
                      setDialogOpen(open);
                      if (open) setSelectedAssignment(assignment);
                    }}>
                      <DialogTrigger asChild>
                        <Button className="w-full">Submit Assignment</Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Submit Assignment</DialogTitle>
                          <DialogDescription>{assignment.title}</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="content">Your Work</Label>
                            <Textarea
                              id="content"
                              name="content"
                              placeholder="Enter your assignment content here..."
                              rows={8}
                              required
                              disabled={submitting}
                            />
                          </div>
                          <Button type="submit" className="w-full" disabled={submitting}>
                            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Submit
                          </Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
