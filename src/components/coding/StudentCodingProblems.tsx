import { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from 'miaoda-auth-react';
import { Code, Trophy, CheckCircle2, Clock } from 'lucide-react';
import CodeEditor from './CodeEditor';
import type { CodingProblem, CodingSubmission } from '@/types/types';

interface ProblemWithSubmission extends CodingProblem {
  submission?: CodingSubmission;
}

interface StudentCodingProblemsProps {
  unitId?: string | null;
}

export default function StudentCodingProblems({ unitId }: StudentCodingProblemsProps) {
  const { user } = useAuth();
  const [problems, setProblems] = useState<ProblemWithSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProblem, setSelectedProblem] = useState<CodingProblem | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    fetchProblems();
  }, [user, unitId]);

  const fetchProblems = async () => {
    if (!user) return;

    let query = supabase
      .from('coding_problems')
      .select('*')
      .order('created_at', { ascending: false });

    if (unitId) {
      query = query.eq('unit_id', unitId);
    }

    const { data: problemsData } = await query;

    const { data: submissionsData } = await supabase
      .from('coding_submissions')
      .select('*')
      .eq('student_id', user.id)
      .order('submitted_at', { ascending: false });

    const submissionMap = new Map();
    (submissionsData || []).forEach((sub) => {
      if (!submissionMap.has(sub.problem_id)) {
        submissionMap.set(sub.problem_id, sub);
      }
    });

    const problemsWithSubmissions = (problemsData || []).map((problem) => ({
      ...problem,
      submission: submissionMap.get(problem.id)
    }));

    setProblems(problemsWithSubmissions);
    setLoading(false);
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
      <h2 className="text-2xl font-bold">Coding Practice</h2>

      {problems.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            <Code className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No coding problems available yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid xl:grid-cols-2 gap-4">
          {problems.map((problem) => (
            <Card key={problem.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      <Code className="w-5 h-5" />
                      {problem.title}
                    </CardTitle>
                    <CardDescription className="mt-2">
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
                    </CardDescription>
                  </div>
                  {problem.submission && (
                    <div className="flex flex-col items-end gap-1">
                      {problem.submission.status === 'passed' ? (
                        <CheckCircle2 className="w-6 h-6 text-green-500" />
                      ) : (
                        <Clock className="w-6 h-6 text-yellow" />
                      )}
                      {problem.submission.marks !== null && (
                        <Badge variant="secondary" className="text-xs">
                          {problem.submission.marks}/{problem.submission.max_marks}
                        </Badge>
                      )}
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
                      <Badge variant={problem.submission.status === 'passed' ? 'default' : 'secondary'}>
                        {problem.submission.status}
                      </Badge>
                    </div>
                    {problem.submission.marks !== null && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">Score:</span>
                        <span className="font-bold text-primary">
                          {problem.submission.marks}/{problem.submission.max_marks}
                        </span>
                      </div>
                    )}
                    {problem.submission.feedback && (
                      <div className="text-sm">
                        <span className="font-medium">Teacher Feedback:</span>
                        <p className="text-muted-foreground mt-1">{problem.submission.feedback}</p>
                      </div>
                    )}
                    {problem.submission.status === 'passed' && problem.submission.marks === problem.submission.max_marks && (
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
