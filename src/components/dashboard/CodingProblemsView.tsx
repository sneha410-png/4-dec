import { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Code } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { CodingProblem } from '@/types/types';

export default function CodingProblemsView() {
  const navigate = useNavigate();
  const [problems, setProblems] = useState<CodingProblem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProblems();
  }, []);

  const fetchProblems = async () => {
    const { data } = await supabase
      .from('coding_problems')
      .select('*')
      .order('created_at', { ascending: false });

    setProblems(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'default';
      case 'medium': return 'secondary';
      case 'hard': return 'destructive';
      default: return 'default';
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading problems...</div>;
  }

  return (
    <div className="space-y-4">
      {problems.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No coding problems available yet
          </CardContent>
        </Card>
      ) : (
        <div className="grid xl:grid-cols-2 gap-4">
          {problems.map((problem) => (
            <Card key={problem.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Code className="w-5 h-5 text-accent" />
                      {problem.title}
                    </CardTitle>
                    <CardDescription className="mt-2 line-clamp-2">{problem.description}</CardDescription>
                  </div>
                  <Badge variant={getDifficultyColor(problem.difficulty)} className="ml-2">
                    {problem.difficulty}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <Button className="w-full" onClick={() => navigate(`/coding/${problem.id}`)}>
                  Solve Problem
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
