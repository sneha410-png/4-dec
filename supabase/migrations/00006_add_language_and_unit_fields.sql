/*
# Add Language and Unit Fields

1. Purpose
   - Add language (C/C++) and unit (1-4) fields to all content tables
   - Enable unit-based organization of all educational content

2. Changes to Tables
   - `study_materials`: Add language and unit columns
   - `assignments`: Add language and unit columns
   - `quizzes`: Add language and unit columns
   - `coding_problems`: Add language_category and unit columns
   - `announcements`: Add language and unit columns (optional, can be global)

3. Data Migration
   - Set default values for existing records to 'C' and unit 1

4. Notes
   - Language options: 'C' or 'C++'
   - Unit options: 1, 2, 3, 4
*/

-- Add language and unit to study_materials
ALTER TABLE study_materials 
ADD COLUMN IF NOT EXISTS language text DEFAULT 'C' NOT NULL,
ADD COLUMN IF NOT EXISTS unit integer DEFAULT 1 NOT NULL CHECK (unit >= 1 AND unit <= 4);

-- Add language and unit to assignments
ALTER TABLE assignments 
ADD COLUMN IF NOT EXISTS language text DEFAULT 'C' NOT NULL,
ADD COLUMN IF NOT EXISTS unit integer DEFAULT 1 NOT NULL CHECK (unit >= 1 AND unit <= 4);

-- Add language and unit to quizzes
ALTER TABLE quizzes 
ADD COLUMN IF NOT EXISTS language text DEFAULT 'C' NOT NULL,
ADD COLUMN IF NOT EXISTS unit integer DEFAULT 1 NOT NULL CHECK (unit >= 1 AND unit <= 4);

-- Add language_category and unit to coding_problems
ALTER TABLE coding_problems 
ADD COLUMN IF NOT EXISTS language_category text DEFAULT 'C' NOT NULL,
ADD COLUMN IF NOT EXISTS unit integer DEFAULT 1 NOT NULL CHECK (unit >= 1 AND unit <= 4);

-- Add language and unit to announcements (optional - can be NULL for global announcements)
ALTER TABLE announcements 
ADD COLUMN IF NOT EXISTS language text,
ADD COLUMN IF NOT EXISTS unit integer CHECK (unit IS NULL OR (unit >= 1 AND unit <= 4));

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_study_materials_language_unit ON study_materials(language, unit);
CREATE INDEX IF NOT EXISTS idx_assignments_language_unit ON assignments(language, unit);
CREATE INDEX IF NOT EXISTS idx_quizzes_language_unit ON quizzes(language, unit);
CREATE INDEX IF NOT EXISTS idx_coding_problems_language_unit ON coding_problems(language_category, unit);
CREATE INDEX IF NOT EXISTS idx_announcements_language_unit ON announcements(language, unit);
