/*
# Add Units and Multi-Teacher Support

## Changes
1. New Tables
   - `units`: Subjects/courses (e.g., "C Programming", "C++ Programming")
     - `id` (uuid, primary key)
     - `teacher_id` (uuid, references profiles)
     - `name` (text, not null) - e.g., "C Programming"
     - `description` (text)
     - `code` (text) - e.g., "C", "CPP"
     - `created_at` (timestamptz)
   
   - `student_enrollments`: Students enrolled in teacher's units
     - `id` (uuid, primary key)
     - `student_id` (uuid, references profiles)
     - `unit_id` (uuid, references units)
     - `enrolled_at` (timestamptz)
   
2. Modified Tables
   - `assignments`: Add `unit_id` field
   - `quizzes`: Add `unit_id` field
   - `coding_problems`: Add `unit_id` field
   - `coding_submissions`: Add `marks` and `feedback` fields for teacher grading

3. Security
   - Public read access for units (students can browse)
   - Teachers can create/manage their own units
   - Students can enroll in units
   - Content filtered by unit
*/

-- Create units table
CREATE TABLE IF NOT EXISTS units (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  description text,
  code text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create student enrollments table
CREATE TABLE IF NOT EXISTS student_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  unit_id uuid REFERENCES units(id) ON DELETE CASCADE NOT NULL,
  enrolled_at timestamptz DEFAULT now(),
  UNIQUE(student_id, unit_id)
);

-- Add unit_id to assignments
ALTER TABLE assignments ADD COLUMN IF NOT EXISTS unit_id uuid REFERENCES units(id) ON DELETE SET NULL;

-- Add unit_id to quizzes
ALTER TABLE quizzes ADD COLUMN IF NOT EXISTS unit_id uuid REFERENCES units(id) ON DELETE SET NULL;

-- Add unit_id to coding_problems
ALTER TABLE coding_problems ADD COLUMN IF NOT EXISTS unit_id uuid REFERENCES units(id) ON DELETE SET NULL;

-- Add grading fields to coding_submissions
ALTER TABLE coding_submissions ADD COLUMN IF NOT EXISTS marks integer;
ALTER TABLE coding_submissions ADD COLUMN IF NOT EXISTS max_marks integer DEFAULT 100;
ALTER TABLE coding_submissions ADD COLUMN IF NOT EXISTS feedback text;
ALTER TABLE coding_submissions ADD COLUMN IF NOT EXISTS graded_at timestamptz;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_units_teacher ON units(teacher_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_student ON student_enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_unit ON student_enrollments(unit_id);
CREATE INDEX IF NOT EXISTS idx_assignments_unit ON assignments(unit_id);
CREATE INDEX IF NOT EXISTS idx_quizzes_unit ON quizzes(unit_id);
CREATE INDEX IF NOT EXISTS idx_coding_problems_unit ON coding_problems(unit_id);

-- RLS Policies for units (public read, teachers manage their own)
ALTER TABLE units ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view units" ON units
  FOR SELECT USING (true);

CREATE POLICY "Teachers can create units" ON units
  FOR INSERT WITH CHECK (auth.uid() = teacher_id);

CREATE POLICY "Teachers can update their units" ON units
  FOR UPDATE USING (auth.uid() = teacher_id);

CREATE POLICY "Teachers can delete their units" ON units
  FOR DELETE USING (auth.uid() = teacher_id);

-- RLS Policies for student_enrollments
ALTER TABLE student_enrollments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view their enrollments" ON student_enrollments
  FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Students can enroll themselves" ON student_enrollments
  FOR INSERT WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students can unenroll themselves" ON student_enrollments
  FOR DELETE USING (auth.uid() = student_id);

CREATE POLICY "Teachers can view enrollments in their units" ON student_enrollments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM units u
      WHERE u.id = student_enrollments.unit_id
      AND u.teacher_id = auth.uid()
    )
  );