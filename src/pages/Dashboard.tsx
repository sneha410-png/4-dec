import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/db/supabase';
import { useAuth } from 'miaoda-auth-react';
import { useUnit } from '@/contexts/UnitContext';
import StudentDashboard from './StudentDashboard';
import TeacherDashboard from './TeacherDashboard';
import type { Profile } from '@/types/types';

export default function Dashboard() {
  const { user } = useAuth();
  const { isUnitSelected } = useUnit();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && !isUnitSelected) {
      navigate('/unit-selection');
      return;
    }

    const fetchProfile = async () => {
      if (!user) return;

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (data) {
        setProfile(data);
      }
      setLoading(false);
    };

    fetchProfile();
  }, [user, isUnitSelected, navigate]);

  if (loading || !isUnitSelected) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (profile?.role === 'teacher') {
    return <TeacherDashboard />;
  }

  return <StudentDashboard />;
}
