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
import { Plus, Trash2, Loader2, PlusCircle } from 'lucide-react';
import { useAuth } from 'miaoda-auth-react';
import { useToast } from '@/hooks/use-toast';
import { useUnit } from '@/contexts/UnitContext';
import type { Quiz, QuizQuestion, Profile } from '@/types/types';

export default function QuizzesManage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { language, unit } = useUnit();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [questionCounts, setQuestionCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [questionsDialogOpen, setQuestionsDialogOpen] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [teacherProfile, setTeacherProfile] = useState<Profile | null>(null);

  useEffect(() => {
    fetchQuizzes();
    fetchTeacherProfile();

    // Subscribe to real-time changes
    const channel = supabase
      .channel('quizzes_manage_changes')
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

  const fetchQuizzes = async () => {
    const { data } = await supabase
      .from('quizzes')
      .select('*')
      .order('created_at', { ascending: false });

    const quizList = Array.isArray(data) ? data : [];
    setQuizzes(quizList);

    const counts: Record<string, number> = {};
    for (const quiz of quizList) {
      const { count } = await supabase
        .from('quiz_questions')
        .select('*', { count: 'exact', head: true })
        .eq('quiz_id', quiz.id);
      counts[quiz.id] = count || 0;
    }
    setQuestionCounts(counts);
    setLoading(false);
  };

  const createAnnouncement = async (contentType: string, title: string, language: string, unit: number) => {
    if (!user || !teacherProfile) return;

    const teacherName = teacherProfile.full_name || teacherProfile.username || 'A teacher';
    const message = `🧠 New ${contentType} posted by ${teacherName}: "${title}" for ${language} - Unit ${unit}`;

    await supabase.from('announcements').insert({
      title: `New ${contentType} Available`,
      content: message,
      posted_by: user.id,
      recipient_type: 'students'
    });
  };

  const fetchQuestions = async (quizId: string) => {
    const { data } = await supabase
      .from('quiz_questions')
      .select('*')
      .eq('quiz_id', quizId)
      .order('order_num', { ascending: true });

    setQuestions(Array.isArray(data) ? data : []);
    
    const { count } = await supabase
      .from('quiz_questions')
      .select('*', { count: 'exact', head: true })
      .eq('quiz_id', quizId);
    setQuestionCounts(prev => ({ ...prev, [quizId]: count || 0 }));
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;

    setCreating(true);
    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const timeLimit = parseInt(formData.get('timeLimit') as string);

    const { error } = await supabase.from('quizzes').insert({
      title,
      description,
      time_limit: timeLimit,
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
        description: 'Quiz created successfully'
      });
      
      // Create announcement for students
      await createAnnouncement('Quiz', title, language, unit);
      
      setDialogOpen(false);
      fetchQuizzes();
      (e.target as HTMLFormElement).reset();
    }

    setCreating(false);
  };

  const handleAddQuestion = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedQuiz) return;

    const formData = new FormData(e.currentTarget);
    const question = formData.get('question') as string;
    const optionA = formData.get('optionA') as string;
    const optionB = formData.get('optionB') as string;
    const optionC = formData.get('optionC') as string;
    const optionD = formData.get('optionD') as string;
    const correctAnswer = formData.get('correctAnswer') as string;

    const { error } = await supabase.from('quiz_questions').insert({
      quiz_id: selectedQuiz.id,
      question,
      option_a: optionA,
      option_b: optionB,
      option_c: optionC,
      option_d: optionD,
      correct_answer: correctAnswer,
      order_num: questions.length + 1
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
        description: 'Question added successfully'
      });
      fetchQuestions(selectedQuiz.id);
      (e.target as HTMLFormElement).reset();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('quizzes').delete().eq('id', id);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Success',
        description: 'Quiz deleted successfully'
      });
      fetchQuizzes();
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading quizzes...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Manage Quizzes</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Quiz
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Quiz</DialogTitle>
              <DialogDescription>Add a new quiz for students</DialogDescription>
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
                <Label htmlFor="timeLimit">Time Limit (minutes)</Label>
                <Input id="timeLimit" name="timeLimit" type="number" min="1" required disabled={creating} />
              </div>
              <Button type="submit" className="w-full" disabled={creating}>
                {creating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {quizzes.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No quizzes created yet
          </CardContent>
        </Card>
      ) : (
        <div className="grid xl:grid-cols-2 gap-4">
          {quizzes.map((quiz) => (
            <Card key={quiz.id}>
              <CardHeader>
                <CardTitle>{quiz.title}</CardTitle>
                {quiz.description && <CardDescription>{quiz.description}</CardDescription>}
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <span className="font-semibold">Time Limit:</span> {quiz.time_limit} minutes
                  </div>
                  <div className="bg-primary/10 text-primary px-3 py-1 rounded-full font-semibold">
                    {questionCounts[quiz.id] || 0} Questions
                  </div>
                </div>
                <div className="flex gap-2">
                  <Dialog onOpenChange={(open) => {
                    if (open) {
                      setSelectedQuiz(quiz);
                      fetchQuestions(quiz.id);
                    }
                    setQuestionsDialogOpen(open);
                  }}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline" className="flex-1">
                        <PlusCircle className="w-4 h-4 mr-2" />
                        Manage Questions
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Questions for {quiz.title}</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <form onSubmit={handleAddQuestion} className="space-y-3 p-4 border rounded-lg">
                          <h3 className="font-semibold">Add New Question</h3>
                          <div className="space-y-2">
                            <Label htmlFor="question">Question</Label>
                            <Textarea id="question" name="question" required />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                              <Label htmlFor="optionA">Option A</Label>
                              <Input id="optionA" name="optionA" required />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="optionB">Option B</Label>
                              <Input id="optionB" name="optionB" required />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="optionC">Option C</Label>
                              <Input id="optionC" name="optionC" required />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="optionD">Option D</Label>
                              <Input id="optionD" name="optionD" required />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="correctAnswer">Correct Answer</Label>
                            <Select name="correctAnswer" required>
                              <SelectTrigger>
                                <SelectValue placeholder="Select correct answer" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="A">A</SelectItem>
                                <SelectItem value="B">B</SelectItem>
                                <SelectItem value="C">C</SelectItem>
                                <SelectItem value="D">D</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <Button type="submit" className="w-full">Add Question</Button>
                        </form>

                        <div className="space-y-3">
                          <h3 className="font-semibold">Existing Questions ({questions.length})</h3>
                          {questions.map((q, idx) => (
                            <Card key={q.id}>
                              <CardHeader>
                                <CardTitle className="text-sm">Question {idx + 1}</CardTitle>
                                <CardDescription>{q.question}</CardDescription>
                              </CardHeader>
                              <CardContent className="text-sm space-y-1">
                                <div>A: {q.option_a}</div>
                                <div>B: {q.option_b}</div>
                                <div>C: {q.option_c}</div>
                                <div>D: {q.option_d}</div>
                                <div className="font-semibold text-teal mt-2">Correct: {q.correct_answer}</div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Quiz</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete this quiz? This action cannot be undone. 
                          All questions and student attempts for this quiz will also be deleted.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(quiz.id)}>
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
