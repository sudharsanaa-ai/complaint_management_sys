import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  Activity, 
  History, 
  LogOut, 
  Settings, 
  ShieldCheck,
  Search,
  Bell,
  User,
  ChevronDown
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { supabase } from '@/src/lib/supabase';

interface SidebarProps {
  role: 'student' | 'admin';
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
}

export function Sidebar({ role, activeTab, onTabChange, onLogout }: SidebarProps) {
  const menuItems = role === 'student' ? [
    { id: 'home', label: 'Home', icon: LayoutDashboard },
    { id: 'new', label: 'New Ticket', icon: PlusCircle },
    { id: 'track', label: 'Track Status', icon: Activity },
    { id: 'history', label: 'History', icon: History },
  ] : [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'tickets', label: 'Manage Tickets', icon: ShieldCheck },
    { id: 'staff', label: 'Staff Directory', icon: User },
    { id: 'reports', label: 'Reports', icon: Activity },
  ];

  return (
    <aside className="h-screen w-64 fixed left-0 top-0 bg-surface-container-low flex flex-col p-6 gap-4 z-40">
      <div className="mb-8 px-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-on-primary">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h2 className="font-headline font-black text-primary tracking-tighter text-lg leading-tight">
              {role === 'student' ? 'Student Portal' : 'Admin Portal'}
            </h2>
            <p className="text-[10px] text-on-surface-variant font-medium uppercase tracking-widest">
              {role === 'student' ? 'Resolution Center' : 'Management Suite'}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 flex flex-col gap-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300",
              activeTab === item.id 
                ? "bg-surface-container-lowest text-primary shadow-sm scale-[0.98]" 
                : "text-on-surface-variant hover:bg-surface-container transition-colors"
            )}
          >
            <item.icon size={20} />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-auto space-y-4">
        {role === 'student' && (
          <div className="bg-primary/5 p-4 rounded-xl">
            <p className="text-xs font-bold text-primary mb-1">Need Assistance?</p>
            <p className="text-[10px] text-on-surface-variant">Our support team is available 24/7 for critical issues.</p>
          </div>
        )}
        
        {role === 'admin' && (
          <div className="px-4 py-3 mb-4 rounded-xl bg-primary-container/10">
            <p className="text-[10px] uppercase font-bold text-primary tracking-widest">System Health: Optimal</p>
            <div className="w-full bg-primary/20 h-1 rounded-full mt-2">
              <div className="bg-primary h-1 rounded-full w-[92%]"></div>
            </div>
          </div>
        )}

        <button className="w-full flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-surface-container transition-colors rounded-xl">
          <Settings size={20} />
          <span className="font-medium">Settings</span>
        </button>
        
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-error hover:bg-error-container/20 transition-colors rounded-xl"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}

export function Header({ title, userRole }: { title: string, userRole: string }) {
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        setProfile(data);
      }
    };
    fetchProfile();
  }, []);

  return (
    <header className="fixed top-0 right-0 left-64 z-30 bg-surface/60 backdrop-blur-xl px-8 py-4 flex justify-between items-center shadow-sm">
      <h1 className="font-headline font-black text-2xl text-primary tracking-tighter">{title}</h1>
      
      <div className="flex items-center gap-6">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={16} />
          <input 
            className="bg-surface-container-high border-none rounded-full py-2 pl-10 pr-4 text-sm w-64 focus:ring-2 focus:ring-primary/20" 
            placeholder="Search records..." 
            type="text"
          />
        </div>
        
        <div className="flex items-center gap-4">
          <button className="text-on-surface-variant hover:text-primary transition-colors relative">
            <Bell size={20} />
            <span className="absolute top-0 right-0 w-2 h-2 bg-error rounded-full border-2 border-surface"></span>
          </button>
          
          <div className="flex items-center gap-3 pl-4 border-l border-outline-variant/30">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold leading-none">
                {profile?.full_name || (userRole === 'admin' ? 'Admin Profile' : 'Student Profile')}
              </p>
              <p className="text-[10px] text-on-surface-variant font-medium">
                {profile?.student_id ? `ID: ${profile.student_id}` : (userRole === 'admin' ? 'Chief Coordinator' : 'Computer Science Dept')}
              </p>
            </div>
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-sm">
              <img 
                alt="User profile" 
                src={`https://picsum.photos/seed/${profile?.full_name || 'user'}/100/100`} 
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
