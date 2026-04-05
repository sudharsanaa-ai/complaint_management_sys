import React, { useState } from 'react';
import { Shield, User, Mail, BadgeCheck, ArrowRight, ChevronDown, Loader2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { supabase } from '@/src/lib/supabase';

interface LoginViewProps {
  onLogin: (role: 'student' | 'admin', user: any) => void;
}

export function LoginView({ onLogin }: LoginViewProps) {
  const [role, setRole] = useState<'student' | 'admin'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;

      // Fetch profile to get role
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (profileError) throw profileError;

      onLogin(profile.role, data.user);
    } catch (err: any) {
      setError(err.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-surface">
      {/* Abstract Background Shapes */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[5%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px]"></div>
        <div className="absolute top-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-primary-container/10 blur-[150px]"></div>
        <div className="absolute -bottom-[20%] left-[10%] w-[60%] h-[60%] rounded-full bg-surface-container-highest/20 blur-[180px]"></div>
        <div 
          className="absolute inset-0 opacity-[0.03]" 
          style={{ backgroundImage: 'radial-gradient(#0059bb 1px, transparent 1px)', backgroundSize: '40px 40px' }}
        ></div>
      </div>

      <main className="relative z-10 w-full max-w-md px-6 py-12">
        <div className="glass-card rounded-3xl p-8 md:p-10 shadow-2xl shadow-primary/5 flex flex-col items-center">
          {/* Logo Section */}
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary-container rounded-2xl flex items-center justify-center mb-8 shadow-lg shadow-primary/20">
            <Shield className="text-white" size={32} />
          </div>

          {/* Header Section */}
          <div className="text-center mb-10">
            <h1 className="font-headline font-extrabold text-2xl md:text-3xl text-on-surface tracking-tight mb-2 leading-tight">
              Smart Complaint Management System
            </h1>
            <p className="text-on-surface-variant font-medium tracking-wide">
              Report. Track. Resolve.
            </p>
          </div>

          {/* Login Form */}
          <form className="w-full space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-error-container text-error p-3 rounded-xl text-sm font-medium">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-on-surface-variant ml-1" htmlFor="email">Email Address</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-outline group-focus-within:text-primary transition-colors">
                  <Mail size={20} />
                </div>
                <input 
                  className="w-full bg-surface-container-low border-none rounded-xl py-4 pl-12 pr-4 text-on-surface placeholder:text-outline/60 focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all duration-300 outline-none" 
                  id="email" 
                  placeholder="name@university.edu" 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-on-surface-variant ml-1" htmlFor="password">Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-outline group-focus-within:text-primary transition-colors">
                  <Shield size={20} />
                </div>
                <input 
                  className="w-full bg-surface-container-low border-none rounded-xl py-4 pl-12 pr-4 text-on-surface placeholder:text-outline/60 focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all duration-300 outline-none" 
                  id="password" 
                  placeholder="••••••••" 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button 
              className="primary-btn w-full font-bold py-4 rounded-xl mt-4 flex items-center justify-center gap-2 group disabled:opacity-50" 
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  <span>Login</span>
                  <ArrowRight className="group-hover:translate-x-1 transition-transform" size={20} />
                </>
              )}
            </button>
          </form>

          {/* Footer Links */}
          <div className="mt-10 text-center">
            <p className="text-on-surface-variant text-sm font-medium">
              New to the platform? 
              <button className="text-primary hover:text-primary-container font-bold ml-1 transition-colors underline-offset-4 hover:underline">Register</button>
            </p>
            <div className="mt-8 pt-8 border-t border-outline-variant/10 flex items-center justify-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary/40"></div>
              <span className="text-[10px] uppercase tracking-widest text-outline font-bold">Secure Resolution Portal</span>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center px-4">
          <p className="text-xs text-on-surface-variant leading-relaxed opacity-70">
            Having trouble accessing your account? Contact the campus IT helpdesk for immediate assistance or password reset.
          </p>
        </div>
      </main>
    </div>
  );
}
