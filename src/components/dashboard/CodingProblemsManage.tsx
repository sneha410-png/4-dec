import { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, Loader2, Send, BarChart3 } from 'lucide-react';
import { useAuth } from 'miaoda-auth-react';
import { useToast } from '@/hooks/use-toast';
import { useUnit } from '@/contexts/UnitContext';
import { assignedProblemsApi } from '@/db/api';
import type { CodingProblem, Profile, StudentScore } from '@/types/types';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function CodingProblemsManage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { language, unit } = useUnit();
  const [problems, setProblems] = useState<CodingProblem[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [teacherProfile, setTeacherProfile] = useState<Profile | null>(null);
  const [assignedProblems, setAssignedProblems] = useState<Set<string>>(new Set());
  const [studentScores, setStudentScores] = useState<StudentScore[]>([]);
  const [scoresDialogOpen, setScoresDialogOpen] = useState(false);
  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(null);

  useEffect(() => {
    fetchProblems();
    fetchTeacherProfile();

    // Subscribe to real-time changes
    const channel = supabase
      .channel('coding_problems_manage_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'coding_problems'
        },
        () => {
          fetchProblems();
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

  const fetchProblems = async () => {
    const { data } = await supabase
      .from('coding_problems')
      .select('*')
      .order('created_at', { ascending: false });

    setProblems(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  const createAnnouncement = async (contentType: string, title: string, language: string, unit: number) => {
    if (!user || !teacherProfile) return;

    const teacherName = teacherProfile.full_name || teacherProfile.username || 'A teacher';
    const message = `💻 New ${contentType} posted by ${teacherName}: "${title}" for ${language} - Unit ${unit}`;

    await supabase.from('announcements').insert({
      title: `New ${contentType} Available`,
      content: message,
      posted_by: user.id,
      recipient_type: 'students'
    });
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;

    setCreating(true);
    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const inputFormat = formData.get('inputFormat') as string;
    const outputFormat = formData.get('outputFormat') as string;
    const constraints = formData.get('constraints') as string;
    const sampleInput = formData.get('sampleInput') as string;
    const sampleOutput = formData.get('sampleOutput') as string;
    const difficulty = formData.get('difficulty') as string;
    const solution = formData.get('solution') as string;
    const solutionLanguage = formData.get('solutionLanguage') as string;

    const { error } = await supabase.from('coding_problems').insert({
      title,
      description,
      input_format: inputFormat,
      output_format: outputFormat,
      constraints,
      sample_input: sampleInput,
      sample_output: sampleOutput,
      test_cases: [],
      difficulty,
      solution: solution || null,
      solution_language: solutionLanguage || null,
      language,  // Add language from context
      unit,      // Add unit from context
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
        description: 'Coding problem created successfully'
      });
      
      // Create announcement for students
      await createAnnouncement('Coding Problem', title, language, unit);
      
      setDialogOpen(false);
      fetchProblems();
      (e.target as HTMLFormElement).reset();
    }

    setCreating(false);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('coding_problems').delete().eq('id', id);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Success',
        description: 'Problem deleted successfully'
      });
      fetchProblems();
    }
  };

  const handleAssign = async (problemId: string) => {
    if (!user) return;

    try {
      await assignedProblemsApi.assignToAllStudents(problemId, user.id);
      setAssignedProblems(prev => new Set(prev).add(problemId));
      toast({
        title: 'Success',
        description: 'Problem assigned to all students'
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const handleViewScores = async (problemId: string) => {
    setSelectedProblemId(problemId);
    try {
      const scores = await assignedProblemsApi.getScoresForProblem(problemId);
      setStudentScores(scores);
      setScoresDialogOpen(true);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Not Submitted':
        return <Badge variant="secondary">{status}</Badge>;
      case 'Completed':
        return <Badge variant="default" className="bg-green-600">{status}</Badge>;
      case 'Attempted':
        return <Badge variant="outline">{status}</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading problems...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Manage Coding Problems</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Problem
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Coding Problem</DialogTitle>
              <DialogDescription>Create a new coding challenge for students</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" required disabled={creating} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" rows={4} required disabled={creating} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="inputFormat">Input Format</Label>
                <Textarea id="inputFormat" name="inputFormat" rows={2} required disabled={creating} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="outputFormat">Output Format</Label>
                <Textarea id="outputFormat" name="outputFormat" rows={2} required disabled={creating} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="constraints">Constraints</Label>
                <Textarea id="constraints" name="constraints" rows={2} disabled={creating} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="sampleInput">Sample Input</Label>
                  <Textarea id="sampleInput" name="sampleInput" rows={3} required disabled={creating} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sampleOutput">Sample Output</Label>
                  <Textarea id="sampleOutput" name="sampleOutput" rows={3} required disabled={creating} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="difficulty">Difficulty</Label>
                <Select name="difficulty" required disabled={creating}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select difficulty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
                <div className="space-y-2">
                  <Label className="text-base font-semibold">Reference Solution (Required)</Label>
                  <p className="text-sm text-muted-foreground">
                    Provide your complete solution code. This will be used to generate expected output for checking student submissions.
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="solutionLanguage">Solution Language</Label>
                  <Select name="solutionLanguage" required disabled={creating}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="javascript">JavaScript</SelectItem>
                      <SelectItem value="python">Python</SelectItem>
                      <SelectItem value="c">C</SelectItem>
                      <SelectItem value="cpp">C++</SelectItem>
                      <SelectItem value="java">Java</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="solution">Solution Code</Label>
                  <Textarea 
                    id="solution" 
                    name="solution" 
                    rows={10} 
                    required 
                    disabled={creating}
                    placeholder="Enter your complete solution code here..."
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">
                    This code will be executed with test inputs to generate expected outputs for validation.
                  </p>
                </div>
              </div>
              
              <Button type="submit" className="w-full" disabled={creating}>
                {creating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Problem
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {problems.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No problems created yet
          </CardContent>
        </Card>
      ) : (
        <div className="grid xl:grid-cols-2 gap-4">
          {problems.map((problem) => (
            <Card key={problem.id}>
              <CardHeader>
                <CardTitle>{problem.title}</CardTitle>
                <CardDescription className="line-clamp-2">{problem.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm space-y-1">
                  <div>
                    <span className="font-semibold">Difficulty:</span> {problem.difficulty}
                  </div>
                  {problem.solution && (
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">Solution:</span>
                      <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                        {problem.solution_language?.toUpperCase() || 'N/A'}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        ({problem.solution.split('\n').length} lines)
                      </span>
                    </div>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="default"
                    className="flex-1"
                    onClick={() => handleAssign(problem.id)}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Assign to Students
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => handleViewScores(problem.id)}
                  >
                    <BarChart3 className="w-4 h-4 mr-2" />
                    View Scores
                  </Button>
                </div>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="w-full"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Coding Problem</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete this coding problem? This action cannot be undone. 
                        All student submissions for this problem will also be deleted.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(problem.id)}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={scoresDialogOpen} onOpenChange={setScoresDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Student Scores</DialogTitle>
            <DialogDescription>
              View student submissions and scores for this problem
            </DialogDescription>
          </DialogHeader>
          
          {studentScores.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No submissions yet
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Marks</TableHead>
                  <TableHead>Auto Marks</TableHead>
                  <TableHead>Submitted At</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {studentScores.map((score) => (
                  <TableRow key={score.assignment_id}>
                    <TableCell className="font-medium">
                      {score.student_name || 'All Students'}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(score.completion_status)}
                    </TableCell>
                    <TableCell>
                      {score.marks !== null ? (
                        <span className="font-semibold">
                          {score.marks}/{score.max_marks || 0}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {score.auto_marks !== null ? (
                        <span>{score.auto_marks}</span>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {score.submitted_at ? (
                        new Date(score.submitted_at).toLocaleString()
                      ) : (
                        <span className="text-muted-foreground">Not submitted</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
