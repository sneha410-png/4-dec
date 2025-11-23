/*
# Add C language support to coding problems

This migration updates the solution_language constraint to include 'c' as a valid option.

## Changes
- Drop existing constraint
- Recreate constraint with C language support
- Now supports: javascript, python, c, cpp
*/

-- Drop the existing constraint
ALTER TABLE coding_problems DROP CONSTRAINT IF EXISTS coding_problems_solution_language_check;

-- Recreate the constraint to include C language
ALTER TABLE coding_problems ADD CONSTRAINT coding_problems_solution_language_check 
  CHECK (solution_language IS NULL OR solution_language IN ('javascript', 'python', 'c', 'cpp'));