import { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, Trash2, Loader2 } from 'lucide-react';
import { useAuth } from 'miaoda-auth-react';
import { useToast } from '@/hooks/use-toast';
import { useUnit } from '@/contexts/UnitContext';
import type { StudyMaterial, Profile } from '@/types/types';

export default function StudyMaterialsManage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { language, unit } = useUnit();
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [teacherProfile, setTeacherProfile] = useState<Profile | null>(null);

  useEffect(() => {
    fetchMaterials();
    fetchTeacherProfile();

    // Subscribe to real-time changes
    const channel = supabase
      .channel('study_materials_manage_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'study_materials'
        },
        () => {
          fetchMaterials();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchTeacherProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    setTeacherProfile(data);
  };

  const fetchMaterials = async () => {
    const { data } = await supabase
      .from('study_materials')
      .select('*')
      .order('created_at', { ascending: false });

    setMaterials(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  const createAnnouncement = async (contentType: string, title: string, language: string, unit: number) => {
    if (!user || !teacherProfile) return;

    const teacherName = teacherProfile.full_name || teacherProfile.username || 'A teacher';
    const message = `📚 New ${contentType} posted by ${teacherName}: "${title}" for ${language} - Unit ${unit}`;

    await supabase.from('announcements').insert({
      title: `New ${contentType} Available`,
      content: message,
      posted_by: user.id,
      recipient_type: 'students'
    });
  };

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;

    setUploading(true);
    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const fileType = formData.get('fileType') as string;
    const file = formData.get('file') as File;

    if (!file) {
      toast({
        title: 'Error',
        description: 'Please select a file',
        variant: 'destructive'
      });
      setUploading(false);
      return;
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('app-7phodt6r9n29_study_materials')
      .upload(filePath, file);

    if (uploadError) {
      toast({
        title: 'Upload Failed',
        description: uploadError.message,
        variant: 'destructive'
      });
      setUploading(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('app-7phodt6r9n29_study_materials')
      .getPublicUrl(filePath);

    const { error: insertError } = await supabase.from('study_materials').insert({
      title,
      description,
      file_url: publicUrl,
      file_type: fileType,
      uploaded_by: user.id
    });

    if (insertError) {
      toast({
        title: 'Error',
        description: insertError.message,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Success',
        description: 'Material uploaded successfully'
      });
      
      // Create announcement for students
      await createAnnouncement('Study Material', title, language, unit);
      
      setDialogOpen(false);
      fetchMaterials();
      (e.target as HTMLFormElement).reset();
    }

    setUploading(false);
  };

  const handleDelete = async (id: string, fileUrl: string) => {
    const { error } = await supabase.from('study_materials').delete().eq('id', id);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Success',
        description: 'Material deleted successfully'
      });
      fetchMaterials();
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading materials...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Manage Study Materials</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Upload className="w-4 h-4 mr-2" />
              Upload Material
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Upload Study Material</DialogTitle>
              <DialogDescription>Add a new study material for students</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleUpload} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" required disabled={uploading} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" disabled={uploading} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fileType">File Type</Label>
                <Select name="fileType" required disabled={uploading}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select file type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="image">Image</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="file">File</Label>
                <Input id="file" name="file" type="file" required disabled={uploading} />
              </div>
              <Button type="submit" className="w-full" disabled={uploading}>
                {uploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Upload
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {materials.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No materials uploaded yet
          </CardContent>
        </Card>
      ) : (
        <div className="grid xl:grid-cols-2 gap-4">
          {materials.map((material) => (
            <Card key={material.id}>
              <CardHeader>
                <CardTitle>{material.title}</CardTitle>
                {material.description && <CardDescription>{material.description}</CardDescription>}
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    {new Date(material.created_at).toLocaleDateString()}
                  </span>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Study Material</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete this study material? This action cannot be undone. 
                          The file will be permanently removed from storage.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(material.id, material.file_url)}>
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
