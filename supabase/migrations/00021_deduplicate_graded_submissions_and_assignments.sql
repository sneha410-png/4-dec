/*
# Deduplicate Graded Submissions and Student Assignments

## Problem
1. Teacher's Graded Submissions view shows ALL submissions from a student for the same problem
   - If a student submits 5 times, teacher sees 5 entries
   - Should only show ONE entry per student per problem (the latest submission)

2. Student's Assigned Problems shows duplicate problems
   - If teacher assigns the same problem multiple times, student sees duplicates
   - Should only show each problem once

## Solution
1. Recreate teacher_graded_submissions view to show only the LATEST submission per student per problem
2. Create a new view for student assignments that deduplicates by problem_id

## Changes
- Drop and recreate teacher_graded_submissions view with DISTINCT ON
- Create student_unique_assignments view for deduplicated student assignments
*/

-- Drop the old view
DROP VIEW IF EXISTS teacher_graded_submissions;

-- Recreate with deduplication: show only the LATEST submission per student per problem
CREATE OR REPLACE VIEW teacher_graded_submissions AS
SELECT DISTINCT ON (cs.user_id, cs.problem_id)
  cs.id,
  cs.problem_id,
  cs.user_id,
  cs.language,
  cs.code,
  cs.status,
  cs.test_results,
  cs.passed_tests,
  cs.total_tests,
  cs.execution_time,
  cs.memory_used,
  cs.submitted_at,
  cs.teacher_remarks,
  cs.is_practice,
  cs.assignment_id,
  pa.assigned_by as teacher_id,
  pa.due_date,
  cp.title as problem_title,
  cp.difficulty,
  cp.problem_number,
  cp.category,
  p.username,
  p.full_name
FROM code_submissions cs
JOIN problem_assignments pa ON cs.assignment_id = pa.id
JOIN code_problems cp ON cs.problem_id = cp.id
JOIN profiles p ON cs.user_id = p.id
WHERE cs.is_practice = false
ORDER BY cs.user_id, cs.problem_id, cs.submitted_at DESC;

-- Create view for student assignments with deduplication
-- Shows each problem only once even if assigned multiple times
CREATE OR REPLACE VIEW student_unique_assignments AS
SELECT DISTINCT ON (pa.problem_id, COALESCE(pa.assigned_to, '00000000-0000-0000-0000-000000000000'::uuid))
  pa.id,
  pa.problem_id,
  pa.assigned_by,
  pa.assigned_to,
  pa.assigned_at,
  pa.due_date,
  pa.status,
  pa.score,
  pa.completed_at,
  cp.title,
  cp.description,
  cp.difficulty,
  cp.category,
  cp.problem_number,
  cp.test_cases,
  cp.solution_template_python,
  cp.solution_template_javascript,
  cp.solution_template_java,
  cp.solution_template_cpp
FROM problem_assignments pa
JOIN code_problems cp ON pa.problem_id = cp.id
ORDER BY pa.problem_id, COALESCE(pa.assigned_to, '00000000-0000-0000-0000-000000000000'::uuid), pa.assigned_at DESC;

-- Grant permissions
GRANT SELECT ON teacher_graded_submissions TO authenticated;
GRANT SELECT ON student_unique_assignments TO authenticated;
