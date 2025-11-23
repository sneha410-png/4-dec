import { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { BookOpen, FileText, Brain, Code, Bell, MessageSquare, TrendingUp, RefreshCw } from 'lucide-react';
import { useAuth } from 'miaoda-auth-react';
import { useUnit } from '@/contexts/UnitContext';
import { useNavigate } from 'react-router-dom';
import StudyMaterialsView from '@/components/dashboard/StudyMaterialsView';
import AssignmentsView from '@/components/dashboard/AssignmentsView';
import QuizzesView from '@/components/dashboard/QuizzesView';
import AnnouncementsView from '@/components/dashboard/AnnouncementsView';
import MessagesView from '@/components/dashboard/MessagesView';
import PerformanceView from '@/components/dashboard/PerformanceView';
import StudentCodingProblems from '@/components/coding/StudentCodingProblems';
import type { Profile } from '@/types/types';

export default function StudentDashboard() {
  const { user } = useAuth();
  const { language, unit } = useUnit();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
  }, [user]);

  const handleChangeUnit = () => {
    navigate('/unit-selection');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="container mx-auto p-4 xl:p-8">
        {/* Profile Card */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold">
                  {profile?.full_name?.charAt(0) || profile?.username?.charAt(0) || 'S'}
                </div>
                <div>
                  <CardTitle className="text-2xl">{profile?.full_name || profile?.username}</CardTitle>
                  <CardDescription>Student Dashboard</CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-sm font-medium text-muted-foreground">
                    {profile?.role === 'teacher' ? 'Current Managing Path' : 'Current Learning Path'}
                  </div>
                  <div className="text-lg font-bold">{language} - Unit {unit}</div>
                </div>
                <Button onClick={handleChangeUnit} variant="outline" size="sm">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Change Unit
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Main Content */}
        <Tabs defaultValue="materials" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4 xl:grid-cols-7 gap-1">
            <TabsTrigger value="materials">
              <BookOpen className="w-4 h-4 mr-2" />
              <span className="hidden xl:inline">Materials</span>
            </TabsTrigger>
            <TabsTrigger value="assignments">
              <FileText className="w-4 h-4 mr-2" />
              <span className="hidden xl:inline">Assignments</span>
            </TabsTrigger>
            <TabsTrigger value="quizzes">
              <Brain className="w-4 h-4 mr-2" />
              <span className="hidden xl:inline">Quizzes</span>
            </TabsTrigger>
            <TabsTrigger value="coding">
              <Code className="w-4 h-4 mr-2" />
              <span className="hidden xl:inline">Coding</span>
            </TabsTrigger>
            <TabsTrigger value="performance">
              <TrendingUp className="w-4 h-4 mr-2" />
              <span className="hidden xl:inline">Performance</span>
            </TabsTrigger>
            <TabsTrigger value="announcements">
              <Bell className="w-4 h-4 mr-2" />
              <span className="hidden xl:inline">Announcements</span>
            </TabsTrigger>
            <TabsTrigger value="messages">
              <MessageSquare className="w-4 h-4 mr-2" />
              <span className="hidden xl:inline">Messages</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="materials">
            <StudyMaterialsView />
          </TabsContent>

          <TabsContent value="assignments">
            <AssignmentsView />
          </TabsContent>

          <TabsContent value="quizzes">
            <QuizzesView />
          </TabsContent>

          <TabsContent value="coding">
            <StudentCodingProblems />
          </TabsContent>

          <TabsContent value="performance">
            <PerformanceView />
          </TabsContent>

          <TabsContent value="announcements">
            <AnnouncementsView />
          </TabsContent>

          <TabsContent value="messages">
            <MessagesView />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
