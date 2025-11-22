import { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BookOpen, FileText, Brain, Code, Bell, MessageSquare, Star, TrendingUp, Layers } from 'lucide-react';
import { useAuth } from 'miaoda-auth-react';
import StudyMaterialsManage from '@/components/dashboard/StudyMaterialsManage';
import AssignmentsManage from '@/components/dashboard/AssignmentsManage';
import QuizzesManage from '@/components/dashboard/QuizzesManage';
import AnnouncementsManage from '@/components/dashboard/AnnouncementsManage';
import MessagesView from '@/components/dashboard/MessagesView';
import FeedbackView from '@/components/dashboard/FeedbackView';
import StudentPerformance from '@/components/dashboard/StudentPerformance';
import UnitsManage from '@/components/dashboard/UnitsManage';
import CreateCodingProblem from '@/components/coding/CreateCodingProblem';
import GradeSubmissions from '@/components/coding/GradeSubmissions';
import type { Profile } from '@/types/types';

export default function TeacherDashboard() {
  const { user } = useAuth();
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
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold">
                {profile?.full_name?.charAt(0) || profile?.username?.charAt(0) || 'T'}
              </div>
              <div>
                <CardTitle className="text-2xl">{profile?.full_name || profile?.username}</CardTitle>
                <CardDescription>Teacher Dashboard</CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Main Content */}
        <Tabs defaultValue="units" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3 xl:grid-cols-9 gap-1">
            <TabsTrigger value="units">
              <Layers className="w-4 h-4 mr-2" />
              <span className="hidden xl:inline">Units</span>
            </TabsTrigger>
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
            <TabsTrigger value="feedback">
              <Star className="w-4 h-4 mr-2" />
              <span className="hidden xl:inline">Feedback</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="units">
            <UnitsManage />
          </TabsContent>

          <TabsContent value="materials">
            <StudyMaterialsManage />
          </TabsContent>

          <TabsContent value="assignments">
            <AssignmentsManage />
          </TabsContent>

          <TabsContent value="quizzes">
            <QuizzesManage />
          </TabsContent>

          <TabsContent value="coding">
            <div className="space-y-6">
              <CreateCodingProblem />
              <GradeSubmissions />
            </div>
          </TabsContent>

          <TabsContent value="performance">
            <StudentPerformance />
          </TabsContent>

          <TabsContent value="announcements">
            <AnnouncementsManage />
          </TabsContent>

          <TabsContent value="messages">
            <MessagesView />
          </TabsContent>

          <TabsContent value="feedback">
            <FeedbackView />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
