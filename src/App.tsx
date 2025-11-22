import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import routes from './routes';
import { AuthProvider, RequireAuth } from 'miaoda-auth-react';
import { supabase } from './db/supabase';
import { Toaster } from '@/components/ui/toaster';
import { UnitProvider } from '@/contexts/UnitContext';
import Header from '@/components/common/Header';

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider client={supabase}>
        <UnitProvider>
          <Toaster />
          <RequireAuth whiteList={['/login', '/']}>
            <div className="flex flex-col min-h-screen">
              <Header />
              <main className="flex-grow">
                <Routes>
                  {routes.map((route, index) => (
                    <Route
                      key={index}
                      path={route.path}
                      element={route.element}
                    />
                  ))}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
            </div>
          </RequireAuth>
        </UnitProvider>
      </AuthProvider>
    </Router>
  );
};

export default App;
