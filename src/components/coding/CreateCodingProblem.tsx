import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from 'miaoda-auth-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/db/supabase';
import { Plus, Trash2, Code } from 'lucide-react';
import type { Unit } from '@/types/types';

interface TestCase {
  input: string;
  output: string;
}

export default function CreateCodingProblem() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [units, setUnits] = useState<Unit[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [testCases, setTestCases] = useState<TestCase[]>([
    { input: '', output: '' }
  ]);
  const [solutionLanguage, setSolutionLanguage] = useState<'javascript' | 'python' | 'cpp' | 'java' | 'kotlin' | 'csharp'>('javascript');
  const [solution, setSolution] = useState('');

  useEffect(() => {
    fetchUnits();
  }, [user]);

  const fetchUnits = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('units')
      .select('*')
      .eq('teacher_id', user.id)
      .order('name', { ascending: true });

    setUnits(Array.isArray(data) ? data : []);
  };

  const addTestCase = () => {
    setTestCases([...testCases, { input: '', output: '' }]);
  };

  const removeTestCase = (index: number) => {
    if (testCases.length === 1) {
      toast({
        title: 'Error',
        description: 'At least one test case is required',
        variant: 'destructive'
      });
      return;
    }
    setTestCases(testCases.filter((_, i) => i !== index));
  };

  const updateTestCase = (index: number, field: 'input' | 'output', value: string) => {
    const updated = [...testCases];
    updated[index][field] = value;
    setTestCases(updated);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;

    const formData = new FormData(e.currentTarget);
    
    const validTestCases = testCases.filter(tc => tc.input.trim() && tc.output.trim());
    if (validTestCases.length === 0) {
      toast({
        title: 'Error',
        description: 'Please add at least one valid test case',
        variant: 'destructive'
      });
      return;
    }

    setSubmitting(true);

    const unitId = formData.get('unit_id') as string;
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const input = formData.get('input') as string;
    const output = formData.get('output') as string;

    const problemData = {
      created_by: user.id,
      unit_id: unitId === 'none' ? null : unitId,
      title,
      description,
      difficulty: 'medium',
      input_format: input,
      output_format: output,
      constraints: '',
      sample_input: validTestCases[0].input,
      sample_output: validTestCases[0].output,
      test_cases: validTestCases,
      solution: solution.trim() || null,
      solution_language: solution.trim() ? solutionLanguage : null
    };

    const { error } = await supabase
      .from('coding_problems')
      .insert(problemData);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Success',
        description: 'Coding problem created successfully'
      });
      (e.target as HTMLFormElement).reset();
      setTestCases([{ input: '', output: '' }]);
      setSolution('');
    }

    setSubmitting(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Code className="w-5 h-5" />
          Create Coding Problem
        </CardTitle>
        <CardDescription>
          Create a LeetCode-style coding problem with test cases for students
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="title">Problem Title *</Label>
            <Input
              id="title"
              name="title"
              placeholder="e.g., Two Sum"
              required
            />
          </div>

          <div>
            <Label htmlFor="unit_id">Unit/Subject</Label>
            <Select name="unit_id" defaultValue="none">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No Unit (General)</SelectItem>
                {units.map((unit) => (
                  <SelectItem key={unit.id} value={unit.id}>
                    {unit.name} ({unit.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="description">Problem Description *</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Describe the problem clearly..."
              rows={4}
              required
            />
          </div>

          <div className="grid xl:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="input">Input Format</Label>
              <Textarea
                id="input"
                name="input"
                placeholder="Describe the input format..."
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="output">Output Format</Label>
              <Textarea
                id="output"
                name="output"
                placeholder="Describe the output format..."
                rows={3}
              />
            </div>
          </div>

          <div className="space-y-4 border-t pt-4">
            <div>
              <Label className="text-base font-semibold">Reference Solution (Optional)</Label>
              <p className="text-sm text-muted-foreground mb-3">
                Provide a reference solution to help with automated grading and feedback
              </p>
            </div>

            <div>
              <Label htmlFor="solution_language">Solution Language</Label>
              <Select value={solutionLanguage} onValueChange={(val) => setSolutionLanguage(val as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="javascript">JavaScript</SelectItem>
                  <SelectItem value="python">Python</SelectItem>
                  <SelectItem value="cpp">C++</SelectItem>
                  <SelectItem value="java">Java</SelectItem>
                  <SelectItem value="kotlin">Kotlin</SelectItem>
                  <SelectItem value="csharp">C#</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="solution">Solution Code</Label>
              <Textarea
                id="solution"
                value={solution}
                onChange={(e) => setSolution(e.target.value)}
                placeholder="Write your reference solution here..."
                className="font-mono text-sm"
                rows={10}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Test Cases *</Label>
              <Button type="button" variant="outline" size="sm" onClick={addTestCase}>
                <Plus className="w-4 h-4 mr-2" />
                Add Test Case
              </Button>
            </div>

            {testCases.map((testCase, index) => (
              <Card key={index} className="p-4">
                <div className="flex items-start gap-4">
                  <div className="flex-1 space-y-3">
                    <div>
                      <Label>Test Case {index + 1} - Input</Label>
                      <Textarea
                        value={testCase.input}
                        onChange={(e) => updateTestCase(index, 'input', e.target.value)}
                        placeholder="Input for this test case..."
                        rows={2}
                      />
                    </div>
                    <div>
                      <Label>Test Case {index + 1} - Expected Output</Label>
                      <Textarea
                        value={testCase.output}
                        onChange={(e) => updateTestCase(index, 'output', e.target.value)}
                        placeholder="Expected output..."
                        rows={2}
                      />
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeTestCase(index)}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? 'Creating...' : 'Create Problem'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
