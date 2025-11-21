/*
# Create Initial Schema for Fusion Educational Platform

## 1. New Tables

### profiles
- `id` (uuid, primary key, references auth.users)
- `email` (text, unique)
- `username` (text, unique)
- `full_name` (text)
- `role` (user_role: 'student' or 'teacher')
- `avatar_url` (text, nullable)
- `created_at` (timestamptz, default: now())

### study_materials
- `id` (uuid, primary key)
- `title` (text, not null)
- `description` (text)
- `file_url` (text, not null)
- `file_type` (text, not null) - pdf, image, video
- `uploaded_by` (uuid, references profiles)
- `created_at` (timestamptz, default: now())

### assignments
- `id` (uuid, primary key)
- `title` (text, not null)
- `description` (text)
- `deadline` (timestamptz, not null)
- `max_marks` (integer, not null)
- `created_by` (uuid, references profiles)
- `created_at` (timestamptz, default: now())

### submissions
- `id` (uuid, primary key)
- `assignment_id` (uuid, references assignments)
- `student_id` (uuid, references profiles)
- `content` (text, not null)
- `file_url` (text, nullable)
- `marks` (integer, nullable)
- `feedback` (text, nullable)
- `submitted_at` (timestamptz, default: now())

### quizzes
- `id` (uuid, primary key)
- `title` (text, not null)
- `description` (text)
- `time_limit` (integer, not null) - in minutes
- `created_by` (uuid, references profiles)
- `created_at` (timestamptz, default: now())

### quiz_questions
- `id` (uuid, primary key)
- `quiz_id` (uuid, references quizzes)
- `question` (text, not null)
- `option_a` (text, not null)
- `option_b` (text, not null)
- `option_c` (text, not null)
- `option_d` (text, not null)
- `correct_answer` (text, not null) - 'A', 'B', 'C', or 'D'
- `order_num` (integer, not null)

### quiz_attempts
- `id` (uuid, primary key)
- `quiz_id` (uuid, references quizzes)
- `student_id` (uuid, references profiles)
- `answers` (jsonb, not null) - stores question_id: answer pairs
- `score` (integer, not null)
- `total_questions` (integer, not null)
- `completed_at` (timestamptz, default: now())

### coding_problems
- `id` (uuid, primary key)
- `title` (text, not null)
- `description` (text, not null)
- `input_format` (text, not null)
- `output_format` (text, not null)
- `constraints` (text)
- `sample_input` (text, not null)
- `sample_output` (text, not null)
- `test_cases` (jsonb, not null) - array of {input, output}
- `difficulty` (text, not null) - 'easy', 'medium', 'hard'
- `created_by` (uuid, references profiles)
- `created_at` (timestamptz, default: now())

### coding_submissions
- `id` (uuid, primary key)
- `problem_id` (uuid, references coding_problems)
- `student_id` (uuid, references profiles)
- `code` (text, not null)
- `language` (text, not null) - 'javascript', 'python', 'cpp'
- `status` (text, not null) - 'pending', 'passed', 'failed'
- `test_results` (jsonb) - array of test case results
- `submitted_at` (timestamptz, default: now())

### announcements
- `id` (uuid, primary key)
- `title` (text, not null)
- `content` (text, not null)
- `created_by` (uuid, references profiles)
- `created_at` (timestamptz, default: now())

### messages
- `id` (uuid, primary key)
- `sender_id` (uuid, references profiles)
- `receiver_id` (uuid, references profiles)
- `content` (text, not null)
- `read` (boolean, default: false)
- `created_at` (timestamptz, default: now())

### feedback
- `id` (uuid, primary key)
- `name` (text, not null)
- `email` (text, not null)
- `rating` (integer, not null) - 1 to 5
- `feedback_text` (text, not null)
- `suggestions` (text)
- `created_at` (timestamptz, default: now())

## 2. Security

- Enable RLS on all tables
- Create helper function to check user role
- Admins (teachers) have full access to most tables
- Students can read their own data and create submissions
- Public can submit feedback
- First registered user becomes admin

## 3. Notes

- All timestamps use timestamptz for timezone awareness
- UUIDs used for all primary keys
- Foreign keys ensure referential integrity
- JSONB used for flexible data structures (test cases, answers)
*/

-- Create user_role enum
CREATE TYPE user_role AS ENUM ('student', 'teacher');

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE,
  username text UNIQUE,
  full_name text,
  role user_role DEFAULT 'student'::user_role NOT NULL,
  avatar_url text,
  created_at timestamptz DEFAULT now()
);

-- Create study_materials table
CREATE TABLE IF NOT EXISTS study_materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  file_url text NOT NULL,
  file_type text NOT NULL,
  uploaded_by uuid REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Create assignments table
CREATE TABLE IF NOT EXISTS assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  deadline timestamptz NOT NULL,
  max_marks integer NOT NULL,
  created_by uuid REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Create submissions table
CREATE TABLE IF NOT EXISTS submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id uuid REFERENCES assignments(id) ON DELETE CASCADE,
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  content text NOT NULL,
  file_url text,
  marks integer,
  feedback text,
  submitted_at timestamptz DEFAULT now(),
  UNIQUE(assignment_id, student_id)
);

-- Create quizzes table
CREATE TABLE IF NOT EXISTS quizzes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  time_limit integer NOT NULL,
  created_by uuid REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Create quiz_questions table
CREATE TABLE IF NOT EXISTS quiz_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id uuid REFERENCES quizzes(id) ON DELETE CASCADE,
  question text NOT NULL,
  option_a text NOT NULL,
  option_b text NOT NULL,
  option_c text NOT NULL,
  option_d text NOT NULL,
  correct_answer text NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D')),
  order_num integer NOT NULL
);

-- Create quiz_attempts table
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id uuid REFERENCES quizzes(id) ON DELETE CASCADE,
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  answers jsonb NOT NULL,
  score integer NOT NULL,
  total_questions integer NOT NULL,
  completed_at timestamptz DEFAULT now()
);

-- Create coding_problems table
CREATE TABLE IF NOT EXISTS coding_problems (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  input_format text NOT NULL,
  output_format text NOT NULL,
  constraints text,
  sample_input text NOT NULL,
  sample_output text NOT NULL,
  test_cases jsonb NOT NULL,
  difficulty text NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  created_by uuid REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Create coding_submissions table
CREATE TABLE IF NOT EXISTS coding_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  problem_id uuid REFERENCES coding_problems(id) ON DELETE CASCADE,
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  code text NOT NULL,
  language text NOT NULL CHECK (language IN ('javascript', 'python', 'cpp')),
  status text NOT NULL CHECK (status IN ('pending', 'passed', 'failed')),
  test_results jsonb,
  submitted_at timestamptz DEFAULT now()
);

-- Create announcements table
CREATE TABLE IF NOT EXISTS announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  created_by uuid REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  content text NOT NULL,
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create feedback table
CREATE TABLE IF NOT EXISTS feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  feedback_text text NOT NULL,
  suggestions text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE coding_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE coding_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user is teacher
CREATE OR REPLACE FUNCTION is_teacher(uid uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = uid AND p.role = 'teacher'::user_role
  );
$$;

-- Trigger to create profile for new users (first user becomes teacher)
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  user_count int;
BEGIN
  IF OLD IS DISTINCT FROM NULL AND OLD.confirmed_at IS NULL AND NEW.confirmed_at IS NOT NULL THEN
    SELECT COUNT(*) INTO user_count FROM profiles;
    
    INSERT INTO profiles (id, email, username, role)
    VALUES (
      NEW.id,
      NEW.email,
      COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
      CASE WHEN user_count = 0 THEN 'teacher'::user_role ELSE 'student'::user_role END
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;
CREATE TRIGGER on_auth_user_confirmed
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- RLS Policies for profiles
CREATE POLICY "Users can view all profiles" ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- RLS Policies for study_materials
CREATE POLICY "Everyone can view study materials" ON study_materials
  FOR SELECT USING (true);

CREATE POLICY "Teachers can insert study materials" ON study_materials
  FOR INSERT WITH CHECK (is_teacher(auth.uid()));

CREATE POLICY "Teachers can update own study materials" ON study_materials
  FOR UPDATE USING (is_teacher(auth.uid()) AND uploaded_by = auth.uid());

CREATE POLICY "Teachers can delete own study materials" ON study_materials
  FOR DELETE USING (is_teacher(auth.uid()) AND uploaded_by = auth.uid());

-- RLS Policies for assignments
CREATE POLICY "Everyone can view assignments" ON assignments
  FOR SELECT USING (true);

CREATE POLICY "Teachers can insert assignments" ON assignments
  FOR INSERT WITH CHECK (is_teacher(auth.uid()));

CREATE POLICY "Teachers can update own assignments" ON assignments
  FOR UPDATE USING (is_teacher(auth.uid()) AND created_by = auth.uid());

CREATE POLICY "Teachers can delete own assignments" ON assignments
  FOR DELETE USING (is_teacher(auth.uid()) AND created_by = auth.uid());

-- RLS Policies for submissions
CREATE POLICY "Students can view own submissions" ON submissions
  FOR SELECT USING (auth.uid() = student_id OR is_teacher(auth.uid()));

CREATE POLICY "Students can insert own submissions" ON submissions
  FOR INSERT WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students can update own submissions" ON submissions
  FOR UPDATE USING (auth.uid() = student_id AND marks IS NULL);

CREATE POLICY "Teachers can update submissions for grading" ON submissions
  FOR UPDATE USING (is_teacher(auth.uid()));

-- RLS Policies for quizzes
CREATE POLICY "Everyone can view quizzes" ON quizzes
  FOR SELECT USING (true);

CREATE POLICY "Teachers can insert quizzes" ON quizzes
  FOR INSERT WITH CHECK (is_teacher(auth.uid()));

CREATE POLICY "Teachers can update own quizzes" ON quizzes
  FOR UPDATE USING (is_teacher(auth.uid()) AND created_by = auth.uid());

CREATE POLICY "Teachers can delete own quizzes" ON quizzes
  FOR DELETE USING (is_teacher(auth.uid()) AND created_by = auth.uid());

-- RLS Policies for quiz_questions
CREATE POLICY "Everyone can view quiz questions" ON quiz_questions
  FOR SELECT USING (true);

CREATE POLICY "Teachers can manage quiz questions" ON quiz_questions
  FOR ALL USING (is_teacher(auth.uid()));

-- RLS Policies for quiz_attempts
CREATE POLICY "Students can view own attempts" ON quiz_attempts
  FOR SELECT USING (auth.uid() = student_id OR is_teacher(auth.uid()));

CREATE POLICY "Students can insert own attempts" ON quiz_attempts
  FOR INSERT WITH CHECK (auth.uid() = student_id);

-- RLS Policies for coding_problems
CREATE POLICY "Everyone can view coding problems" ON coding_problems
  FOR SELECT USING (true);

CREATE POLICY "Teachers can insert coding problems" ON coding_problems
  FOR INSERT WITH CHECK (is_teacher(auth.uid()));

CREATE POLICY "Teachers can update own coding problems" ON coding_problems
  FOR UPDATE USING (is_teacher(auth.uid()) AND created_by = auth.uid());

CREATE POLICY "Teachers can delete own coding problems" ON coding_problems
  FOR DELETE USING (is_teacher(auth.uid()) AND created_by = auth.uid());

-- RLS Policies for coding_submissions
CREATE POLICY "Students can view own coding submissions" ON coding_submissions
  FOR SELECT USING (auth.uid() = student_id OR is_teacher(auth.uid()));

CREATE POLICY "Students can insert own coding submissions" ON coding_submissions
  FOR INSERT WITH CHECK (auth.uid() = student_id);

-- RLS Policies for announcements
CREATE POLICY "Everyone can view announcements" ON announcements
  FOR SELECT USING (true);

CREATE POLICY "Teachers can insert announcements" ON announcements
  FOR INSERT WITH CHECK (is_teacher(auth.uid()));

CREATE POLICY "Teachers can update own announcements" ON announcements
  FOR UPDATE USING (is_teacher(auth.uid()) AND created_by = auth.uid());

CREATE POLICY "Teachers can delete own announcements" ON announcements
  FOR DELETE USING (is_teacher(auth.uid()) AND created_by = auth.uid());

-- RLS Policies for messages
CREATE POLICY "Users can view own messages" ON messages
  FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can insert messages" ON messages
  FOR INSERT WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can update own received messages" ON messages
  FOR UPDATE USING (auth.uid() = receiver_id);

-- RLS Policies for feedback
CREATE POLICY "Everyone can insert feedback" ON feedback
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Teachers can view all feedback" ON feedback
  FOR SELECT USING (is_teacher(auth.uid()));

-- Create storage bucket for study materials
INSERT INTO storage.buckets (id, name, public)
VALUES ('app-7phodt6r9n29_study_materials', 'app-7phodt6r9n29_study_materials', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for study materials
CREATE POLICY "Anyone can view study materials" ON storage.objects
  FOR SELECT USING (bucket_id = 'app-7phodt6r9n29_study_materials');

CREATE POLICY "Teachers can upload study materials" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'app-7phodt6r9n29_study_materials' AND
    is_teacher(auth.uid())
  );

CREATE POLICY "Teachers can update own study materials" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'app-7phodt6r9n29_study_materials' AND
    is_teacher(auth.uid())
  );

CREATE POLICY "Teachers can delete own study materials" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'app-7phodt6r9n29_study_materials' AND
    is_teacher(auth.uid())
  );