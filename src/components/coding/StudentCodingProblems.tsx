import { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useAuth } from 'miaoda-auth-react';
import { Code, Trophy, CheckCircle2, Clock, ArrowUpDown, UserCheck } from 'lucide-react';
import CodeEditor from './CodeEditor';
import { assignedProblemsApi } from '@/db/api';
import type { CodingProblem, CodingSubmission } from '@/types/types';

interface ProblemWithSubmission extends CodingProblem {
  submission?: CodingSubmission;
  isAssigned?: boolean;
}

type SortOption = 'newest' | 'oldest' | 'title' | 'difficulty';

export default function StudentCodingProblems() {
  const { user } = useAuth();
  const [problems, setProblems] = useState<ProblemWithSubmission[]>([]);
  const [sortedProblems, setSortedProblems] = useState<ProblemWithSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProblem, setSelectedProblem] = useState<CodingProblem | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  useEffect(() => {
    fetchProblems();

    // Subscribe to real-time changes for coding problems
    const problemsChannel = supabase
      .channel('coding_problems_changes')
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

    // Subscribe to real-time changes for coding submissions
    const submissionsChannel = supabase
      .channel('coding_submissions_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'coding_submissions',
          filter: `student_id=eq.${user?.id}`
        },
        () => {
          fetchProblems();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(problemsChannel);
      supabase.removeChannel(submissionsChannel);
    };
  }, [user]);

  useEffect(() => {
    sortProblems();
  }, [problems, sortBy]);

  const fetchProblems = async () => {
    if (!user) return;

    const { data: problemsData } = await supabase
      .from('coding_problems')
      .select('*')
      .order('created_at', { ascending: false });

    const { data: submissionsData } = await supabase
      .from('coding_submissions')
      .select('*')
      .eq('student_id', user.id)
      .order('submitted_at', { ascending: false });

    // Fetch assigned problems
    const assignedProblems = await assignedProblemsApi.getAssignedToStudent(user.id);
    const assignedProblemIds = new Set(assignedProblems.map(ap => ap.problem_id));

    const submissionMap = new Map();
    (submissionsData || []).forEach((sub) => {
      if (!submissionMap.has(sub.problem_id)) {
        submissionMap.set(sub.problem_id, sub);
      }
    });

    const problemsWithSubmissions = (problemsData || []).map((problem) => ({
      ...problem,
      submission: submissionMap.get(problem.id),
      isAssigned: assignedProblemIds.has(problem.id)
    }));

    setProblems(problemsWithSubmissions);
    setLoading(false);
  };

  const sortProblems = () => {
    const sorted = [...problems];
    
    switch (sortBy) {
      case 'newest':
        sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
      case 'oldest':
        sorted.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        break;
      case 'title':
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'difficulty':
        const difficultyOrder = { easy: 1, medium: 2, hard: 3 };
        sorted.sort((a, b) => difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty]);
        break;
    }
    
    setSortedProblems(sorted);
  };

  const handleSolve = (problem: CodingProblem) => {
    setSelectedProblem(problem);
    setDialogOpen(true);
  };

  const handleSubmitSuccess = () => {
    fetchProblems();
  };

  if (loading) {
    return <div className="text-center py-8">Loading coding problems...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Coding Practice</h2>
        
        {problems.length > 0 && (
          <div className="flex items-center gap-2">
            <Label htmlFor="sort" className="text-sm">
              <ArrowUpDown className="w-4 h-4 inline mr-1" />
              Sort by:
            </Label>
            <Select value={sortBy} onValueChange={(val) => setSortBy(val as SortOption)}>
              <SelectTrigger id="sort" className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="title">Title (A-Z)</SelectItem>
                <SelectItem value="difficulty">Difficulty</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {problems.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            <Code className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No coding problems available yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid xl:grid-cols-2 gap-4">
          {sortedProblems.map((problem) => (
            <Card key={problem.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      <Code className="w-5 h-5" />
                      {problem.title}
                    </CardTitle>
                    <CardDescription className="mt-2 flex items-center gap-2 flex-wrap">
                      <Badge
                        variant={
                          problem.difficulty === 'easy'
                            ? 'default'
                            : problem.difficulty === 'medium'
                            ? 'secondary'
                            : 'destructive'
                        }
                      >
                        {problem.difficulty}
                      </Badge>
                      {problem.isAssigned && (
                        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                          <UserCheck className="w-3 h-3 mr-1" />
                          Assigned by Teacher
                        </Badge>
                      )}
                    </CardDescription>
                  </div>
                  {problem.submission && (
                    <div className="flex flex-col items-end gap-1">
                      {problem.submission.status === 'accepted' ? (
                        <CheckCircle2 className="w-6 h-6 text-green-500" />
                      ) : (
                        <Clock className="w-6 h-6 text-yellow" />
                      )}
                      <Badge variant="secondary" className="text-xs">
                        {problem.submission.auto_marks}/100
                      </Badge>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {problem.description}
                </p>

                {problem.submission && (
                  <div className="p-3 bg-muted rounded-lg space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">Your Status:</span>
                      <Badge variant={problem.submission.status === 'accepted' ? 'default' : 'secondary'}>
                        {problem.submission.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">Score:</span>
                      <span className="font-bold text-primary">
                        {problem.submission.auto_marks}/100
                      </span>
                    </div>
                    {problem.submission.status === 'accepted' && problem.submission.auto_marks === 100 && (
                      <div className="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm font-medium">
                        <Trophy className="w-4 h-4" />
                        Perfect Score! 🎉
                      </div>
                    )}
                  </div>
                )}

                <Button
                  className="w-full"
                  onClick={() => handleSolve(problem)}
                >
                  {problem.submission ? 'Solve Again' : 'Solve Problem'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Solve Problem</DialogTitle>
          </DialogHeader>
          {selectedProblem && (
            <CodeEditor
              problem={selectedProblem}
              onSubmitSuccess={handleSubmitSuccess}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
