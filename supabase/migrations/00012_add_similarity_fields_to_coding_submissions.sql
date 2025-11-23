/*
# Add Similarity Fields to Coding Submissions

## Changes
1. Add similarity_percentage field to store code similarity percentage (0-100)
2. Add matched_lines field to store number of matched lines
3. Add total_reference_lines field to store total lines in teacher's solution

## Purpose
These fields enable line-by-line code comparison between student submissions
and teacher's reference solution, allowing automatic grading based on code similarity.

## Fields Added
- similarity_percentage: integer (0-100) - percentage of code similarity
- matched_lines: integer - number of lines that match teacher's solution
- total_reference_lines: integer - total lines in teacher's reference solution
*/

ALTER TABLE coding_submissions
ADD COLUMN IF NOT EXISTS similarity_percentage integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS matched_lines integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_reference_lines integer DEFAULT 0;

COMMENT ON COLUMN coding_submissions.similarity_percentage IS 'Percentage of code similarity with teacher solution (0-100)';
COMMENT ON COLUMN coding_submissions.matched_lines IS 'Number of code lines matching teacher solution';
COMMENT ON COLUMN coding_submissions.total_reference_lines IS 'Total lines in teacher reference solution';
