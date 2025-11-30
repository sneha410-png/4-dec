/*
# Add Assigned Problems System

## Overview
This migration adds functionality for teachers to assign coding problems to students
and track their scores and completion status.

## Changes

1. New Tables
   - `assigned_problems`: Tracks which problems are assigned to which students

2. New Views
   - `student_scores_view`: Shows student scores and completion status

3. Security
   - RLS disabled for easy access (as per project requirements)
   - Teachers can assign problems
   - Students can view assigned problems

## Tables

### assigned_problems
- `id` (uuid, primary key)
- `problem_id` (uuid, references coding_problems)
- `assigned_by` (uuid, references profiles) - Teacher who assigned
- `assigned_to` (uuid, references profiles, nullable) - Specific student or NULL for all
- `assigned_at` (timestamptz, default now())
- `due_date` (timestamptz, nullable)

*/

-- Create assigned_problems table
CREATE TABLE IF NOT EXISTS assigned_problems (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  problem_id uuid REFERENCES coding_problems(id) ON DELETE CASCADE NOT NULL,
  assigned_by uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  assigned_to uuid REFERENCES profiles(id) ON DELETE CASCADE,
  assigned_at timestamptz DEFAULT now() NOT NULL,
  due_date timestamptz
);

-- Create index for faster queries
CREATE INDEX idx_assigned_problems_problem_id ON assigned_problems(problem_id);
CREATE INDEX idx_assigned_problems_assigned_to ON assigned_problems(assigned_to);
CREATE INDEX idx_assigned_problems_assigned_by ON assigned_problems(assigned_by);

-- Create view for student scores
CREATE OR REPLACE VIEW student_scores_view AS
SELECT 
  ap.id as assignment_id,
  ap.problem_id,
  cp.title as problem_title,
  cp.difficulty,
  ap.assigned_by,
  teacher.username as teacher_name,
  ap.assigned_to,
  student.username as student_name,
  ap.assigned_at,
  cs.id as submission_id,
  cs.marks,
  cs.max_marks,
  cs.auto_marks,
  cs.status,
  cs.submitted_at,
  CASE 
    WHEN cs.id IS NULL THEN 'Not Submitted'
    WHEN cs.status = 'accepted' THEN 'Completed'
    ELSE 'Attempted'
  END as completion_status
FROM assigned_problems ap
JOIN coding_problems cp ON ap.problem_id = cp.id
JOIN profiles teacher ON ap.assigned_by = teacher.id
LEFT JOIN profiles student ON ap.assigned_to = student.id
LEFT JOIN LATERAL (
  SELECT * FROM coding_submissions
  WHERE problem_id = ap.problem_id
    AND student_id = ap.assigned_to
  ORDER BY submitted_at DESC
  LIMIT 1
) cs ON true;

-- Add comment
COMMENT ON TABLE assigned_problems IS 'Tracks coding problems assigned by teachers to students';
COMMENT ON VIEW student_scores_view IS 'Shows student scores and completion status for assigned problems';
