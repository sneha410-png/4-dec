import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Code2, TrendingUp, Award, BookOpen, Target } from 'lucide-react';
import { codeMasterApi } from '@/db/api';
import type { CodeProblem, ProblemAssignment } from '@/types/types';
import { useAuth } from 'miaoda-auth-react';

export default function ProblemList() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [problems, setProblems] = useState<CodeProblem[]>([]);
  const [filteredProblems, setFilteredProblems] = useState<CodeProblem[]>([]);
  const [assignedProblems, setAssignedProblems] = useState<ProblemAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [categories, setCategories] = useState<string[]>([]);
  const [userStats, setUserStats] = useState<any>(null);
  const [solvedProblems, setSolvedProblems] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchProblems();
    fetchCategories();
    if (user) {
      fetchUserStats();
      fetchSolvedProblems();
      fetchAssignedProblems();
    }
  }, [user]);

  useEffect(() => {
    filterProblems();
  }, [problems, difficultyFilter, categoryFilter]);

  const fetchProblems = async () => {
    try {
      const data = await codeMasterApi.getProblems();
      setProblems(data);
      setFilteredProblems(data);
    } catch (error) {
      console.error('Error fetching problems:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const cats = await codeMasterApi.getCategories();
      setCategories(cats);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchUserStats = async () => {
    if (!user) return;
    try {
      const stats = await codeMasterApi.getUserStats(user.id);
      setUserStats(stats);
    } catch (error) {
      console.error('Error fetching user stats:', error);
    }
  };

  const fetchSolvedProblems = async () => {
    if (!user) return;
    try {
      const submissions = await codeMasterApi.getAllUserSubmissions(user.id);
      const solved = new Set(
        submissions
          .filter((s: any) => s.status === 'Accepted')
          .map((s: any) => s.problem_id)
      );
      setSolvedProblems(solved);
    } catch (error) {
      console.error('Error fetching solved problems:', error);
    }
  };

  const fetchAssignedProblems = async () => {
    if (!user) return;
    try {
      const assignments = await codeMasterApi.getStudentAssignments(user.id);
      setAssignedProblems(assignments);
    } catch (error) {
      console.error('Error fetching assigned problems:', error);
    }
  };

  const filterProblems = () => {
    let filtered = [...problems];

    if (difficultyFilter !== 'all') {
      filtered = filtered.filter(p => p.difficulty === difficultyFilter);
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(p => p.category === categoryFilter);
    }

    setFilteredProblems(filtered);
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline">Pending</Badge>;
      case 'submitted':
        return <Badge variant="secondary">Submitted</Badge>;
      case 'completed':
        return <Badge className="bg-green-600">Completed</Badge>;
      default:
        return null;
    }
  };

  const handleProblemClick = (problemId: string) => {
    navigate(`/codemaster/problem/${problemId}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Code2 className="w-12 h-12 mx-auto mb-4 animate-pulse text-primary" />
          <p className="text-muted-foreground">Loading problems...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Code2 className="w-8 h-8 text-primary" />
            CodeMaster Problems
          </h1>
          <p className="text-muted-foreground mt-1">
            Solve coding challenges and improve your skills
          </p>
        </div>
      </div>

      {/* User Stats */}
      {userStats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Solved</p>
                  <p className="text-2xl font-bold">{userStats.total_solved || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-secondary/10 rounded-lg">
                  <Award className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Success Rate</p>
                  <p className="text-2xl font-bold">
                    {userStats.total_submissions > 0
                      ? Math.round((userStats.total_solved / userStats.total_submissions) * 100)
                      : 0}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-accent/10 rounded-lg">
                  <Code2 className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Submissions</p>
                  <p className="text-2xl font-bold">{userStats.total_submissions || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabs for Practice and Assigned Problems */}
      <Tabs defaultValue="practice" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="practice" className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            Practice Problems
          </TabsTrigger>
          <TabsTrigger value="assigned" className="flex items-center gap-2">
            <Target className="w-4 h-4" />
            Assigned Problems ({assignedProblems.length})
          </TabsTrigger>
        </TabsList>

        {/* Practice Problems Tab */}
        <TabsContent value="practice" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Practice Problems</CardTitle>
              <p className="text-sm text-muted-foreground">
                Solve problems to practice and improve your coding skills. Scores are visible to you only.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="Difficulty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Difficulties</SelectItem>
                    <SelectItem value="Easy">Easy</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Hard">Hard</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Problems Table */}
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">Status</TableHead>
                      <TableHead className="w-16">#</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Difficulty</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProblems.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          No problems found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredProblems.map(problem => (
                        <TableRow
                          key={problem.id}
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => handleProblemClick(problem.id)}
                        >
                          <TableCell>
                            {solvedProblems.has(problem.id) ? (
                              <div className="w-6 h-6 rounded-full bg-green-600 flex items-center justify-center">
                                <span className="text-white text-xs">✓</span>
                              </div>
                            ) : (
                              <div className="w-6 h-6 rounded-full border-2 border-muted" />
                            )}
                          </TableCell>
                          <TableCell className="font-medium">{problem.problem_number}</TableCell>
                          <TableCell className="font-medium">{problem.title}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{problem.category}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getDifficultyColor(problem.difficulty)}>
                              {problem.difficulty}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleProblemClick(problem.id);
                              }}
                            >
                              Solve
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Assigned Problems Tab */}
        <TabsContent value="assigned" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Assigned Problems</CardTitle>
              <p className="text-sm text-muted-foreground">
                Problems assigned by your teacher. Your scores will be sent to the teacher.
              </p>
            </CardHeader>
            <CardContent>
              {assignedProblems.length === 0 ? (
                <div className="text-center py-12">
                  <Target className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No problems assigned yet</p>
                </div>
              ) : (
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-16">#</TableHead>
                        <TableHead>Title</TableHead>
                        <TableHead>Difficulty</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Score</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {assignedProblems.map(assignment => (
                        <TableRow
                          key={assignment.id}
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => handleProblemClick(assignment.problem_id)}
                        >
                          <TableCell className="font-medium">
                            {assignment.code_problems?.problem_number}
                          </TableCell>
                          <TableCell className="font-medium">
                            {assignment.code_problems?.title}
                          </TableCell>
                          <TableCell>
                            <Badge variant={getDifficultyColor(assignment.code_problems?.difficulty || '')}>
                              {assignment.code_problems?.difficulty}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {assignment.due_date
                              ? new Date(assignment.due_date).toLocaleDateString()
                              : 'No due date'}
                          </TableCell>
                          <TableCell>{getStatusBadge(assignment.status)}</TableCell>
                          <TableCell>
                            {assignment.score !== undefined && assignment.score !== null
                              ? `${assignment.score}%`
                              : '-'}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleProblemClick(assignment.problem_id);
                              }}
                            >
                              {assignment.status === 'completed' ? 'Review' : 'Solve'}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
