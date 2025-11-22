/*
# Add recipient targeting to announcements

1. Changes
  - Add `recipient_type` to announcements table (all, students, teachers)
  - Add `recipient_id` to announcements for specific user targeting
  
2. Purpose
  - Allow teachers to target announcements to specific groups
  - Enable filtering of announcements based on recipient
*/

-- Add recipient fields to announcements
ALTER TABLE announcements 
ADD COLUMN IF NOT EXISTS recipient_type text DEFAULT 'all' CHECK (recipient_type IN ('all', 'students', 'teachers', 'specific'));

ALTER TABLE announcements 
ADD COLUMN IF NOT EXISTS recipient_id uuid REFERENCES profiles(id);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_announcements_recipient ON announcements(recipient_type, recipient_id);