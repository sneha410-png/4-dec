/*
# Update User Role Assignment

## Changes
- Modify the handle_new_user trigger to use the role from user metadata during signup
- Users can now choose to be a student or teacher during registration
- First user is no longer automatically made a teacher

## Security
- Role is set based on user's choice during signup
- Default role is 'student' if not specified
*/

-- Drop the existing trigger and function
DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();

-- Create updated function to handle new user registration
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  user_role user_role;
BEGIN
  -- Only insert when user is confirmed
  IF OLD IS DISTINCT FROM NULL AND OLD.confirmed_at IS NULL AND NEW.confirmed_at IS NOT NULL THEN
    -- Get role from metadata, default to 'student'
    user_role := COALESCE(
      (NEW.raw_user_meta_data->>'role')::user_role,
      'student'::user_role
    );
    
    -- Insert profile with role from metadata
    INSERT INTO profiles (id, email, username, full_name, role)
    VALUES (
      NEW.id,
      NEW.email,
      COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
      NEW.raw_user_meta_data->>'full_name',
      user_role
    );
  END IF;
  RETURN NEW;
END;
$$;

-- Recreate the trigger
CREATE TRIGGER on_auth_user_confirmed
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();