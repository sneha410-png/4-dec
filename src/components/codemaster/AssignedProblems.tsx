import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, CheckCircle2, AlertCircle, Code2 } from 'lucide-react';
import { useAuth } from 'miaoda-auth-react';
import { codeMasterApi } from '@/db/api';
import type { ProblemAssignment } from '@/types/types';

export default function AssignedProblems() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState<ProblemAssignment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchAssignments();
    }
  }, [user]);

  const fetchAssignments = async () => {
    if (!user) return;
    try {
      const data = await codeMasterApi.getStudentAssignments(user.id);
      setAssignments(data);
    } catch (error) {
      console.error('Error fetching assignments:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (assignment: ProblemAssignment) => {
    if (assignment.status === 'completed') {
      return (
        <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
          <CheckCircle2 className="w-3 h-3 mr-1" />
          Completed {assignment.score !== undefined && `(${assignment.score}/100)`}
        </Badge>
      );
    }
    if (assignment.status === 'submitted') {
      return (
        <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">
          <Clock className="w-3 h-3 mr-1" />
          Submitted {assignment.score !== undefined && `(${assignment.score}/100)`}
        </Badge>
      );
    }
    
    // Check if overdue
    if (assignment.due_date && new Date(assignment.due_date) < new Date()) {
      return (
        <Badge variant="destructive">
          <AlertCircle className="w-3 h-3 mr-1" />
          Overdue
        </Badge>
      );
    }
    
    return (
      <Badge variant="secondary">
        <Clock className="w-3 h-3 mr-1" />
        Pending
      </Badge>
    );
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy':
        return 'default';
      case 'Medium':
        return 'secondary';
      case 'Hard':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const formatDueDate = (dueDate: string) => {
    const date = new Date(dueDate);
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return `Overdue by ${Math.abs(diffDays)} day${Math.abs(diffDays) > 1 ? 's' : ''}`;
    } else if (diffDays === 0) {
      return 'Due today';
    } else if (diffDays === 1) {
      return 'Due tomorrow';
    } else {
      return `Due in ${diffDays} days`;
    }
  };

  if (loading) {
    return (
      <Card className="border-primary/50 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-primary" />
            Assigned Problems
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4 text-muted-foreground">
            Loading assignments...
          </div>
        </CardContent>
      </Card>
    );
  }

  if (assignments.length === 0) {
    return null; // Don't show the card if there are no assignments
  }

  return (
    <Card className="border-primary/50 bg-gradient-to-r from-primary/5 to-primary/10">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Code2 className="w-5 h-5 text-primary" />
          Assigned Problems
        </CardTitle>
        <CardDescription>
          Complete these problems to submit your score to the teacher
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {assignments.map((assignment) => (
            <Card key={assignment.id} className="border-2 hover:border-primary/50 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-sm text-muted-foreground">
                        #{assignment.code_problems?.problem_number}
                      </span>
                      <h3 className="font-semibold text-lg">
                        {assignment.code_problems?.title}
                      </h3>
                      <Badge variant={getDifficultyColor(assignment.code_problems?.difficulty || '')}>
                        {assignment.code_problems?.difficulty}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1">
                        <Code2 className="w-4 h-4" />
                        {assignment.code_problems?.category}
                      </span>
                      {assignment.due_date && (
                        <span className={`flex items-center gap-1 ${
                          new Date(assignment.due_date) < new Date() ? 'text-destructive' : ''
                        }`}>
                          <Clock className="w-4 h-4" />
                          {formatDueDate(assignment.due_date)}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {getStatusBadge(assignment)}
                    </div>
                  </div>
                  
                  <Button
                    onClick={() => navigate(`/codemaster/problem/${assignment.problem_id}`)}
                    variant={assignment.status === 'completed' ? 'outline' : 'default'}
                  >
                    {assignment.status === 'completed' ? 'View' : 'Solve'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
