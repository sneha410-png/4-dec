/*
# Add Rubric-Based Step-by-Step Code Evaluation

## Overview
Implements a rubric-based marking system where teachers can define evaluation criteria
(e.g., "uses if statement = 10 marks") and students receive detailed feedback on how
their code was evaluated against each criterion.

## New Features
1. Teachers can create marking rubrics when assigning problems
2. Code is automatically evaluated against rubric criteria
3. Students see detailed breakdown of marks earned
4. Assigned problems can only be submitted once
5. Practice problems remain unlimited

## Changes

### 1. problem_assignments table
- Add `rubric` JSONB field to store evaluation criteria
  Structure: [{criterion: "Uses if statement", keywords: ["if"], marks: 10, type: "keyword"}, ...]
- Add `max_marks` integer field for total possible marks

### 2. code_submissions table
- Add `rubric_results` JSONB field to store evaluation results
  Structure: [{criterion: "Uses if statement", met: true, marks: 10}, ...]
- Add `total_marks` integer field for marks obtained
- Add `attempt_number` integer field to track submission attempts

### 3. Create RPC function to evaluate code against rubric
- Checks for keywords/patterns in code
- Calculates marks based on criteria met
- Returns detailed results

### 4. Create function to check if student already submitted
- Prevents multiple submissions for assigned problems
- Returns boolean and attempt count
*/

-- Add rubric fields to problem_assignments
ALTER TABLE problem_assignments
ADD COLUMN IF NOT EXISTS rubric jsonb DEFAULT '[]',
ADD COLUMN IF NOT EXISTS max_marks integer DEFAULT 100;

-- Add evaluation fields to code_submissions
ALTER TABLE code_submissions
ADD COLUMN IF NOT EXISTS rubric_results jsonb DEFAULT '[]',
ADD COLUMN IF NOT EXISTS total_marks integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS attempt_number integer DEFAULT 1;

-- Create function to evaluate code against rubric
CREATE OR REPLACE FUNCTION evaluate_code_rubric(
  p_code text,
  p_rubric jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_results jsonb := '[]'::jsonb;
  v_criterion jsonb;
  v_keyword text;
  v_met boolean;
  v_code_lower text;
  v_total_marks integer := 0;
BEGIN
  -- Convert code to lowercase for case-insensitive matching
  v_code_lower := LOWER(p_code);
  
  -- Iterate through each rubric criterion
  FOR v_criterion IN SELECT * FROM jsonb_array_elements(p_rubric)
  LOOP
    v_met := false;
    
    -- Check if criterion type is keyword-based
    IF v_criterion->>'type' = 'keyword' THEN
      -- Check if any of the keywords exist in the code
      FOR v_keyword IN SELECT * FROM jsonb_array_elements_text(v_criterion->'keywords')
      LOOP
        IF v_code_lower LIKE '%' || LOWER(v_keyword) || '%' THEN
          v_met := true;
          EXIT;
        END IF;
      END LOOP;
    END IF;
    
    -- Add result for this criterion
    v_results := v_results || jsonb_build_object(
      'criterion', v_criterion->>'criterion',
      'met', v_met,
      'marks', CASE WHEN v_met THEN (v_criterion->>'marks')::integer ELSE 0 END,
      'max_marks', (v_criterion->>'marks')::integer
    );
    
    -- Add to total if met
    IF v_met THEN
      v_total_marks := v_total_marks + (v_criterion->>'marks')::integer;
    END IF;
  END LOOP;
  
  -- Return results with total
  RETURN jsonb_build_object(
    'criteria', v_results,
    'total_marks', v_total_marks
  );
END;
$$;

-- Create function to check if student has already submitted for an assignment
CREATE OR REPLACE FUNCTION check_assignment_submission(
  p_student_id uuid,
  p_problem_id uuid,
  p_assignment_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_submission_count integer;
  v_last_submission jsonb;
BEGIN
  -- Count existing submissions for this assignment
  SELECT COUNT(*), 
         jsonb_build_object(
           'id', MAX(id),
           'submitted_at', MAX(submitted_at),
           'total_marks', MAX(total_marks)
         )
  INTO v_submission_count, v_last_submission
  FROM code_submissions
  WHERE user_id = p_student_id
    AND problem_id = p_problem_id
    AND assignment_id = p_assignment_id
    AND is_practice = false;
  
  RETURN jsonb_build_object(
    'has_submitted', v_submission_count > 0,
    'submission_count', v_submission_count,
    'last_submission', v_last_submission
  );
END;
$$;

-- Create index for faster submission checks
CREATE INDEX IF NOT EXISTS idx_submissions_assignment_check 
ON code_submissions(user_id, problem_id, assignment_id, is_practice)
WHERE is_practice = false;

-- Grant permissions
GRANT EXECUTE ON FUNCTION evaluate_code_rubric TO authenticated;
GRANT EXECUTE ON FUNCTION check_assignment_submission TO authenticated;

-- Add comment
COMMENT ON FUNCTION evaluate_code_rubric IS 'Evaluates submitted code against a rubric and returns detailed marking breakdown';
COMMENT ON FUNCTION check_assignment_submission IS 'Checks if a student has already submitted code for an assigned problem';
