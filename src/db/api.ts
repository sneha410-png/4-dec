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

// CodeMaster Platform API
export const codeMasterApi = {
  // Get all problems with optional filters
  async getProblems(filters?: {
    difficulty?: string;
    category?: string;
    search?: string;
  }) {
    let query = supabase
      .from('code_problems')
      .select('*')
      .order('problem_number', { ascending: true });

    if (filters?.difficulty) {
      query = query.eq('difficulty', filters.difficulty);
    }
    if (filters?.category) {
      query = query.eq('category', filters.category);
    }
    if (filters?.search) {
      query = query.ilike('title', `%${filters.search}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  // Get a single problem by ID
  async getProblem(problemId: string) {
    const { data, error } = await supabase
      .from('code_problems')
      .select('*')
      .eq('id', problemId)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  // Get a problem by problem number
  async getProblemByNumber(problemNumber: number) {
    const { data, error } = await supabase
      .from('code_problems')
      .select('*')
      .eq('problem_number', problemNumber)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  // Submit a solution
  async submitSolution(submission: {
    problem_id: string;
    user_id: string;
    language: 'c' | 'cpp' | 'java';
    code: string;
    status: string;
    test_results: any[];
    passed_tests: number;
    total_tests: number;
    execution_time?: number;
    memory_used?: number;
    assignment_id?: string | null;
    is_practice?: boolean;
    rubric_results?: any[] | null;
    total_marks?: number | null;
  }) {
    const { data, error } = await supabase
      .from('code_submissions')
      .insert(submission)
      .select()
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  // Get user submissions for a problem
  async getUserSubmissions(userId: string, problemId: string) {
    const { data, error } = await supabase
      .from('code_submissions')
      .select('*')
      .eq('user_id', userId)
      .eq('problem_id', problemId)
      .order('submitted_at', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  // Get all user submissions
  async getAllUserSubmissions(userId: string) {
    const { data, error } = await supabase
      .from('code_submissions')
      .select('*, code_problems(*)')
      .eq('user_id', userId)
      .order('submitted_at', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  // Get user stats
  async getUserStats(userId: string) {
    const { data, error } = await supabase
      .from('user_stats')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  // Get leaderboard
  async getLeaderboard(limit: number = 100) {
    const { data, error } = await supabase
      .from('user_rankings_view')
      .select('*')
      .order('rank', { ascending: true })
      .limit(limit);

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  // Assign problem to students
  async assignProblem(assignment: {
    problem_id: string;
    assigned_by: string;
    assigned_to?: string;
    due_date?: string;
    unit?: number;
    language?: string;
    rubric?: any[];
    max_marks?: number;
  }) {
    const { data, error } = await supabase
      .from('problem_assignments')
      .insert(assignment)
      .select()
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  // Delete a problem assignment
  async deleteAssignment(problemId: string, teacherId: string) {
    const { error } = await supabase
      .from('problem_assignments')
      .delete()
      .eq('problem_id', problemId)
      .eq('assigned_by', teacherId);

    if (error) throw error;
  },

  // Get assigned problems for a student (filtered by unit and language)
  async getStudentAssignments(studentId: string, unit?: number, language?: string) {
    let query = supabase
      .from('problem_assignments')
      .select('*, code_problems(*)')
      .or(`assigned_to.eq.${studentId},assigned_to.is.null`);

    if (unit !== undefined) {
      query = query.eq('unit', unit);
    }
    if (language) {
      query = query.eq('language', language);
    }

    const { data, error } = await query.order('assigned_at', { ascending: false });

    if (error) throw error;
    
    // Deduplicate by problem_id - keep only the latest assignment for each problem
    const uniqueAssignments = new Map();
    (data || []).forEach(assignment => {
      if (!uniqueAssignments.has(assignment.problem_id)) {
        uniqueAssignments.set(assignment.problem_id, assignment);
      }
    });
    
    return Array.from(uniqueAssignments.values());
  },

  // Get assignments created by teacher
  async getTeacherAssignments(teacherId: string) {
    const { data, error } = await supabase
      .from('problem_assignments')
      .select('*, code_problems(*)')
      .eq('assigned_by', teacherId)
      .order('assigned_at', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  // Get student results for a problem (for teacher view) - only graded submissions
  async getStudentResults(problemId: string) {
    const { data, error } = await supabase
      .from('code_submissions')
      .select('*, profiles(username, full_name)')
      .eq('problem_id', problemId)
      .eq('is_practice', false)
      .order('submitted_at', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  // Get all graded submissions for teacher dashboard
  async getGradedSubmissions(teacherId: string) {
    const { data, error } = await supabase
      .from('teacher_graded_submissions')
      .select('*')
      .eq('teacher_id', teacherId)
      .order('submitted_at', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  // Check if problem is assigned to student
  async checkAssignment(problemId: string, studentId: string) {
    // Use the SQL function for reliable assignment checking
    const { data, error } = await supabase
      .rpc('is_problem_assigned_to_student', {
        p_problem_id: problemId,
        p_student_id: studentId
      })
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  // Update teacher remarks
  async updateTeacherRemarks(submissionId: string, remarks: string) {
    const { data, error } = await supabase
      .from('code_submissions')
      .update({ teacher_remarks: remarks })
      .eq('id', submissionId)
      .select()
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  // Get all categories
  async getCategories() {
    const { data, error } = await supabase
      .from('code_problems')
      .select('category')
      .order('category', { ascending: true });

    if (error) throw error;
    const categories = Array.isArray(data) ? [...new Set(data.map(d => d.category))] : [];
    return categories;
  },

  // Create a new problem (for teachers)
  async createProblem(problem: Partial<any>) {
    const { data, error } = await supabase
      .from('code_problems')
      .insert(problem)
      .select()
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  // Update a problem
  async updateProblem(problemId: string, updates: Partial<any>) {
    const { data, error } = await supabase
      .from('code_problems')
      .update(updates)
      .eq('id', problemId)
      .select()
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  // Delete a problem
  async deleteProblem(problemId: string) {
    const { error } = await supabase
      .from('code_problems')
      .delete()
      .eq('id', problemId);

    if (error) throw error;
  },

  // Check if student has already submitted for an assignment
  async checkAssignmentSubmission(studentId: string, problemId: string, assignmentId: string) {
    const { data, error } = await supabase
      .rpc('check_assignment_submission', {
        p_student_id: studentId,
        p_problem_id: problemId,
        p_assignment_id: assignmentId
      });

    if (error) throw error;
    return data;
  },

  // Evaluate code against rubric
  async evaluateCodeRubric(code: string, rubric: any[]) {
    const { data, error } = await supabase
      .rpc('evaluate_code_rubric', {
        p_code: code,
        p_rubric: rubric
      });

    if (error) throw error;
    return data;
  }
};
