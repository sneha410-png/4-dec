import { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Brain, Clock, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Quiz, QuizAttempt } from '@/types/types';
import { useAuth } from 'miaoda-auth-react';

interface QuizWithAttempt extends Quiz {
  attempt?: QuizAttempt;
}

export default function QuizzesView() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState<QuizWithAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuizzes();

    // Subscribe to real-time changes for quizzes
    const quizzesChannel = supabase
      .channel('quizzes_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'quizzes'
        },
        () => {
          fetchQuizzes();
        }
      )
      .subscribe();

    // Subscribe to real-time changes for quiz attempts
    const attemptsChannel = supabase
      .channel('quiz_attempts_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'quiz_attempts',
          filter: `student_id=eq.${user?.id}`
        },
        () => {
          fetchQuizzes();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(quizzesChannel);
      supabase.removeChannel(attemptsChannel);
    };
  }, [user]);

  const fetchQuizzes = async () => {
    if (!user) return;

    const { data: quizzesData } = await supabase
      .from('quizzes')
      .select('*')
      .order('created_at', { ascending: false });

    const { data: attemptsData } = await supabase
      .from('quiz_attempts')
      .select('*')
      .eq('student_id', user.id);

    const quizzesWithAttempts = (quizzesData || []).map(quiz => ({
      ...quiz,
      attempt: (attemptsData || []).find(a => a.quiz_id === quiz.id)
    }));

    setQuizzes(quizzesWithAttempts);
    setLoading(false);
  };

  if (loading) {
    return <div className="text-center py-8">Loading quizzes...</div>;
  }

  return (
    <div className="space-y-4">
      {quizzes.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No quizzes available yet
          </CardContent>
        </Card>
      ) : (
        <div className="grid xl:grid-cols-2 gap-4">
          {quizzes.map((quiz) => {
            const isAttempted = !!quiz.attempt;

            return (
              <Card key={quiz.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Brain className="w-5 h-5 text-primary" />
                        {quiz.title}
                      </CardTitle>
                      {quiz.description && (
                        <CardDescription className="mt-1">{quiz.description}</CardDescription>
                      )}
                    </div>
                    {isAttempted && <CheckCircle className="w-5 h-5 text-teal flex-shrink-0 ml-2" />}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    Time Limit: {quiz.time_limit} minutes
                  </div>

                  {isAttempted ? (
                    <div className="p-3 bg-muted rounded-lg space-y-2">
                      <div className="text-sm font-semibold">Your Score</div>
                      <div className="text-2xl font-bold text-primary">
                        {quiz.attempt?.score}/{quiz.attempt?.total_questions}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Completed: {new Date(quiz.attempt?.completed_at || '').toLocaleString()}
                      </div>
                    </div>
                  ) : (
                    <Button className="w-full" onClick={() => navigate(`/quiz/${quiz.id}`)}>
                      Start Quiz
                    </Button>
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
