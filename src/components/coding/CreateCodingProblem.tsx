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
    const problemData = {
      created_by: user.id,
      unit_id: unitId === 'none' ? null : unitId,
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      difficulty: formData.get('difficulty') as string,
      input_format: formData.get('input_format') as string,
      output_format: formData.get('output_format') as string,
      constraints: formData.get('constraints') as string,
      sample_input: formData.get('sample_input') as string,
      sample_output: formData.get('sample_output') as string,
      test_cases: validTestCases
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
          <div className="grid xl:grid-cols-2 gap-4">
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
              <Label htmlFor="difficulty">Difficulty *</Label>
              <Select name="difficulty" required defaultValue="easy">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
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
              <Label htmlFor="input_format">Input Format *</Label>
              <Textarea
                id="input_format"
                name="input_format"
                placeholder="Describe the input format..."
                rows={3}
                required
              />
            </div>

            <div>
              <Label htmlFor="output_format">Output Format *</Label>
              <Textarea
                id="output_format"
                name="output_format"
                placeholder="Describe the output format..."
                rows={3}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="constraints">Constraints</Label>
            <Textarea
              id="constraints"
              name="constraints"
              placeholder="e.g., 1 <= n <= 1000"
              rows={2}
            />
          </div>

          <div className="grid xl:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="sample_input">Sample Input *</Label>
              <Textarea
                id="sample_input"
                name="sample_input"
                placeholder="Example input..."
                rows={3}
                required
              />
            </div>

            <div>
              <Label htmlFor="sample_output">Sample Output *</Label>
              <Textarea
                id="sample_output"
                name="sample_output"
                placeholder="Expected output..."
                rows={3}
                required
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
