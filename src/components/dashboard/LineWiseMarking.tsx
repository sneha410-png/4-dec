import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import type { LineMark, LineMarksData } from '@/types/types';

interface LineWiseMarkingProps {
  studentAnswer: string;
  teacherAnswer: string | null;
  maxMarks: number;
  currentLineMarks?: LineMarksData | null;
  onMarksChange: (lineMarks: LineMarksData, totalMarks: number) => void;
}

export default function LineWiseMarking({
  studentAnswer,
  teacherAnswer,
  maxMarks,
  currentLineMarks,
  onMarksChange
}: LineWiseMarkingProps) {
  const studentLines = studentAnswer.split('\n').filter(line => line.trim());
  const teacherLines = teacherAnswer?.split('\n').filter(line => line.trim()) || [];
  
  const [lineMarks, setLineMarks] = useState<LineMark[]>([]);
  const [marksPerLine, setMarksPerLine] = useState<number>(0);

  useEffect(() => {
    if (currentLineMarks && currentLineMarks.lines.length > 0) {
      setLineMarks(currentLineMarks.lines);
    } else {
      // Initialize with default marks distribution
      const defaultMarksPerLine = studentLines.length > 0 ? Math.floor(maxMarks / studentLines.length) : 0;
      setMarksPerLine(defaultMarksPerLine);
      
      const initialMarks: LineMark[] = studentLines.map((_, index) => ({
        line: index + 1,
        marks: 0,
        maxMarks: defaultMarksPerLine,
        feedback: ''
      }));
      setLineMarks(initialMarks);
    }
  }, [studentAnswer, maxMarks, currentLineMarks]);

  useEffect(() => {
    const totalMarks = lineMarks.reduce((sum, mark) => sum + mark.marks, 0);
    const totalMaxMarks = lineMarks.reduce((sum, mark) => sum + mark.maxMarks, 0);
    
    const lineMarksData: LineMarksData = {
      lines: lineMarks,
      totalMarks,
      maxMarks: totalMaxMarks
    };
    
    onMarksChange(lineMarksData, totalMarks);
  }, [lineMarks, onMarksChange]);

  const updateLineMark = (lineIndex: number, field: keyof LineMark, value: number | string) => {
    setLineMarks(prev => {
      const updated = [...prev];
      if (field === 'marks' || field === 'maxMarks') {
        updated[lineIndex] = { ...updated[lineIndex], [field]: Number(value) };
      } else {
        updated[lineIndex] = { ...updated[lineIndex], [field]: value };
      }
      return updated;
    });
  };

  const distributeMarksEvenly = () => {
    const marksPerLine = studentLines.length > 0 ? Math.floor(maxMarks / studentLines.length) : 0;
    const remainder = maxMarks % studentLines.length;
    
    setLineMarks(prev => prev.map((mark, index) => ({
      ...mark,
      maxMarks: marksPerLine + (index < remainder ? 1 : 0)
    })));
  };

  const calculateSimilarity = (studentLine: string, teacherLine: string): number => {
    const s1 = studentLine.toLowerCase().trim();
    const s2 = teacherLine.toLowerCase().trim();
    
    if (s1 === s2) return 100;
    
    const words1 = s1.split(/\s+/);
    const words2 = s2.split(/\s+/);
    const commonWords = words1.filter(word => words2.includes(word)).length;
    const totalWords = Math.max(words1.length, words2.length);
    
    return totalWords > 0 ? Math.round((commonWords / totalWords) * 100) : 0;
  };

  const autoGrade = () => {
    if (!teacherAnswer || teacherLines.length === 0) {
      return;
    }

    setLineMarks(prev => prev.map((mark, index) => {
      const studentLine = studentLines[index] || '';
      const teacherLine = teacherLines[index] || '';
      
      if (!teacherLine) {
        return { ...mark, marks: 0, feedback: 'No reference answer for this line' };
      }
      
      const similarity = calculateSimilarity(studentLine, teacherLine);
      const calculatedMarks = Math.round((similarity / 100) * mark.maxMarks);
      
      let feedback = '';
      if (similarity >= 90) {
        feedback = 'Excellent match';
      } else if (similarity >= 70) {
        feedback = 'Good, minor differences';
      } else if (similarity >= 50) {
        feedback = 'Partially correct';
      } else {
        feedback = 'Needs improvement';
      }
      
      return { ...mark, marks: calculatedMarks, feedback };
    }));
  };

  const totalMarks = lineMarks.reduce((sum, mark) => sum + mark.marks, 0);
  const totalMaxMarks = lineMarks.reduce((sum, mark) => sum + mark.maxMarks, 0);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Line-wise Marking</CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="outline">
                Total: {totalMarks} / {totalMaxMarks}
              </Badge>
              {teacherAnswer && (
                <Button size="sm" variant="secondary" onClick={autoGrade}>
                  Auto Grade
                </Button>
              )}
              <Button size="sm" variant="outline" onClick={distributeMarksEvenly}>
                Distribute Evenly
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {studentLines.map((line, index) => {
            const mark = lineMarks[index];
            if (!mark) return null;
            
            const teacherLine = teacherLines[index];
            const similarity = teacherLine ? calculateSimilarity(line, teacherLine) : null;
            
            return (
              <div key={index} className="space-y-2 p-4 border rounded-lg">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">Line {index + 1}</Badge>
                      {similarity !== null && (
                        <Badge variant={similarity >= 70 ? 'default' : 'destructive'}>
                          {similarity}% match
                        </Badge>
                      )}
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Student Answer:</p>
                      <p className="text-sm bg-muted p-2 rounded">{line}</p>
                    </div>
                    {teacherLine && (
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-primary">Reference Answer:</p>
                        <p className="text-sm bg-primary/5 p-2 rounded border border-primary/20">{teacherLine}</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-2 min-w-[200px]">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-xs">Marks</Label>
                        <Input
                          type="number"
                          min="0"
                          max={mark.maxMarks}
                          value={mark.marks}
                          onChange={(e) => updateLineMark(index, 'marks', e.target.value)}
                          className="h-8"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Max</Label>
                        <Input
                          type="number"
                          min="0"
                          value={mark.maxMarks}
                          onChange={(e) => updateLineMark(index, 'maxMarks', e.target.value)}
                          className="h-8"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Feedback</Label>
                      <Textarea
                        value={mark.feedback || ''}
                        onChange={(e) => updateLineMark(index, 'feedback', e.target.value)}
                        placeholder="Optional feedback..."
                        className="min-h-[60px] text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          
          <Separator />
          
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <div className="space-y-1">
              <p className="text-sm font-medium">Total Marks Assigned</p>
              <p className="text-xs text-muted-foreground">
                {totalMarks} out of {totalMaxMarks} marks distributed
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold">{totalMarks} / {maxMarks}</p>
              <p className="text-xs text-muted-foreground">
                {maxMarks > 0 ? Math.round((totalMarks / maxMarks) * 100) : 0}%
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
