import { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bell } from 'lucide-react';
import { useAuth } from 'miaoda-auth-react';
import type { Announcement, Profile } from '@/types/types';

interface AnnouncementWithProfile extends Announcement {
  profile?: Profile;
}

export default function AnnouncementsView() {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState<AnnouncementWithProfile[]>([]);
  const [userProfile, setUserProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchUserProfile();
    }
  }, [user]);

  useEffect(() => {
    if (userProfile) {
      fetchAnnouncements();

      // Subscribe to real-time changes for announcements
      const channel = supabase
        .channel('announcements_changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'announcements'
          },
          () => {
            fetchAnnouncements();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [userProfile]);

  const fetchUserProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    setUserProfile(data);
  };

  const fetchAnnouncements = async () => {
    if (!user || !userProfile) return;

    const { data } = await supabase
      .from('announcements')
      .select('*, profile:profiles(*)')
      .or(`recipient_type.eq.all,recipient_type.eq.${userProfile.role}s,and(recipient_type.eq.specific,recipient_id.eq.${user.id})`)
      .order('created_at', { ascending: false });

    setAnnouncements(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  if (loading) {
    return <div className="text-center py-8">Loading announcements...</div>;
  }

  return (
    <div className="space-y-4">
      {announcements.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No announcements yet
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {announcements.map((announcement) => (
            <Card key={announcement.id}>
              <CardHeader>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-yellow/10 flex items-center justify-center flex-shrink-0">
                    <Bell className="w-5 h-5 text-yellow" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-lg">{announcement.title}</CardTitle>
                    <CardDescription>
                      By {announcement.profile?.full_name || announcement.profile?.username} •{' '}
                      {new Date(announcement.created_at).toLocaleString()}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{announcement.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
