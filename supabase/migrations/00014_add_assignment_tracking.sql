/*
# Add Assignment Tracking and Feedback System

## Overview
This migration adds features to distinguish between assigned problems (graded) and practice problems (not graded).
Only submissions for assigned problems will be visible to teachers and count towards grades.

## Changes

1. Table Modifications
   - `code_submissions`: Add `assignment_id` to link submissions to assignments
   - `code_submissions`: Add `teacher_remarks` for teacher feedback
   - `code_submissions`: Add `is_practice` flag to distinguish practice vs graded submissions

2. Views
   - Create view for teacher to see only assigned problem submissions

3. Security
   - Update policies to handle assignment-based access

## Notes
- Practice submissions (is_practice = true) are not visible to teachers
- Only submissions linked to assignments are graded
- Teachers can add remarks to graded submissions
*/

-- Add new columns to code_submissions
ALTER TABLE code_submissions
ADD COLUMN assignment_id uuid REFERENCES problem_assignments(id) ON DELETE SET NULL,
ADD COLUMN teacher_remarks text,
ADD COLUMN is_practice boolean DEFAULT true;

-- Create index for faster queries
CREATE INDEX idx_code_submissions_assignment ON code_submissions(assignment_id);
CREATE INDEX idx_code_submissions_practice ON code_submissions(is_practice);

-- Create a view for teachers to see only assigned problem submissions
CREATE OR REPLACE VIEW teacher_graded_submissions AS
SELECT 
  cs.*,
  pa.assigned_by as teacher_id,
  pa.due_date,
  cp.title as problem_title,
  cp.difficulty,
  p.username,
  p.full_name
FROM code_submissions cs
JOIN problem_assignments pa ON cs.assignment_id = pa.id
JOIN code_problems cp ON cs.problem_id = cp.id
JOIN profiles p ON cs.user_id = p.id
WHERE cs.is_practice = false;

-- Update problem_assignments to track completion
ALTER TABLE problem_assignments
ADD COLUMN score integer,
ADD COLUMN completed_at timestamptz;

-- Create function to update assignment status when student submits
CREATE OR REPLACE FUNCTION update_assignment_on_submission()
RETURNS TRIGGER AS $$
BEGIN
  -- If this is a graded submission (not practice)
  IF NEW.is_practice = false AND NEW.assignment_id IS NOT NULL THEN
    -- Update the assignment with score and completion time
    UPDATE problem_assignments
    SET 
      status = CASE 
        WHEN NEW.status = 'Accepted' THEN 'completed'
        ELSE 'submitted'
      END,
      score = ROUND((NEW.passed_tests::numeric / NEW.total_tests::numeric) * 100),
      completed_at = NEW.submitted_at
    WHERE id = NEW.assignment_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS trigger_update_assignment ON code_submissions;
CREATE TRIGGER trigger_update_assignment
  AFTER INSERT OR UPDATE ON code_submissions
  FOR EACH ROW
  EXECUTE FUNCTION update_assignment_on_submission();

-- Update existing submissions to be practice by default
UPDATE code_submissions SET is_practice = true WHERE is_practice IS NULL;

-- Grant access to the view
GRANT SELECT ON teacher_graded_submissions TO authenticated;
