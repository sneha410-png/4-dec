import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Code2, BookOpen, ArrowRight } from 'lucide-react';
import { useUnit } from '@/contexts/UnitContext';
import { useAuth } from 'miaoda-auth-react';
import { supabase } from '@/db/supabase';
import type { Profile } from '@/types/types';

export default function UnitSelection() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { setLanguage, setUnit } = useUnit();
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const [selectedUnit, setSelectedUnit] = useState<number>(0);
  const [userProfile, setUserProfile] = useState<Profile | null>(null);

  useEffect(() => {
    if (user) {
      fetchUserProfile();
    }
  }, [user]);

  const fetchUserProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    setUserProfile(data);
  };

  const handleContinue = () => {
    if (selectedLanguage && selectedUnit) {
      setLanguage(selectedLanguage);
      setUnit(selectedUnit);
      navigate('/dashboard');
    }
  };

  const languages = [
    {
      id: 'C',
      name: 'C Programming',
      description: 'Learn the fundamentals of C programming language',
      icon: Code2,
      color: 'bg-blue-500'
    },
    {
      id: 'C++',
      name: 'C++ Programming',
      description: 'Master object-oriented programming with C++',
      icon: Code2,
      color: 'bg-purple-500'
    }
  ];

  const units = [
    { id: 1, name: 'Unit 1', description: 'Introduction & Basics' },
    { id: 2, name: 'Unit 2', description: 'Intermediate Concepts' },
    { id: 3, name: 'Unit 3', description: 'Advanced Topics' },
    { id: 4, name: 'Unit 4', description: 'Expert Level' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            {userProfile?.role === 'teacher' ? 'Select Your Managing Path' : 'Select Your Learning Path'}
          </h1>
          <p className="text-muted-foreground text-lg">
            {userProfile?.role === 'teacher' 
              ? 'Choose a programming language and unit to manage content'
              : 'Choose a programming language and unit to begin your journey'}
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <Code2 className="w-6 h-6" />
              Programming Language
            </h2>
            <div className="grid xl:grid-cols-2 gap-4">
              {languages.map((lang) => (
                <Card
                  key={lang.id}
                  className={`cursor-pointer transition-all hover:shadow-lg ${
                    selectedLanguage === lang.id
                      ? 'ring-2 ring-primary shadow-lg'
                      : 'hover:border-primary/50'
                  }`}
                  onClick={() => setSelectedLanguage(lang.id)}
                >
                  <CardHeader>
                    <div className="flex items-center gap-4">
                      <div className={`${lang.color} p-3 rounded-lg`}>
                        <lang.icon className="w-8 h-8 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-xl">{lang.name}</CardTitle>
                        <CardDescription>{lang.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>

          {selectedLanguage && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
                <BookOpen className="w-6 h-6" />
                Select Unit
              </h2>
              <div className="grid xl:grid-cols-4 gap-4">
                {units.map((unit) => (
                  <Card
                    key={unit.id}
                    className={`cursor-pointer transition-all hover:shadow-lg ${
                      selectedUnit === unit.id
                        ? 'ring-2 ring-primary shadow-lg bg-primary/5'
                        : 'hover:border-primary/50'
                    }`}
                    onClick={() => setSelectedUnit(unit.id)}
                  >
                    <CardHeader>
                      <CardTitle className="text-lg">{unit.name}</CardTitle>
                      <CardDescription className="text-sm">
                        {unit.description}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>

        {selectedLanguage && selectedUnit > 0 && (
          <div className="flex justify-center animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Button
              size="lg"
              onClick={handleContinue}
              className="text-lg px-8 py-6"
            >
              Continue to Dashboard
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
