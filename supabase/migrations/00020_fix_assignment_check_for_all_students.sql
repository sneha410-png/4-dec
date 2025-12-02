/*
# Fix Assignment Check for Problems Assigned to All Students

## Problem
When teachers assign problems to "all students" (assigned_to = NULL), the checkAssignment 
query doesn't find these assignments because it only checks for specific student IDs.

## Solution
1. Create a helper function to check if a problem is assigned to a student
2. Update existing submissions that should be graded (not practice)

## Changes
- Add SQL function `is_problem_assigned_to_student(problem_id, student_id)`
- Update existing submissions to mark them as graded if they match an assignment
*/

-- Create function to check if problem is assigned to student
CREATE OR REPLACE FUNCTION is_problem_assigned_to_student(
  p_problem_id uuid,
  p_student_id uuid
)
RETURNS TABLE (
  id uuid,
  problem_id uuid,
  assigned_by uuid,
  assigned_to uuid,
  assigned_at timestamptz,
  due_date timestamptz,
  status text,
  score integer,
  completed_at timestamptz
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    pa.id,
    pa.problem_id,
    pa.assigned_by,
    pa.assigned_to,
    pa.assigned_at,
    pa.due_date,
    pa.status,
    pa.score,
    pa.completed_at
  FROM problem_assignments pa
  WHERE pa.problem_id = p_problem_id
    AND (pa.assigned_to = p_student_id OR pa.assigned_to IS NULL)
  LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update existing submissions to mark them as graded if they match an assignment
-- This fixes submissions that were created before the assignment check was fixed
UPDATE code_submissions cs
SET 
  is_practice = false,
  assignment_id = pa.id
FROM problem_assignments pa
WHERE cs.problem_id = pa.problem_id
  AND (pa.assigned_to = cs.user_id OR pa.assigned_to IS NULL)
  AND cs.is_practice = true
  AND cs.assignment_id IS NULL;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION is_problem_assigned_to_student(uuid, uuid) TO authenticated;
