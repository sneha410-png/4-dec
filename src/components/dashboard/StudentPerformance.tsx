import { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trophy, Target, BookOpen, Code, TrendingUp } from 'lucide-react';
import type { Profile } from '@/types/types';

interface StudentStats {
  studentId: string;
  studentName: string;
  totalSubmissions: number;
  gradedSubmissions: number;
  averageGrade: number;
  quizAttempts: number;
  averageQuizScore: number;
  codingSubmissions: number;
  overallPerformance: number;
}

export default function StudentPerformance() {
  const [students, setStudents] = useState<Profile[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string>('all');
  const [stats, setStats] = useState<StudentStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (students.length > 0) {
      fetchPerformanceData();
    }
  }, [students, selectedStudent]);

  const fetchStudents = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'student')
      .order('full_name', { ascending: true });

    setStudents(Array.isArray(data) ? data : []);
  };

  const fetchPerformanceData = async () => {
    const studentsToAnalyze = selectedStudent === 'all' 
      ? students 
      : students.filter(s => s.id === selectedStudent);

    const statsPromises = studentsToAnalyze.map(async (student) => {
      const { data: submissions } = await supabase
        .from('submissions')
        .select('*')
        .eq('student_id', student.id);

      const { data: quizAttempts } = await supabase
        .from('quiz_attempts')
        .select('*')
        .eq('student_id', student.id);

      const { data: codingSubmissions } = await supabase
        .from('coding_submissions')
        .select('*')
        .eq('student_id', student.id);

      const submissionsArray = Array.isArray(submissions) ? submissions : [];
      const quizAttemptsArray = Array.isArray(quizAttempts) ? quizAttempts : [];
      const codingSubmissionsArray = Array.isArray(codingSubmissions) ? codingSubmissions : [];

      const gradedSubmissions = submissionsArray.filter(s => s.marks !== null);
      const avgGrade = gradedSubmissions.length > 0
        ? gradedSubmissions.reduce((sum, s) => sum + ((s.marks / s.max_marks) * 100), 0) / gradedSubmissions.length
        : 0;

      const avgQuizScore = quizAttemptsArray.length > 0
        ? quizAttemptsArray.reduce((sum, a) => sum + ((a.score / a.total_questions) * 100), 0) / quizAttemptsArray.length
        : 0;

      const overallPerformance = (avgGrade + avgQuizScore) / 2;

      return {
        studentId: student.id,
        studentName: student.full_name || student.username,
        totalSubmissions: submissionsArray.length,
        gradedSubmissions: gradedSubmissions.length,
        averageGrade: avgGrade,
        quizAttempts: quizAttemptsArray.length,
        averageQuizScore: avgQuizScore,
        codingSubmissions: codingSubmissionsArray.length,
        overallPerformance: overallPerformance
      };
    });

    const results = await Promise.all(statsPromises);
    setStats(results.sort((a, b) => b.overallPerformance - a.overallPerformance));
    setLoading(false);
  };

  if (loading) {
    return <div className="text-center py-8">Loading student performance data...</div>;
  }

  const overallStats = {
    totalStudents: students.length,
    activeStudents: stats.filter(s => s.totalSubmissions > 0 || s.quizAttempts > 0).length,
    averageGrade: stats.length > 0 ? stats.reduce((sum, s) => sum + s.averageGrade, 0) / stats.length : 0,
    averageQuizScore: stats.length > 0 ? stats.reduce((sum, s) => sum + s.averageQuizScore, 0) / stats.length : 0
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Student Performance</h2>
        <Select value={selectedStudent} onValueChange={setSelectedStudent}>
          <SelectTrigger className="w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Students</SelectItem>
            {students.map(student => (
              <SelectItem key={student.id} value={student.id}>
                {student.full_name || student.username}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selectedStudent === 'all' && (
        <div className="grid xl:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overallStats.totalStudents}</div>
              <p className="text-xs text-muted-foreground">
                {overallStats.activeStudents} active
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Class Average Grade</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overallStats.averageGrade.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">
                Assignment performance
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Class Quiz Average</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overallStats.averageQuizScore.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">
                Quiz performance
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Engagement Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {overallStats.totalStudents > 0 
                  ? ((overallStats.activeStudents / overallStats.totalStudents) * 100).toFixed(0)
                  : 0}%
              </div>
              <p className="text-xs text-muted-foreground">
                Active participation
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>
            {selectedStudent === 'all' ? 'Student Rankings' : 'Student Details'}
          </CardTitle>
          <CardDescription>
            {selectedStudent === 'all' 
              ? 'Ranked by overall performance' 
              : 'Detailed performance metrics'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {stats.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No student data available</p>
          ) : (
            <div className="space-y-4">
              {stats.map((student, index) => (
                <Card key={student.studentId}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        {selectedStudent === 'all' && (
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center font-bold">
                            {index + 1}
                          </div>
                        )}
                        <div>
                          <div className="font-semibold">{student.studentName}</div>
                          <div className="text-sm text-muted-foreground">
                            Overall: {student.overallPerformance.toFixed(1)}%
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {student.overallPerformance >= 80 && <Trophy className="w-5 h-5 text-yellow" />}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                      <div className="space-y-1">
                        <div className="text-xs text-muted-foreground">Assignments</div>
                        <div className="font-semibold">{student.totalSubmissions} submitted</div>
                        <div className="text-sm text-muted-foreground">
                          {student.gradedSubmissions} graded
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="text-xs text-muted-foreground">Avg Grade</div>
                        <div className="font-semibold text-lg">
                          {student.averageGrade.toFixed(1)}%
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="text-xs text-muted-foreground">Quiz Score</div>
                        <div className="font-semibold text-lg">
                          {student.averageQuizScore.toFixed(1)}%
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {student.quizAttempts} attempts
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="text-xs text-muted-foreground">Coding</div>
                        <div className="font-semibold">
                          {student.codingSubmissions} submissions
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
