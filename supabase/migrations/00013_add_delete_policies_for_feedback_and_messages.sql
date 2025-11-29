/*
# Add Delete Policies for Feedback and Messages

## Overview
This migration adds DELETE policies to the feedback and messages tables to allow proper deletion functionality.

## Changes

### 1. Feedback Table
- Add policy allowing teachers to delete any feedback
- Teachers need to manage and remove inappropriate or outdated feedback

### 2. Messages Table
- Add policy allowing users to delete their own sent messages
- Users can clean up their message history

## Security
- Teachers can delete all feedback (admin function)
- Users can only delete messages they sent (not received messages)
- Policies enforce proper authorization through RLS

## Notes
- These policies enable the delete functionality in FeedbackView and MessagesView components
- Deletion is permanent and cannot be undone
*/

-- Allow teachers to delete any feedback
CREATE POLICY "Teachers can delete feedback" ON feedback
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'teacher'
    )
  );

-- Allow users to delete their own sent messages
CREATE POLICY "Users can delete own sent messages" ON messages
  FOR DELETE
  TO authenticated
  USING (sender_id = auth.uid());
