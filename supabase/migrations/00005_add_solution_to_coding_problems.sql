/*
# Add Solution Field to Coding Problems

## Changes
1. Add `solution` column to `coding_problems` table to store teacher's reference solution
2. Add `solution_language` column to specify the language of the solution

## Purpose
- Enable teachers to provide reference solutions for coding problems
- Allow step-by-step marking based on comparing student code with teacher's solution
- Support better grading and feedback mechanisms

## Fields Added
- `solution` (text, nullable): The teacher's reference solution code
- `solution_language` (text, nullable): Programming language of the solution (javascript, python, cpp, java, kotlin, csharp)
*/

-- Add solution and solution_language columns to coding_problems
ALTER TABLE coding_problems 
ADD COLUMN IF NOT EXISTS solution text,
ADD COLUMN IF NOT EXISTS solution_language text CHECK (solution_language IN ('javascript', 'python', 'cpp', 'java', 'kotlin', 'csharp'));