/*
# Add Expected Output to Coding Problems

1. Purpose
   - Add expected_output field to coding_problems table for automatic marking
   - Add actual_output field to coding_submissions table
   - Add auto_marks field to coding_submissions table for automatic grading

2. Changes to Tables
   - `coding_problems`: Add expected_output (text) field
   - `coding_submissions`: Add actual_output (text) and auto_marks (integer) fields

3. Notes
   - Expected output will be used to compare with student's code output
   - Auto marks will be calculated based on output matching
*/

-- Add expected_output to coding_problems
ALTER TABLE coding_problems 
ADD COLUMN IF NOT EXISTS expected_output text;

-- Add actual_output and auto_marks to coding_submissions
ALTER TABLE coding_submissions 
ADD COLUMN IF NOT EXISTS actual_output text,
ADD COLUMN IF NOT EXISTS auto_marks integer DEFAULT 0;

-- Add comment for clarity
COMMENT ON COLUMN coding_problems.expected_output IS 'Expected output for automatic marking';
COMMENT ON COLUMN coding_submissions.actual_output IS 'Actual output from student code execution';
COMMENT ON COLUMN coding_submissions.auto_marks IS 'Automatically calculated marks based on output matching';
