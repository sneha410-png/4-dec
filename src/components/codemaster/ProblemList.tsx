import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Code2, TrendingUp, Award } from 'lucide-react';
import { codeMasterApi } from '@/db/api';
import type { CodeProblem } from '@/types/types';
import { useAuth } from 'miaoda-auth-react';
import AssignedProblems from './AssignedProblems';

export default function ProblemList() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [problems, setProblems] = useState<CodeProblem[]>([]);
  const [filteredProblems, setFilteredProblems] = useState<CodeProblem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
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
    }
  }, [user]);

  useEffect(() => {
    filterProblems();
  }, [problems, searchTerm, difficultyFilter, categoryFilter]);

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

  const filterProblems = () => {
    let filtered = [...problems];

    if (searchTerm) {
      filtered = filtered.filter(p =>
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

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
      {/* Assigned Problems Section - Only for students */}
      {user && <AssignedProblems />}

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
        {userStats && (
          <Card className="w-64">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Solved</span>
                <span className="text-2xl font-bold text-primary">
                  {userStats.total_solved}
                </span>
              </div>
              <div className="flex gap-2 text-xs">
                <span className="text-green-600">Easy: {userStats.easy_solved}</span>
                <span className="text-yellow-600">Medium: {userStats.medium_solved}</span>
                <span className="text-red-600">Hard: {userStats.hard_solved}</span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search problems..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
              <SelectTrigger>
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
              <SelectTrigger>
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
        </CardContent>
      </Card>

      {/* Problems Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Status</TableHead>
                <TableHead className="w-20">#</TableHead>
                <TableHead>Title</TableHead>
                <TableHead className="w-32">Difficulty</TableHead>
                <TableHead className="w-40">Category</TableHead>
                <TableHead className="w-32 text-right">Acceptance</TableHead>
                <TableHead className="w-32"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProblems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No problems found
                  </TableCell>
                </TableRow>
              ) : (
                filteredProblems.map((problem) => (
                  <TableRow
                    key={problem.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleProblemClick(problem.id)}
                  >
                    <TableCell>
                      {solvedProblems.has(problem.id) && (
                        <Award className="w-5 h-5 text-green-600" />
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-muted-foreground">
                      {problem.problem_number}
                    </TableCell>
                    <TableCell className="font-medium">{problem.title}</TableCell>
                    <TableCell>
                      <Badge variant={getDifficultyColor(problem.difficulty)}>
                        {problem.difficulty}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{problem.category}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <TrendingUp className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">
                          {problem.acceptance_rate.toFixed(1)}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="ghost"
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
        </CardContent>
      </Card>

      {/* Summary */}
      <div className="text-center text-sm text-muted-foreground">
        Showing {filteredProblems.length} of {problems.length} problems
      </div>
    </div>
  );
}
