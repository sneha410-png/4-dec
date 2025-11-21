import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useAuth } from 'miaoda-auth-react';
import { useToast } from '@/hooks/use-toast';
import { Clock, CheckCircle, XCircle } from 'lucide-react';
import type { Quiz, QuizQuestion } from '@/types/types';

export default function QuizAttempt() {
  const { quizId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [hasAttempted, setHasAttempted] = useState(false);
  const [attemptResult, setAttemptResult] = useState<{ score: number; total: number } | null>(null);

  useEffect(() => {
    fetchQuizData();
  }, [quizId, user]);

  useEffect(() => {
    if (timeLeft > 0 && !hasAttempted) {
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [timeLeft, hasAttempted]);

  const fetchQuizData = async () => {
    if (!quizId || !user) return;

    const { data: quizData } = await supabase
      .from('quizzes')
      .select('*')
      .eq('id', quizId)
      .maybeSingle();

    if (!quizData) {
      toast({
        title: 'Error',
        description: 'Quiz not found',
        variant: 'destructive'
      });
      navigate('/dashboard');
      return;
    }

    const { data: existingAttempt } = await supabase
      .from('quiz_attempts')
      .select('*')
      .eq('quiz_id', quizId)
      .eq('student_id', user.id)
      .maybeSingle();

    if (existingAttempt) {
      setHasAttempted(true);
      setAttemptResult({
        score: existingAttempt.score,
        total: existingAttempt.total_questions
      });
    }

    const { data: questionsData } = await supabase
      .from('quiz_questions')
      .select('*')
      .eq('quiz_id', quizId)
      .order('id', { ascending: true });

    setQuiz(quizData);
    setQuestions(Array.isArray(questionsData) ? questionsData : []);
    setTimeLeft(quizData.time_limit_minutes * 60);
    setLoading(false);
  };

  const handleSubmit = async () => {
    if (!quiz || !user || submitting) return;

    setSubmitting(true);

    let correctCount = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.correct_answer) {
        correctCount++;
      }
    });

    const { error } = await supabase.from('quiz_attempts').insert({
      quiz_id: quiz.id,
      student_id: user.id,
      score: correctCount,
      total_questions: questions.length,
      answers: answers
    });

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
      setSubmitting(false);
    } else {
      setHasAttempted(true);
      setAttemptResult({
        score: correctCount,
        total: questions.length
      });
      toast({
        title: 'Success',
        description: `Quiz submitted! Score: ${correctCount}/${questions.length}`
      });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return <div className="container mx-auto px-4 py-8 text-center">Loading quiz...</div>;
  }

  if (!quiz) {
    return <div className="container mx-auto px-4 py-8 text-center">Quiz not found</div>;
  }

  if (hasAttempted && attemptResult) {
    const percentage = (attemptResult.score / attemptResult.total) * 100;
    
    return (
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Quiz Results</CardTitle>
            <CardDescription>{quiz.title}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center py-8">
              <div className="text-6xl font-bold text-primary mb-4">
                {percentage.toFixed(0)}%
              </div>
              <div className="text-2xl mb-2">
                {attemptResult.score} / {attemptResult.total}
              </div>
              <div className="text-muted-foreground">
                {percentage >= 80 ? 'Excellent!' : percentage >= 60 ? 'Good job!' : 'Keep practicing!'}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Answer Review</h3>
              {questions.map((q, index) => {
                const userAnswer = answers[q.id];
                const isCorrect = userAnswer === q.correct_answer;
                
                return (
                  <Card key={q.id} className={isCorrect ? 'border-green-500' : 'border-red-500'}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-base">
                          Question {index + 1}: {q.question}
                        </CardTitle>
                        {isCorrect ? (
                          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="grid grid-cols-1 gap-2">
                        {['A', 'B', 'C', 'D'].map(option => {
                          const optionText = q[`option_${option.toLowerCase()}` as keyof QuizQuestion] as string;
                          const isUserAnswer = userAnswer === option;
                          const isCorrectAnswer = q.correct_answer === option;
                          
                          return (
                            <div
                              key={option}
                              className={`p-2 rounded ${
                                isCorrectAnswer
                                  ? 'bg-green-100 dark:bg-green-900/20 border border-green-500'
                                  : isUserAnswer
                                  ? 'bg-red-100 dark:bg-red-900/20 border border-red-500'
                                  : 'bg-muted'
                              }`}
                            >
                              <span className="font-semibold">{option}.</span> {optionText}
                              {isCorrectAnswer && <span className="ml-2 text-green-600 dark:text-green-400">✓ Correct</span>}
                              {isUserAnswer && !isCorrectAnswer && <span className="ml-2 text-red-600 dark:text-red-400">✗ Your answer</span>}
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <Button onClick={() => navigate('/dashboard')} className="w-full">
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">{quiz.title}</CardTitle>
              <CardDescription>{quiz.description}</CardDescription>
            </div>
            <div className="flex items-center gap-2 text-lg font-semibold">
              <Clock className="w-5 h-5" />
              <span className={timeLeft < 60 ? 'text-red-500' : ''}>
                {formatTime(timeLeft)}
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {questions.map((question, index) => (
            <Card key={question.id}>
              <CardHeader>
                <CardTitle className="text-base">
                  Question {index + 1}: {question.question}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={answers[question.id] || ''}
                  onValueChange={(value) => setAnswers(prev => ({ ...prev, [question.id]: value }))}
                >
                  {['A', 'B', 'C', 'D'].map(option => (
                    <div key={option} className="flex items-center space-x-2 p-2 rounded hover:bg-muted">
                      <RadioGroupItem value={option} id={`${question.id}-${option}`} />
                      <Label htmlFor={`${question.id}-${option}`} className="flex-1 cursor-pointer">
                        <span className="font-semibold">{option}.</span>{' '}
                        {question[`option_${option.toLowerCase()}` as keyof QuizQuestion] as string}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </CardContent>
            </Card>
          ))}

          <div className="flex gap-4">
            <Button
              onClick={handleSubmit}
              disabled={submitting || Object.keys(answers).length !== questions.length}
              className="flex-1"
            >
              {submitting ? 'Submitting...' : 'Submit Quiz'}
            </Button>
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              Cancel
            </Button>
          </div>

          {Object.keys(answers).length !== questions.length && (
            <p className="text-sm text-muted-foreground text-center">
              Please answer all questions before submitting ({Object.keys(answers).length}/{questions.length} answered)
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
