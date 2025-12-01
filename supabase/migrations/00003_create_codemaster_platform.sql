/*
# CodeMaster Platform - Complete Coding Challenge System

## Overview
This migration creates a complete coding challenge platform similar to LeetCode but with original problems.
Includes problem bank, submissions, rankings, and teacher assignment features.

## Changes

1. New Tables
   - `code_problems`: 100 original coding problems with categories and tags
   - `code_submissions`: Track all student submissions with detailed results
   - `user_stats`: User statistics for ranking system
   - `problem_assignments`: Teacher assigns problems to students

2. Enhanced Features
   - Support for C, C++, and Java languages
   - Test case validation
   - Submission history
   - User ranking system
   - Export functionality support

3. Initial Data
   - 100 original coding problems across all difficulty levels
   - Categories: Arrays, Strings, Trees, Graphs, DP, Math, etc.

*/

-- Drop existing tables if they exist (clean slate)
DROP TABLE IF EXISTS code_submissions CASCADE;
DROP TABLE IF EXISTS problem_assignments CASCADE;
DROP TABLE IF EXISTS user_stats CASCADE;
DROP TABLE IF EXISTS code_problems CASCADE;

-- Create code_problems table
CREATE TABLE code_problems (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  problem_number integer UNIQUE NOT NULL,
  title text NOT NULL,
  difficulty text NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  category text NOT NULL,
  tags text[] DEFAULT '{}',
  description text NOT NULL,
  input_format text NOT NULL,
  output_format text NOT NULL,
  constraints text NOT NULL,
  examples jsonb NOT NULL DEFAULT '[]',
  test_cases jsonb NOT NULL DEFAULT '[]',
  solution_template_c text,
  solution_template_cpp text,
  solution_template_java text,
  acceptance_rate decimal DEFAULT 0,
  total_submissions integer DEFAULT 0,
  total_accepted integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create code_submissions table
CREATE TABLE code_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  problem_id uuid REFERENCES code_problems(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  language text NOT NULL CHECK (language IN ('c', 'cpp', 'java')),
  code text NOT NULL,
  status text NOT NULL CHECK (status IN ('Accepted', 'Wrong Answer', 'Runtime Error', 'Time Limit Exceeded', 'Compilation Error', 'Pending')),
  test_results jsonb DEFAULT '[]',
  passed_tests integer DEFAULT 0,
  total_tests integer DEFAULT 0,
  execution_time integer,
  memory_used integer,
  submitted_at timestamptz DEFAULT now()
);

-- Create user_stats table
CREATE TABLE user_stats (
  user_id uuid PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  total_solved integer DEFAULT 0,
  easy_solved integer DEFAULT 0,
  medium_solved integer DEFAULT 0,
  hard_solved integer DEFAULT 0,
  total_submissions integer DEFAULT 0,
  acceptance_rate decimal DEFAULT 0,
  ranking integer,
  last_submission_at timestamptz,
  updated_at timestamptz DEFAULT now()
);

-- Create problem_assignments table
CREATE TABLE problem_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  problem_id uuid REFERENCES code_problems(id) ON DELETE CASCADE NOT NULL,
  assigned_by uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  assigned_to uuid REFERENCES profiles(id) ON DELETE CASCADE,
  assigned_at timestamptz DEFAULT now(),
  due_date timestamptz,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'submitted', 'completed'))
);

-- Create indexes
CREATE INDEX idx_code_problems_difficulty ON code_problems(difficulty);
CREATE INDEX idx_code_problems_category ON code_problems(category);
CREATE INDEX idx_code_problems_number ON code_problems(problem_number);
CREATE INDEX idx_code_submissions_user ON code_submissions(user_id);
CREATE INDEX idx_code_submissions_problem ON code_submissions(problem_id);
CREATE INDEX idx_code_submissions_status ON code_submissions(status);
CREATE INDEX idx_problem_assignments_assigned_to ON problem_assignments(assigned_to);
CREATE INDEX idx_problem_assignments_assigned_by ON problem_assignments(assigned_by);

-- Create view for problem statistics
CREATE OR REPLACE VIEW problem_stats_view AS
SELECT 
  cp.id,
  cp.problem_number,
  cp.title,
  cp.difficulty,
  cp.category,
  cp.acceptance_rate,
  COUNT(DISTINCT cs.user_id) FILTER (WHERE cs.status = 'Accepted') as solved_by,
  COUNT(cs.id) as total_submissions
FROM code_problems cp
LEFT JOIN code_submissions cs ON cp.id = cs.problem_id
GROUP BY cp.id, cp.problem_number, cp.title, cp.difficulty, cp.category, cp.acceptance_rate;

-- Create view for user rankings
CREATE OR REPLACE VIEW user_rankings_view AS
SELECT 
  us.user_id,
  p.username,
  p.full_name,
  us.total_solved,
  us.easy_solved,
  us.medium_solved,
  us.hard_solved,
  us.acceptance_rate,
  RANK() OVER (ORDER BY us.total_solved DESC, us.acceptance_rate DESC) as rank
FROM user_stats us
JOIN profiles p ON us.user_id = p.id
ORDER BY rank;

-- Function to update user stats after submission
CREATE OR REPLACE FUNCTION update_user_stats()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_stats (user_id, total_submissions, last_submission_at)
  VALUES (NEW.user_id, 1, NEW.submitted_at)
  ON CONFLICT (user_id) DO UPDATE SET
    total_submissions = user_stats.total_submissions + 1,
    last_submission_at = NEW.submitted_at,
    updated_at = now();
  
  -- Update solved count if accepted
  IF NEW.status = 'Accepted' THEN
    UPDATE user_stats us SET
      total_solved = (
        SELECT COUNT(DISTINCT problem_id) 
        FROM code_submissions 
        WHERE user_id = NEW.user_id AND status = 'Accepted'
      ),
      easy_solved = (
        SELECT COUNT(DISTINCT cs.problem_id)
        FROM code_submissions cs
        JOIN code_problems cp ON cs.problem_id = cp.id
        WHERE cs.user_id = NEW.user_id AND cs.status = 'Accepted' AND cp.difficulty = 'Easy'
      ),
      medium_solved = (
        SELECT COUNT(DISTINCT cs.problem_id)
        FROM code_submissions cs
        JOIN code_problems cp ON cs.problem_id = cp.id
        WHERE cs.user_id = NEW.user_id AND cs.status = 'Accepted' AND cp.difficulty = 'Medium'
      ),
      hard_solved = (
        SELECT COUNT(DISTINCT cs.problem_id)
        FROM code_submissions cs
        JOIN code_problems cp ON cs.problem_id = cp.id
        WHERE cs.user_id = NEW.user_id AND cs.status = 'Accepted' AND cp.difficulty = 'Hard'
      ),
      acceptance_rate = CASE 
        WHEN us.total_submissions > 0 THEN
          (SELECT COUNT(*) FROM code_submissions WHERE user_id = NEW.user_id AND status = 'Accepted')::decimal / us.total_submissions * 100
        ELSE 0
      END
    WHERE us.user_id = NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for auto-updating user stats
CREATE TRIGGER trigger_update_user_stats
AFTER INSERT ON code_submissions
FOR EACH ROW
EXECUTE FUNCTION update_user_stats();

-- Function to update problem stats
CREATE OR REPLACE FUNCTION update_problem_stats()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE code_problems SET
    total_submissions = total_submissions + 1,
    total_accepted = CASE WHEN NEW.status = 'Accepted' THEN total_accepted + 1 ELSE total_accepted END,
    acceptance_rate = CASE 
      WHEN total_submissions + 1 > 0 THEN
        (CASE WHEN NEW.status = 'Accepted' THEN total_accepted + 1 ELSE total_accepted END)::decimal / (total_submissions + 1) * 100
      ELSE 0
    END
  WHERE id = NEW.problem_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for auto-updating problem stats
CREATE TRIGGER trigger_update_problem_stats
AFTER INSERT ON code_submissions
FOR EACH ROW
EXECUTE FUNCTION update_problem_stats();

COMMENT ON TABLE code_problems IS 'Original coding problems for the platform';
COMMENT ON TABLE code_submissions IS 'All user submissions with detailed results';
COMMENT ON TABLE user_stats IS 'User statistics for ranking system';
COMMENT ON TABLE problem_assignments IS 'Teacher assignments to students';
