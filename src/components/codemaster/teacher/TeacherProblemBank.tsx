import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Send, BarChart3, Download, FileSpreadsheet, FileText, GraduationCap, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from 'miaoda-auth-react';
import { codeMasterApi } from '@/db/api';
import type { CodeProblem, RubricCriterion } from '@/types/types';
import * as XLSX from 'xlsx';
import GradedSubmissions from './GradedSubmissions';
import RubricBuilder from './RubricBuilder';

export default function TeacherProblemBank() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [problems, setProblems] = useState<CodeProblem[]>([]);
  const [filteredProblems, setFilteredProblems] = useState<CodeProblem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedProblem, setSelectedProblem] = useState<CodeProblem | null>(null);
  const [studentResults, setStudentResults] = useState<any[]>([]);
  const [resultsDialogOpen, setResultsDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [problemToAssign, setProblemToAssign] = useState<CodeProblem | null>(null);
  const [rubric, setRubric] = useState<RubricCriterion[]>([]);
  const [dueDate, setDueDate] = useState('');


  useEffect(() => {
    fetchProblems();
    fetchCategories();
  }, []);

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

  const handleAssignProblem = async (problem: CodeProblem) => {
    setProblemToAssign(problem);
    setRubric([]);
    setDueDate('');
    setAssignDialogOpen(true);
  };

  const confirmAssignment = async () => {
    if (!user || !problemToAssign) return;

    try {
      const maxMarks = rubric.reduce((sum, c) => sum + c.marks, 0);
      
      await codeMasterApi.assignProblem({
        problem_id: problemToAssign.id,
        assigned_by: user.id,
        due_date: dueDate || undefined,
        rubric: rubric.length > 0 ? rubric : undefined,
        max_marks: maxMarks > 0 ? maxMarks : 100
      });

      toast({
        title: 'Success',
        description: `Problem "${problemToAssign.title}" assigned to all students${rubric.length > 0 ? ' with step-by-step marking' : ''}`
      });
      
      setAssignDialogOpen(false);
      setProblemToAssign(null);
      setRubric([]);
      setDueDate('');
    } catch (error) {
      console.error('Error assigning problem:', error);
      toast({
        title: 'Error',
        description: 'Failed to assign problem',
        variant: 'destructive'
      });
    }
  };

  const handleDeleteAssignment = async (problem: CodeProblem) => {
    if (!user) return;

    try {
      await codeMasterApi.deleteAssignment(problem.id, user.id);

      toast({
        title: 'Success',
        description: `Assignment for "${problem.title}" has been deleted`
      });

      // Refresh the problems list
      fetchProblems();
    } catch (error) {
      console.error('Error deleting assignment:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete assignment',
        variant: 'destructive'
      });
    }
  };

  const handleViewResults = async (problem: CodeProblem) => {
    setSelectedProblem(problem);
    setResultsDialogOpen(true);

    try {
      const results = await codeMasterApi.getStudentResults(problem.id);
      setStudentResults(results);
    } catch (error) {
      console.error('Error fetching results:', error);
      toast({
        title: 'Error',
        description: 'Failed to load student results',
        variant: 'destructive'
      });
    }
  };

  const exportToExcel = () => {
    if (!selectedProblem || studentResults.length === 0) return;

    const data = studentResults.map(result => ({
      'Student Name': result.profiles?.full_name || result.profiles?.username || 'Unknown',
      'Problem': selectedProblem.title,
      'Difficulty': selectedProblem.difficulty,
      'Language': result.language.toUpperCase(),
      'Status': result.status,
      'Passed Tests': `${result.passed_tests}/${result.total_tests}`,
      'Score': `${((result.passed_tests / result.total_tests) * 100).toFixed(1)}%`,
      'Execution Time': result.execution_time ? `${result.execution_time}ms` : 'N/A',
      'Memory Used': result.memory_used ? `${result.memory_used}KB` : 'N/A',
      'Submitted At': new Date(result.submitted_at).toLocaleString()
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Results');

    XLSX.writeFile(wb, `${selectedProblem.title.replace(/\s+/g, '_')}_Results.xlsx`);

    toast({
      title: 'Success',
      description: 'Results exported to Excel'
    });
  };

  const exportToPDF = () => {
    if (!selectedProblem || studentResults.length === 0) return;

    // Create a simple HTML table for printing
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${selectedProblem.title} - Student Results</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { color: #333; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; }
          .header { margin-bottom: 20px; }
          .badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; }
          .badge-easy { background-color: #d4edda; color: #155724; }
          .badge-medium { background-color: #fff3cd; color: #856404; }
          .badge-hard { background-color: #f8d7da; color: #721c24; }
          .badge-accepted { background-color: #d4edda; color: #155724; }
          .badge-error { background-color: #f8d7da; color: #721c24; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${selectedProblem.title} - Student Results</h1>
          <p><strong>Difficulty:</strong> <span class="badge badge-${selectedProblem.difficulty.toLowerCase()}">${selectedProblem.difficulty}</span></p>
          <p><strong>Category:</strong> ${selectedProblem.category}</p>
          <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Language</th>
              <th>Status</th>
              <th>Score</th>
              <th>Execution Time</th>
              <th>Submitted At</th>
            </tr>
          </thead>
          <tbody>
            ${studentResults.map(result => `
              <tr>
                <td>${result.profiles?.full_name || result.profiles?.username || 'Unknown'}</td>
                <td>${result.language.toUpperCase()}</td>
                <td><span class="badge ${result.status === 'Accepted' ? 'badge-accepted' : 'badge-error'}">${result.status}</span></td>
                <td>${result.passed_tests}/${result.total_tests} (${((result.passed_tests / result.total_tests) * 100).toFixed(1)}%)</td>
                <td>${result.execution_time ? `${result.execution_time}ms` : 'N/A'}</td>
                <td>${new Date(result.submitted_at).toLocaleString()}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();

    toast({
      title: 'Success',
      description: 'Print dialog opened'
    });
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
      case 'Accepted':
        return <Badge className="bg-green-600">Accepted</Badge>;
      case 'Wrong Answer':
        return <Badge variant="destructive">Wrong Answer</Badge>;
      case 'Runtime Error':
        return <Badge variant="destructive">Runtime Error</Badge>;
      case 'Compilation Error':
        return <Badge variant="destructive">Compilation Error</Badge>;
      case 'Time Limit Exceeded':
        return <Badge variant="secondary">TLE</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">Loading problems...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">CodeMaster Management</h1>
        <p className="text-muted-foreground mt-1">
          Manage coding problems, assign them to students, and view graded submissions
        </p>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="problems" className="space-y-4">
        <TabsList>
          <TabsTrigger value="problems">
            <FileText className="w-4 h-4 mr-2" />
            Problem Bank
          </TabsTrigger>
          <TabsTrigger value="graded">
            <GraduationCap className="w-4 h-4 mr-2" />
            Graded Submissions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="problems" className="space-y-6">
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
                <TableHead className="w-20">#</TableHead>
                <TableHead>Title</TableHead>
                <TableHead className="w-32">Difficulty</TableHead>
                <TableHead className="w-40">Category</TableHead>
                <TableHead className="w-32 text-right">Submissions</TableHead>
                <TableHead className="w-48 text-right">Actions</TableHead>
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
                filteredProblems.map((problem) => (
                  <TableRow key={problem.id}>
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
                      {problem.total_submissions}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleAssignProblem(problem)}
                        >
                          <Send className="w-4 h-4 mr-1" />
                          Assign
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleViewResults(problem)}
                        >
                          <BarChart3 className="w-4 h-4 mr-1" />
                          Results
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteAssignment(problem)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-950"
                        >
                          <Trash2 className="w-4 h-4 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Results Dialog */}
      <Dialog open={resultsDialogOpen} onOpenChange={setResultsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Student Results - {selectedProblem?.title}</span>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={exportToExcel}>
                  <FileSpreadsheet className="w-4 h-4 mr-1" />
                  Excel
                </Button>
                <Button size="sm" variant="outline" onClick={exportToPDF}>
                  <FileText className="w-4 h-4 mr-1" />
                  PDF
                </Button>
              </div>
            </DialogTitle>
          </DialogHeader>

          {studentResults.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No submissions yet
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Language</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Submitted</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {studentResults.map((result) => (
                  <TableRow key={result.id}>
                    <TableCell>
                      {result.profiles?.full_name || result.profiles?.username || 'Unknown'}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{result.language.toUpperCase()}</Badge>
                    </TableCell>
                    <TableCell>{getStatusBadge(result.status)}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-semibold">
                          {Math.round((result.passed_tests / result.total_tests) * 100)}/100
                        </span>
                        <span className="text-xs text-muted-foreground">
                          ({result.passed_tests}/{result.total_tests} tests passed)
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {result.execution_time ? `${result.execution_time}ms` : 'N/A'}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(result.submitted_at).toLocaleString('hi-IN')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DialogContent>
      </Dialog>

      {/* Summary */}
      <div className="text-center text-sm text-muted-foreground">
        Showing {filteredProblems.length} of {problems.length} problems
      </div>
        </TabsContent>

        <TabsContent value="graded">
          <GradedSubmissions />
        </TabsContent>
      </Tabs>

      {/* Assignment Dialog with Rubric Builder */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>
              Assign Problem: {problemToAssign?.title}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Due Date */}
            <div className="space-y-2">
              <Label htmlFor="dueDate">Due Date (Optional)</Label>
              <Input
                id="dueDate"
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            {/* Rubric Builder */}
            <RubricBuilder rubric={rubric} onChange={setRubric} />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirmAssignment}>
              Assign to All Students
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
