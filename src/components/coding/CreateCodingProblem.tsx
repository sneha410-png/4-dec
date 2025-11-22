import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from 'miaoda-auth-react';
import { useUnit } from '@/contexts/UnitContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/db/supabase';
import { Plus, Trash2, Code } from 'lucide-react';

interface TestCase {
  input: string;
  output: string;
}

export default function CreateCodingProblem() {
  const { user } = useAuth();
  const { language, unit } = useUnit();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [testCases, setTestCases] = useState<TestCase[]>([
    { input: '', output: '' }
  ]);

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

    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const inputFormat = formData.get('input') as string;
    const outputFormat = formData.get('output') as string;
    const expectedOutput = formData.get('expected_output') as string;
    const allowedLanguage = formData.get('allowed_language') as string;

    const problemData = {
      created_by: user.id,
      language_category: language,
      unit: unit,
      title,
      description,
      difficulty: 'medium',
      input_format: inputFormat,
      output_format: outputFormat,
      expected_output: expectedOutput,
      constraints: '',
      sample_input: validTestCases[0].input,
      sample_output: validTestCases[0].output,
      test_cases: validTestCases,
      solution: null,
      solution_language: allowedLanguage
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
          Create Coding Problem - {language} Unit {unit}
        </CardTitle>
        <CardDescription>
          Create a coding problem with automatic marking based on expected output
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="title">Problem Title *</Label>
            <Input
              id="title"
              name="title"
              placeholder="e.g., Sum of Two Numbers"
              required
            />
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

          <div>
            <Label htmlFor="allowed_language">Allowed Programming Language *</Label>
            <Select name="allowed_language" defaultValue="c">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="c">C</SelectItem>
                <SelectItem value="cpp">C++</SelectItem>
              </SelectContent>
            </Select>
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

          <div>
            <Label htmlFor="expected_output">Expected Output (for automatic marking) *</Label>
            <Textarea
              id="expected_output"
              name="expected_output"
              placeholder="Enter the exact expected output that student's code should produce..."
              rows={4}
              required
              className="font-mono"
            />
            <p className="text-sm text-muted-foreground mt-1">
              Student submissions will be automatically marked by comparing their output with this expected output
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Sample Test Cases *</Label>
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
                      <Label>Test Case {index + 1} - Sample Input</Label>
                      <Textarea
                        value={testCase.input}
                        onChange={(e) => updateTestCase(index, 'input', e.target.value)}
                        placeholder="Sample input for this test case..."
                        rows={2}
                        className="font-mono"
                      />
                    </div>
                    <div>
                      <Label>Test Case {index + 1} - Sample Output</Label>
                      <Textarea
                        value={testCase.output}
                        onChange={(e) => updateTestCase(index, 'output', e.target.value)}
                        placeholder="Sample output for this test case..."
                        rows={2}
                        className="font-mono"
                      />
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeTestCase(index)}
                    className="mt-6"
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? 'Creating...' : 'Create Coding Problem'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
