import { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from 'miaoda-auth-react';
import { useToast } from '@/hooks/use-toast';
import { BookOpen, Plus, Trash2 } from 'lucide-react';
import type { Unit } from '@/types/types';

export default function UnitsManage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchUnits();
  }, [user]);

  const fetchUnits = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('units')
      .select('*')
      .eq('teacher_id', user.id)
      .order('created_at', { ascending: false });

    setUnits(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;

    setSubmitting(true);
    const formData = new FormData(e.currentTarget);

    const { error } = await supabase.from('units').insert({
      teacher_id: user.id,
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      code: formData.get('code') as string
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
        description: 'Unit created successfully'
      });
      setDialogOpen(false);
      (e.target as HTMLFormElement).reset();
      fetchUnits();
    }

    setSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure? This will remove the unit from all associated content.')) return;

    const { error } = await supabase
      .from('units')
      .delete()
      .eq('id', id);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Success',
        description: 'Unit deleted successfully'
      });
      fetchUnits();
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading units...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Manage Units/Subjects</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Unit
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Unit</DialogTitle>
              <DialogDescription>
                Create a subject/course unit (e.g., C Programming, C++, Data Structures)
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <Label htmlFor="name">Unit Name *</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="e.g., C Programming"
                  required
                />
              </div>
              <div>
                <Label htmlFor="code">Unit Code *</Label>
                <Input
                  id="code"
                  name="code"
                  placeholder="e.g., C, CPP, DS"
                  required
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Brief description of this unit"
                  rows={3}
                />
              </div>
              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? 'Creating...' : 'Create Unit'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {units.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No units created yet. Create your first unit to organize your content.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid xl:grid-cols-3 gap-4">
          {units.map((unit) => (
            <Card key={unit.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-primary" />
                      {unit.name}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      Code: {unit.code}
                    </CardDescription>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Unit</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete this unit? This action cannot be undone. 
                          All content associated with this unit (assignments, quizzes, materials, etc.) will also be deleted.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(unit.id)}>
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardHeader>
              {unit.description && (
                <CardContent>
                  <p className="text-sm text-muted-foreground">{unit.description}</p>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
