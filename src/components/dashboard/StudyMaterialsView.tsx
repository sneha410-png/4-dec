import { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { useUnit } from '@/contexts/UnitContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Download, FileText, Image, Video, Search } from 'lucide-react';
import type { StudyMaterial } from '@/types/types';

export default function StudyMaterialsView() {
  const { language, unit } = useUnit();
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [filteredMaterials, setFilteredMaterials] = useState<StudyMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchMaterials();

    // Subscribe to real-time changes
    const channel = supabase
      .channel('study_materials_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'study_materials',
          filter: `language=eq.${language},unit=eq.${unit}`
        },
        () => {
          fetchMaterials();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [language, unit]);

  useEffect(() => {
    if (searchQuery) {
      const filtered = materials.filter(m =>
        m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredMaterials(filtered);
    } else {
      setFilteredMaterials(materials);
    }
  }, [searchQuery, materials]);

  const fetchMaterials = async () => {
    const { data } = await supabase
      .from('study_materials')
      .select('*')
      .eq('language', language)
      .eq('unit', unit)
      .order('created_at', { ascending: false });

    setMaterials(Array.isArray(data) ? data : []);
    setFilteredMaterials(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.includes('pdf')) return <FileText className="w-6 h-6 text-destructive" />;
    if (fileType.includes('image')) return <Image className="w-6 h-6 text-teal" />;
    if (fileType.includes('video')) return <Video className="w-6 h-6 text-secondary" />;
    return <FileText className="w-6 h-6 text-muted-foreground" />;
  };

  const handleDownload = async (material: StudyMaterial) => {
    try {
      const response = await fetch(material.file_url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = material.title || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download error:', error);
      window.open(material.file_url, '_blank');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading materials...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search materials..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {filteredMaterials.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No study materials available yet
          </CardContent>
        </Card>
      ) : (
        <div className="grid xl:grid-cols-2 gap-4">
          {filteredMaterials.map((material) => (
            <Card key={material.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="mt-1">{getFileIcon(material.file_type)}</div>
                    <div>
                      <CardTitle className="text-lg">{material.title}</CardTitle>
                      {material.description && (
                        <CardDescription className="mt-1">{material.description}</CardDescription>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    {new Date(material.created_at).toLocaleDateString()}
                  </span>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" asChild>
                      <a href={material.file_url} target="_blank" rel="noopener noreferrer">
                        View
                      </a>
                    </Button>
                    <Button size="sm" onClick={() => handleDownload(material)}>
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
