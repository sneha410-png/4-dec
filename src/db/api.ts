import { supabase } from './supabase';
import type { AssignedProblem, StudentScore } from '@/types/types';

// Assigned Problems API
export const assignedProblemsApi = {
  // Assign a problem to all students
  async assignToAllStudents(problemId: string, teacherId: string) {
    const { data, error } = await supabase
      .from('assigned_problems')
      .insert({
        problem_id: problemId,
        assigned_by: teacherId,
        assigned_to: null // null means assigned to all students
      })
      .select()
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  // Assign a problem to a specific student
  async assignToStudent(problemId: string, teacherId: string, studentId: string) {
    const { data, error } = await supabase
      .from('assigned_problems')
      .insert({
        problem_id: problemId,
        assigned_by: teacherId,
        assigned_to: studentId
      })
      .select()
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  // Get all assigned problems for a teacher
  async getAssignedByTeacher(teacherId: string): Promise<AssignedProblem[]> {
    const { data, error } = await supabase
      .from('assigned_problems')
      .select('*')
      .eq('assigned_by', teacherId)
      .order('assigned_at', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  // Get assigned problems for a student
  async getAssignedToStudent(studentId: string): Promise<AssignedProblem[]> {
    const { data, error } = await supabase
      .from('assigned_problems')
      .select('*')
      .or(`assigned_to.eq.${studentId},assigned_to.is.null`)
      .order('assigned_at', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  // Check if a problem is assigned
  async isAssigned(problemId: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('assigned_problems')
      .select('id')
      .eq('problem_id', problemId)
      .limit(1);

    if (error) throw error;
    return Array.isArray(data) && data.length > 0;
  },

  // Unassign a problem
  async unassign(assignmentId: string) {
    const { error } = await supabase
      .from('assigned_problems')
      .delete()
      .eq('id', assignmentId);

    if (error) throw error;
  },

  // Get student scores for assigned problems
  async getStudentScores(teacherId: string): Promise<StudentScore[]> {
    const { data, error } = await supabase
      .from('student_scores_view')
      .select('*')
      .eq('assigned_by', teacherId)
      .order('assigned_at', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  // Get scores for a specific problem
  async getScoresForProblem(problemId: string): Promise<StudentScore[]> {
    const { data, error } = await supabase
      .from('student_scores_view')
      .select('*')
      .eq('problem_id', problemId)
      .order('submitted_at', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  // Get a student's score for a specific problem
  async getStudentScore(problemId: string, studentId: string): Promise<StudentScore | null> {
    const { data, error } = await supabase
      .from('student_scores_view')
      .select('*')
      .eq('problem_id', problemId)
      .eq('assigned_to', studentId)
      .maybeSingle();

    if (error) throw error;
    return data;
  }
};
