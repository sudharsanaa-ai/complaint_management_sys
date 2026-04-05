import { useState, useEffect } from 'react';
import { LoginView } from './views/LoginView';
import { StudentDashboard } from './views/StudentDashboard';
import { AdminDashboard } from './views/AdminDashboard';
import { supabase } from './lib/supabase';

type ViewState = 'login' | 'student' | 'admin';

export default function App() {
  const [view, setView] = useState<ViewState>('login');
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setUser(session.user);
        // Fetch profile to get role
        supabase
          .from('profiles')
          .select('role')
          .eq('id', session.user.id)
          .single()
          .then(({ data }) => {
            if (data) setView(data.role as ViewState);
          });
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setUser(session.user);
      } else {
        setUser(null);
        setView('login');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogin = (role: 'student' | 'admin', loggedInUser: any) => {
    setUser(loggedInUser);
    setView(role);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setView('login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {view === 'login' && <LoginView onLogin={handleLogin} />}
      {view === 'student' && <StudentDashboard user={user} onLogout={handleLogout} />}
      {view === 'admin' && <AdminDashboard user={user} onLogout={handleLogout} />}
    </div>
  );
}
