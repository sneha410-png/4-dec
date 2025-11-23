/*
# Add Teacher Answer and Line-wise Marking System

1. Purpose
   - Add teacher's reference answer to assignments
   - Enable line-by-line comparison and marking
   - Store detailed marking breakdown for each submission

2. Changes to Tables
   - `assignments`: Add teacher_answer (text) field
   - `submissions`: Add line_marks (jsonb) field for storing marks per line/section
   - `submissions`: Add similarity_score (numeric) field for automatic similarity calculation

3. Line Marks Structure (JSONB)
   ```json
   {
     "lines": [
       {"line": 1, "marks": 2, "maxMarks": 2, "feedback": "Correct"},
       {"line": 2, "marks": 1, "maxMarks": 2, "feedback": "Partially correct"}
     ],
     "totalMarks": 3,
     "maxMarks": 4
   }
   ```

4. Notes
   - Teachers can provide reference answers for assignments
   - Marks can be assigned line by line or section by section
   - Similarity score helps identify how close student answer is to teacher's answer
*/

-- Add teacher_answer to assignments table
ALTER TABLE assignments 
ADD COLUMN IF NOT EXISTS teacher_answer text;

-- Add line_marks and similarity_score to submissions table
ALTER TABLE submissions 
ADD COLUMN IF NOT EXISTS line_marks jsonb DEFAULT '{"lines": [], "totalMarks": 0, "maxMarks": 0}'::jsonb,
ADD COLUMN IF NOT EXISTS similarity_score numeric(5,2) DEFAULT 0;

-- Add comments for clarity
COMMENT ON COLUMN assignments.teacher_answer IS 'Teacher''s reference answer for the assignment';
COMMENT ON COLUMN submissions.line_marks IS 'Line-by-line marking breakdown with feedback';
COMMENT ON COLUMN submissions.similarity_score IS 'Similarity percentage between student and teacher answer (0-100)';