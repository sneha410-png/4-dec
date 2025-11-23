/*
# Fix Coding Problems Solution Language Constraint

1. Purpose
   - Fix the check constraint on solution_language to allow NULL values
   - The constraint was preventing inserts because it didn't account for NULL values

2. Changes
   - Drop the existing constraint
   - Add a new constraint that allows NULL or valid language values

3. Notes
   - This allows coding problems to be created without a solution initially
   - Teachers can add solutions later
*/

-- Drop the existing constraint if it exists
ALTER TABLE coding_problems 
DROP CONSTRAINT IF EXISTS coding_problems_solution_language_check;

-- Add the corrected constraint that allows NULL
ALTER TABLE coding_problems 
ADD CONSTRAINT coding_problems_solution_language_check 
CHECK (solution_language IS NULL OR solution_language IN ('javascript', 'python', 'cpp', 'java', 'kotlin', 'csharp'));