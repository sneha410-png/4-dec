import { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from 'miaoda-auth-react';
import { useToast } from '@/hooks/use-toast';
import { BookOpen, UserCheck, Check } from 'lucide-react';
import type { UnitWithEnrollment, Profile } from '@/types/types';

interface UnitSelectionProps {
  onUnitSelect?: (unitId: string | null) => void;
  selectedUnitId?: string | null;
}

export default function UnitSelection({ onUnitSelect, selectedUnitId }: UnitSelectionProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [units, setUnits] = useState<UnitWithEnrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUnits();
  }, [user]);

  const fetchUnits = async () => {
    if (!user) return;

    // Fetch all units with teacher info
    const { data: unitsData } = await supabase
      .from('units')
      .select('*, teacher:teacher_id(id, username, full_name)')
      .order('name', { ascending: true });

    // Fetch student's enrollments
    const { data: enrollmentsData } = await supabase
      .from('student_enrollments')
      .select('unit_id')
      .eq('student_id', user.id);

    const enrolledUnitIds = new Set(
      (enrollmentsData || []).map(e => e.unit_id)
    );

    const unitsWithEnrollment = (unitsData || []).map(unit => ({
      ...unit,
      isEnrolled: enrolledUnitIds.has(unit.id)
    }));

    setUnits(unitsWithEnrollment);
    setLoading(false);
  };

  const handleEnroll = async (unitId: string) => {
    if (!user) return;

    const { error } = await supabase
      .from('student_enrollments')
      .insert({
        student_id: user.id,
        unit_id: unitId
      });

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Success',
        description: 'Enrolled in unit successfully'
      });
      fetchUnits();
    }
  };

  const handleUnenroll = async (unitId: string) => {
    if (!user) return;
    if (!confirm('Are you sure you want to unenroll from this unit?')) return;

    const { error } = await supabase
      .from('student_enrollments')
      .delete()
      .eq('student_id', user.id)
      .eq('unit_id', unitId);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Success',
        description: 'Unenrolled from unit'
      });
      fetchUnits();
      if (selectedUnitId === unitId && onUnitSelect) {
        onUnitSelect(null);
      }
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading available units...</div>;
  }

  const enrolledUnits = units.filter(u => u.isEnrolled);
  const availableUnits = units.filter(u => !u.isEnrolled);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">My Enrolled Units</h2>
        {enrolledUnits.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>You haven't enrolled in any units yet. Browse available units below.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid xl:grid-cols-3 gap-4">
            {enrolledUnits.map((unit) => (
              <Card 
                key={unit.id}
                className={`cursor-pointer transition-all ${
                  selectedUnitId === unit.id 
                    ? 'ring-2 ring-primary' 
                    : 'hover:shadow-lg'
                }`}
                onClick={() => onUnitSelect?.(unit.id)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-primary" />
                        {unit.name}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        Code: {unit.code}
                      </CardDescription>
                    </div>
                    {selectedUnitId === unit.id && (
                      <Check className="w-5 h-5 text-primary" />
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {unit.description && (
                    <p className="text-sm text-muted-foreground">{unit.description}</p>
                  )}
                  <div className="flex items-center gap-2 text-sm">
                    <UserCheck className="w-4 h-4" />
                    <span>Teacher: {unit.teacher?.full_name || unit.teacher?.username}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        onUnitSelect?.(unit.id);
                      }}
                    >
                      View Content
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUnenroll(unit.id);
                      }}
                    >
                      Unenroll
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4">Available Units</h2>
        {availableUnits.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              <p>No more units available. You're enrolled in all available units!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid xl:grid-cols-3 gap-4">
            {availableUnits.map((unit) => (
              <Card key={unit.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-primary" />
                    {unit.name}
                  </CardTitle>
                  <CardDescription>Code: {unit.code}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {unit.description && (
                    <p className="text-sm text-muted-foreground">{unit.description}</p>
                  )}
                  <div className="flex items-center gap-2 text-sm">
                    <UserCheck className="w-4 h-4" />
                    <span>Teacher: {unit.teacher?.full_name || unit.teacher?.username}</span>
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => handleEnroll(unit.id)}
                  >
                    Enroll Now
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
