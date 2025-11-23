import { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Trash2, Loader2, Eye } from 'lucide-react';
import { useAuth } from 'miaoda-auth-react';
import { useToast } from '@/hooks/use-toast';
import { useUnit } from '@/contexts/UnitContext';
import type { Assignment, Submission, Profile } from '@/types/types';

interface SubmissionWithProfile extends Submission {
  profile?: Profile;
}

export default function AssignmentsManage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { language, unit } = useUnit();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [gradingDialogOpen, setGradingDialogOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<SubmissionWithProfile | null>(null);
  const [teacherProfile, setTeacherProfile] = useState<Profile | null>(null);

  useEffect(() => {
    fetchAssignments();
    fetchTeacherProfile();

    // Subscribe to real-time changes
    const channel = supabase
      .channel('assignments_manage_changes')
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

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchTeacherProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    setTeacherProfile(data);
  };

  const fetchAssignments = async () => {
    const { data } = await supabase
      .from('assignments')
      .select('*')
      .order('created_at', { ascending: false });

    setAssignments(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  const createAnnouncement = async (contentType: string, title: string, language: string, unit: number) => {
    if (!user || !teacherProfile) return;

    const teacherName = teacherProfile.full_name || teacherProfile.username || 'A teacher';
    const message = `📝 New ${contentType} posted by ${teacherName}: "${title}" for ${language} - Unit ${unit}`;

    await supabase.from('announcements').insert({
      title: `New ${contentType} Available`,
      content: message,
      posted_by: user.id,
      recipient_type: 'students'
    });
  };

  const fetchSubmissions = async (assignmentId: string) => {
    const { data } = await supabase
      .from('submissions')
      .select('*, profile:profiles(*)')
      .eq('assignment_id', assignmentId);

    setSubmissions(Array.isArray(data) ? data : []);
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;

    setCreating(true);
    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const deadline = formData.get('deadline') as string;
    const maxMarks = parseInt(formData.get('maxMarks') as string);

    const { error } = await supabase.from('assignments').insert({
      title,
      description,
      deadline,
      max_marks: maxMarks,
      created_by: user.id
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
        description: 'Assignment created successfully'
      });
      
      // Create announcement for students
      await createAnnouncement('Assignment', title, language, unit);
      
      setDialogOpen(false);
      fetchAssignments();
      (e.target as HTMLFormElement).reset();
    }

    setCreating(false);
  };

  const handleGrade = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedSubmission) return;

    const formData = new FormData(e.currentTarget);
    const marks = parseInt(formData.get('marks') as string);
    const feedback = formData.get('feedback') as string;

    const { error } = await supabase
      .from('submissions')
      .update({ marks, feedback })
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
      setGradingDialogOpen(false);
      if (selectedAssignment) {
        fetchSubmissions(selectedAssignment.id);
      }
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('assignments').delete().eq('id', id);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Success',
        description: 'Assignment deleted successfully'
      });
      fetchAssignments();
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading assignments...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Manage Assignments</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Assignment
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Assignment</DialogTitle>
              <DialogDescription>Add a new assignment for students</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" required disabled={creating} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" disabled={creating} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deadline">Deadline</Label>
                <Input id="deadline" name="deadline" type="datetime-local" required disabled={creating} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxMarks">Maximum Marks</Label>
                <Input id="maxMarks" name="maxMarks" type="number" min="1" required disabled={creating} />
              </div>
              <Button type="submit" className="w-full" disabled={creating}>
                {creating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {assignments.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No assignments created yet
          </CardContent>
        </Card>
      ) : (
        <div className="grid xl:grid-cols-2 gap-4">
          {assignments.map((assignment) => (
            <Card key={assignment.id}>
              <CardHeader>
                <CardTitle>{assignment.title}</CardTitle>
                {assignment.description && <CardDescription>{assignment.description}</CardDescription>}
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm">
                  <span className="font-semibold">Deadline:</span>{' '}
                  {new Date(assignment.deadline).toLocaleString()}
                </div>
                <div className="text-sm">
                  <span className="font-semibold">Max Marks:</span> {assignment.max_marks}
                </div>
                <div className="flex gap-2">
                  <Dialog onOpenChange={(open) => {
                    if (open) {
                      setSelectedAssignment(assignment);
                      fetchSubmissions(assignment.id);
                    }
                  }}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline" className="flex-1">
                        <Eye className="w-4 h-4 mr-2" />
                        View Submissions
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Submissions for {assignment.title}</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        {submissions.length === 0 ? (
                          <p className="text-center text-muted-foreground py-4">No submissions yet</p>
                        ) : (
                          submissions.map((submission) => (
                            <Card key={submission.id}>
                              <CardHeader>
                                <CardTitle className="text-base">
                                  {submission.profile?.full_name || submission.profile?.username}
                                </CardTitle>
                                <CardDescription>
                                  Submitted: {new Date(submission.submitted_at).toLocaleString()}
                                </CardDescription>
                              </CardHeader>
                              <CardContent className="space-y-3">
                                <div>
                                  <div className="font-semibold text-sm mb-1">Content:</div>
                                  <div className="text-sm bg-muted p-3 rounded">{submission.content}</div>
                                </div>
                                {submission.marks !== null ? (
                                  <div className="space-y-1">
                                    <div className="text-sm">
                                      <span className="font-semibold">Marks:</span> {submission.marks}/{assignment.max_marks}
                                    </div>
                                    {submission.feedback && (
                                      <div className="text-sm">
                                        <span className="font-semibold">Feedback:</span> {submission.feedback}
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <Dialog open={gradingDialogOpen && selectedSubmission?.id === submission.id} onOpenChange={(open) => {
                                    setGradingDialogOpen(open);
                                    if (open) setSelectedSubmission(submission);
                                  }}>
                                    <DialogTrigger asChild>
                                      <Button size="sm">Grade Submission</Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                      <DialogHeader>
                                        <DialogTitle>Grade Submission</DialogTitle>
                                      </DialogHeader>
                                      <form onSubmit={handleGrade} className="space-y-4">
                                        <div className="space-y-2">
                                          <Label htmlFor="marks">Marks (out of {assignment.max_marks})</Label>
                                          <Input
                                            id="marks"
                                            name="marks"
                                            type="number"
                                            min="0"
                                            max={assignment.max_marks}
                                            required
                                          />
                                        </div>
                                        <div className="space-y-2">
                                          <Label htmlFor="feedback">Feedback</Label>
                                          <Textarea id="feedback" name="feedback" />
                                        </div>
                                        <Button type="submit" className="w-full">Submit Grade</Button>
                                      </form>
                                    </DialogContent>
                                  </Dialog>
                                )}
                              </CardContent>
                            </Card>
                          ))
                        )}
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(assignment.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
