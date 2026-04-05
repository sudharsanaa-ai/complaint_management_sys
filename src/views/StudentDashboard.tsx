import React, { useState, useEffect } from 'react';
import { 
  Paperclip, 
  Image as ImageIcon, 
  QrCode, 
  WifiOff, 
  Snowflake, 
  CheckCircle2, 
  Clock,
  Headset,
  Verified,
  Loader2
} from 'lucide-react';
import { StatsCard } from '@/src/components/StatsCard';
import { Sidebar, Header } from '@/src/components/Layout';
import { cn } from '@/src/lib/utils';

export function StudentDashboard({ user, onLogout }: { user: any, onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState('home');
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    fetchTickets();
  }, [user]);

  const fetchTickets = async () => {
    try {
      const response = await fetch(`/api/tickets?role=student&userId=${user.id}`);
      const data = await response.json();
      setTickets(data);
    } catch (error) {
      console.error('Failed to fetch tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          description,
          student_id: user.id,
          priority: 'medium',
          status: 'pending'
        })
      });
      if (response.ok) {
        setSubject('');
        setDescription('');
        fetchTickets();
      }
    } catch (error) {
      console.error('Failed to submit ticket:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const activeTicketsCount = tickets.filter(t => t.status !== 'resolved').length;

  return (
    <div className="bg-surface min-h-screen">
      <Sidebar role="student" activeTab={activeTab} onTabChange={setActiveTab} onLogout={onLogout} />
      <Header title="Dashboard" userRole="student" />

      <main className="ml-64 min-h-screen p-8 lg:p-12 pt-24">
        <div className="max-w-6xl mx-auto space-y-12">
          {/* Hero Stats */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatsCard 
              title="Active Complaints" 
              value={loading ? '...' : activeTicketsCount.toString().padStart(2, '0')} 
              trend="+0 today" 
              trendType="positive" 
            />
            <StatsCard 
              title="Avg. Resolution" 
              value="18h" 
              trend="vs 24h last week" 
            />
            <StatsCard 
              title="Trust Score" 
              value="98%" 
              variant="primary"
              icon={<Verified size={24} />}
            />
          </section>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Raise Complaint */}
            <section className="lg:col-span-7 space-y-6">
              <div>
                <h3 className="text-2xl font-headline font-extrabold tracking-tight">Raise Complaint</h3>
                <p className="text-on-surface-variant text-sm">Tell us what's on your mind. We're here to help.</p>
              </div>
              
              <form onSubmit={handleSubmit} className="bg-surface-container-low rounded-2xl p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-on-surface-variant ml-1">SUBJECT</label>
                  <input 
                    className="w-full bg-surface-container-lowest border-none rounded-xl p-4 text-on-surface placeholder:text-outline/50 focus:ring-2 focus:ring-primary/20 transition-all" 
                    placeholder="Brief summary of the issue..." 
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-on-surface-variant ml-1">DESCRIPTION</label>
                  <textarea 
                    className="w-full bg-surface-container-lowest border-none rounded-xl p-4 text-on-surface placeholder:text-outline/50 focus:ring-2 focus:ring-primary/20 transition-all resize-none" 
                    placeholder="Please provide detailed information about your concern..." 
                    rows={5}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />
                </div>
                <div className="flex items-center justify-between pt-2">
                  <div className="flex gap-2">
                    <button type="button" className="p-2 text-on-surface-variant hover:text-primary bg-surface-container-highest rounded-lg transition-colors">
                      <Paperclip size={20} />
                    </button>
                    <button type="button" className="p-2 text-on-surface-variant hover:text-primary bg-surface-container-highest rounded-lg transition-colors">
                      <ImageIcon size={20} />
                    </button>
                  </div>
                  <button 
                    type="submit" 
                    disabled={submitting}
                    className="primary-btn px-8 py-3 rounded-xl font-bold text-sm disabled:opacity-50"
                  >
                    {submitting ? <Loader2 className="animate-spin" size={20} /> : 'Submit Ticket'}
                  </button>
                </div>
              </form>
            </section>

            {/* Track Status */}
            <section className="lg:col-span-5 space-y-6">
              <div>
                <h3 className="text-2xl font-headline font-extrabold tracking-tight">Track Status</h3>
                <p className="text-on-surface-variant text-sm">Real-time resolution updates.</p>
              </div>
              
              <div className="space-y-4">
                <div className="relative">
                  <input 
                    className="w-full bg-surface-container-low border-none rounded-xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-primary/20 transition-all" 
                    placeholder="Enter Complaint ID (e.g. #SC-8821)" 
                    type="text"
                  />
                  <QrCode className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" size={20} />
                </div>

                {tickets.length > 0 ? (
                  <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm relative overflow-hidden group">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary"></div>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="text-[10px] font-bold text-primary mb-1 uppercase tracking-widest">Ticket #{tickets[0].id.slice(0, 8)}</p>
                        <h4 className="font-bold text-on-surface text-lg">{tickets[0].subject}</h4>
                      </div>
                      <span className="bg-primary/10 text-primary text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-tighter">{tickets[0].status}</span>
                    </div>
                    <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
                      {tickets[0].description}
                    </p>
                    
                    <div className="space-y-6">
                      <div className="flex items-center gap-4">
                        <div className="w-2 h-2 rounded-full bg-outline-variant"></div>
                        <div className="flex-1">
                          <p className="text-xs font-bold text-on-surface">Ticket Created</p>
                          <p className="text-[10px] text-on-surface-variant">{new Date(tickets[0].created_at).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                    
                    <button className="w-full mt-8 py-3 bg-surface-container-low text-on-surface font-bold text-xs rounded-xl hover:bg-surface-container-high transition-colors">
                      View Full History
                    </button>
                  </div>
                ) : (
                  <div className="bg-surface-container-low p-8 rounded-2xl text-center">
                    <p className="text-on-surface-variant text-sm">No active tickets found.</p>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Recent History */}
          <section className="space-y-6">
            <h3 className="text-xl font-headline font-extrabold tracking-tight">Recent History</h3>
            <div className="space-y-4">
              {loading ? (
                <div className="flex justify-center p-12">
                  <Loader2 className="animate-spin text-primary" size={32} />
                </div>
              ) : tickets.map((ticket) => (
                <div key={ticket.id} className="bg-surface-container-low p-6 rounded-2xl flex items-center justify-between group hover:bg-surface-container-high transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-surface-container-lowest flex items-center justify-center text-primary shadow-sm">
                      {ticket.status === 'resolved' ? <CheckCircle2 size={24} /> : <Clock size={24} />}
                    </div>
                    <div>
                      <h5 className="font-bold text-on-surface">{ticket.subject}</h5>
                      <p className="text-xs text-on-surface-variant">{new Date(ticket.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right hidden md:block">
                      <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Status</p>
                      <p className="text-xs font-bold text-on-surface">{ticket.status}</p>
                    </div>
                    <span className={cn(
                      "text-[10px] font-bold px-4 py-1.5 rounded-full uppercase tracking-tighter flex items-center gap-1",
                      ticket.status === 'resolved' ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                    )}>
                      {ticket.status === 'resolved' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                      {ticket.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* FAB */}
        <button className="fixed bottom-8 right-8 w-14 h-14 bg-primary rounded-full text-white shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-50">
          <Headset size={24} />
        </button>
      </main>
    </div>
  );
}
