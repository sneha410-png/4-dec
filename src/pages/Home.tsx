import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, FileText, Brain, Code, MessageSquare, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/db/supabase';
import { useToast } from '@/hooks/use-toast';

export default function Home() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleFeedbackSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const rating = parseInt(formData.get('rating') as string);
    const feedbackText = formData.get('feedback') as string;
    const suggestions = formData.get('suggestions') as string;

    const { error } = await supabase.from('feedback').insert({
      name,
      email,
      rating,
      feedback_text: feedbackText,
      suggestions
    });

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to submit feedback',
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Success',
        description: 'Thank you for your feedback!'
      });
      setFeedbackOpen(false);
      (e.target as HTMLFormElement).reset();
    }

    setSubmitting(false);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 xl:py-32 px-4 overflow-hidden">
        <div className="absolute inset-0 gradient-bg opacity-10"></div>
        <div className="container mx-auto relative z-10">
          <div className="grid xl:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h1 className="text-4xl xl:text-6xl font-bold leading-tight">
                Study. Practice. Grow —{' '}
                <span className="gradient-text">All in One Place</span>
              </h1>
              <p className="text-lg xl:text-xl text-muted-foreground">
                Fusion brings together study materials, assignments, quizzes, and coding practice 
                into a unified platform designed for modern learning.
              </p>
              <div className="flex flex-col xl:flex-row gap-4">
                <Button size="lg" onClick={() => navigate('/dashboard')}>
                  Get Started
                </Button>
                <Button size="lg" variant="outline" onClick={() => {
                  document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
                }}>
                  Explore Features
                </Button>
              </div>
            </div>
            <div className="relative">
              <img
                src="https://miaoda-site-img.s3cdn.medo.dev/images/41fd8f7d-5559-4d2e-999f-29821da0db01.jpg"
                alt="Students learning with digital platform"
                className="rounded-lg shadow-2xl w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl xl:text-4xl font-bold mb-4">Everything You Need to Learn</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Comprehensive tools designed to enhance your educational experience
            </p>
          </div>
          
          <div className="grid xl:grid-cols-2 gap-6">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <BookOpen className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Study Materials</CardTitle>
                <CardDescription>
                  Access comprehensive learning resources including PDFs, videos, and notes uploaded by teachers
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-teal/10 flex items-center justify-center mb-4">
                  <FileText className="w-6 h-6 text-teal" />
                </div>
                <CardTitle>Assignments</CardTitle>
                <CardDescription>
                  Submit your work, track submission status, receive marks and detailed feedback from teachers
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center mb-4">
                  <Brain className="w-6 h-6 text-secondary" />
                </div>
                <CardTitle>MCQ Quizzes</CardTitle>
                <CardDescription>
                  Test your knowledge with timed multiple-choice quizzes and get instant results with answer explanations
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <Code className="w-6 h-6 text-accent" />
                </div>
                <CardTitle>Coding Practice</CardTitle>
                <CardDescription>
                  Solve LeetCode-style problems with multi-language support and real-time code execution
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl xl:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-lg text-muted-foreground">Simple steps to start your learning journey</p>
          </div>
          
          <div className="grid xl:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto">
                1
              </div>
              <h3 className="text-xl font-semibold">Sign Up</h3>
              <p className="text-muted-foreground">
                Create your account as a student or teacher in seconds
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-teal text-teal-foreground flex items-center justify-center text-2xl font-bold mx-auto">
                2
              </div>
              <h3 className="text-xl font-semibold">Learn & Practice</h3>
              <p className="text-muted-foreground">
                Access materials, complete assignments, and solve coding problems
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center text-2xl font-bold mx-auto">
                3
              </div>
              <h3 className="text-xl font-semibold">Submit & Improve</h3>
              <p className="text-muted-foreground">
                Get feedback, track progress, and continuously improve your skills
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl xl:text-4xl font-bold mb-4">What Our Users Say</h2>
            <p className="text-lg text-muted-foreground">Hear from students and teachers using Fusion</p>
          </div>
          
          <div className="grid xl:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-1 mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow text-yellow" />
                  ))}
                </div>
                <CardTitle className="text-lg">Amazing Platform!</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Fusion has transformed how I manage my coursework. Everything I need is in one place!
                </p>
                <p className="font-semibold">Sarah Johnson</p>
                <p className="text-sm text-muted-foreground">Computer Science Student</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-1 mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow text-yellow" />
                  ))}
                </div>
                <CardTitle className="text-lg">Perfect for Teaching</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  As a teacher, I love how easy it is to create assignments and track student progress.
                </p>
                <p className="font-semibold">Michael Chen</p>
                <p className="text-sm text-muted-foreground">Mathematics Teacher</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-1 mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow text-yellow" />
                  ))}
                </div>
                <CardTitle className="text-lg">Great Coding Practice</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  The coding problems and instant feedback have really helped improve my programming skills.
                </p>
                <p className="font-semibold">Emily Rodriguez</p>
                <p className="text-sm text-muted-foreground">Engineering Student</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="p-12 text-center">
              <h2 className="text-3xl xl:text-4xl font-bold mb-4">Ready to Start Learning?</h2>
              <p className="text-lg mb-8 opacity-90">
                Join thousands of students and teachers already using Fusion
              </p>
              <div className="flex flex-col xl:flex-row gap-4 justify-center">
                <Button size="lg" variant="secondary" onClick={() => navigate('/dashboard')}>
                  Get Started Now
                </Button>
                <Dialog open={feedbackOpen} onOpenChange={setFeedbackOpen}>
                  <DialogTrigger asChild>
                    <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                      <MessageSquare className="mr-2 h-5 w-5" />
                      Give Feedback
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Share Your Feedback</DialogTitle>
                      <DialogDescription>
                        Help us improve Fusion by sharing your thoughts and suggestions
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" name="name" required disabled={submitting} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" name="email" type="email" required disabled={submitting} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="rating">Rating (1-5)</Label>
                        <Input id="rating" name="rating" type="number" min="1" max="5" required disabled={submitting} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="feedback">Feedback</Label>
                        <Textarea id="feedback" name="feedback" required disabled={submitting} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="suggestions">Suggestions (Optional)</Label>
                        <Textarea id="suggestions" name="suggestions" disabled={submitting} />
                      </div>
                      <Button type="submit" className="w-full" disabled={submitting}>
                        Submit Feedback
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
