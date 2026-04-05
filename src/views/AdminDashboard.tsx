import { 
  FolderOpen, 
  Clock, 
  CheckCircle2, 
  Gauge, 
  Plus, 
  ChevronLeft, 
  ChevronRight,
  MoreVertical,
  Loader2,
  Search,
  Filter
} from 'lucide-react';
import { StatsCard } from '@/src/components/StatsCard';
import { Sidebar, Header } from '@/src/components/Layout';
import { useState, useEffect } from 'react';
import { cn } from '@/src/lib/utils';

export function AdminDashboard({ user, onLogout }: { user: any, onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [tickets, setTickets] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ticketsRes, statsRes] = await Promise.all([
          fetch('/api/tickets?role=admin'),
          fetch('/api/admin/stats')
        ]);
        const [ticketsData, statsData] = await Promise.all([
          ticketsRes.json(),
          statsRes.json()
        ]);
        setTickets(ticketsData);
        setStats(statsData);
      } catch (error) {
        console.error('Failed to fetch admin data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const updateTicketStatus = async (ticketId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/tickets/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (response.ok) {
        setTickets(tickets.map(t => t.id === ticketId ? { ...t, status: newStatus } : t));
      }
    } catch (error) {
      console.error('Failed to update ticket status:', error);
    }
  };

  const staff = [
    { name: 'Diana Rivera', role: 'Maintenance lead', active: 12, progress: 80, color: 'primary', seed: 'diana' },
    { name: 'Kenneth Cole', role: 'IT Support', active: 4, progress: 25, color: 'emerald', seed: 'kenneth' },
    { name: 'Aaliyah Reed', role: 'Admissions Ops', active: 18, progress: 95, color: 'amber', seed: 'aaliyah' },
  ];

  return (
    <div className="bg-surface min-h-screen">
      <Sidebar role="admin" activeTab={activeTab} onTabChange={setActiveTab} onLogout={onLogout} />
      <Header title="Dashboard" userRole="admin" />

      <main className="ml-64 min-h-screen p-8 lg:p-12 pt-24">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Welcome Section */}
          <section>
            <h1 className="font-headline text-4xl font-extrabold text-on-surface tracking-tighter">Good morning, Director.</h1>
            <p className="text-on-surface-variant font-medium mt-1">Here is the resolution performance for the Campus North division today.</p>
          </section>

          {/* Metrics Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatsCard 
              title="Total Complaints" 
              value={loading ? '...' : (stats?.total_tickets || 0).toString()} 
              trend="+12% vs LW" 
              trendType="positive" 
              icon={<FolderOpen size={24} />}
            />
            <StatsCard 
              title="Pending" 
              value={loading ? '...' : (stats?.pending_tickets || 0).toString()} 
              trend="High Volume" 
              trendType="negative" 
              icon={<Clock size={24} />}
            />
            <StatsCard 
              title="Resolved" 
              value={loading ? '...' : (stats?.resolved_tickets || 0).toString()} 
              trend="94% Rate" 
              trendType="positive" 
              icon={<CheckCircle2 size={24} />}
            />
            <StatsCard 
              title="Avg. Response Time" 
              value="18.5h" 
              variant="primary"
              trend="-2.4h Improved"
              icon={<Gauge size={24} />}
            />
          </section>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Ticket Queue */}
            <section className="xl:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-headline font-bold tracking-tight">Active Ticket Queue</h2>
                <div className="flex gap-2">
                  <button className="tonal-btn px-4 py-2 rounded-xl text-sm font-bold">Filter</button>
                  <button className="primary-btn px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2">
                    <Plus size={16} /> New Case
                  </button>
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low/50">
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Ticket ID</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Subject / Student</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Status</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Priority</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-container">
                    {loading ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center">
                          <Loader2 className="animate-spin text-primary mx-auto" size={32} />
                        </td>
                      </tr>
                    ) : tickets.map((ticket) => (
                      <tr key={ticket.id} className="hover:bg-surface-container-low transition-colors group">
                        <td className="px-6 py-5 text-sm font-bold text-primary">#{ticket.id.slice(0, 8)}</td>
                        <td className="px-6 py-5">
                          <p className="font-bold text-sm">{ticket.subject}</p>
                          <p className="text-xs text-on-surface-variant">{ticket.profiles?.full_name || 'Unknown Student'}</p>
                        </td>
                        <td className="px-6 py-5">
                          <select 
                            value={ticket.status}
                            onChange={(e) => updateTicketStatus(ticket.id, e.target.value)}
                            className={cn(
                              "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border-none outline-none cursor-pointer",
                              ticket.status === 'in-progress' && "bg-amber-100 text-amber-700",
                              ticket.status === 'pending' && "bg-error-container text-error",
                              ticket.status === 'resolved' && "bg-emerald-100 text-emerald-700"
                            )}
                          >
                            <option value="pending">Pending</option>
                            <option value="in-progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                          </select>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-1">
                            <div className={cn(
                              "h-2 w-2 rounded-full",
                              ticket.priority === 'high' ? "bg-error" : ticket.priority === 'medium' ? "bg-primary" : "bg-outline"
                            )}></div>
                            <span className="text-xs font-bold capitalize">{ticket.priority}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <button className="text-primary text-xs font-black uppercase tracking-widest hover:underline">View Details</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="p-6 bg-surface-container-low/30 border-t border-surface-container flex justify-between items-center">
                  <span className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">Showing {tickets.length} tickets</span>
                  <div className="flex gap-2">
                    <button className="p-2 rounded-lg hover:bg-surface-container transition-colors"><ChevronLeft size={16} /></button>
                    <button className="p-2 rounded-lg hover:bg-surface-container transition-colors"><ChevronRight size={16} /></button>
                  </div>
                </div>
              </div>
            </section>

            {/* Sidebar: Trends & Staff */}
            <aside className="space-y-8">
              {/* Trends */}
              <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm">
                <h3 className="text-lg font-headline font-bold mb-6">Resolution Trends</h3>
                <div className="h-48 flex items-end gap-2 px-2 relative">
                  {[40, 65, 50, 85, 60, 45].map((h, i) => (
                    <div 
                      key={i}
                      className={cn(
                        "flex-1 rounded-t-lg transition-all hover:bg-primary/40",
                        i === 3 ? "bg-primary" : i === 2 || i === 4 ? "bg-primary/20" : "bg-surface-container-high"
                      )}
                      style={{ height: `${h}%` }}
                    ></div>
                  ))}
                </div>
                <div className="flex justify-between mt-4 text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
                  {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map(m => <span key={m}>{m}</span>)}
                </div>
              </div>

              {/* Staff Workload */}
              <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-headline font-bold">Workload Status</h3>
                  <button className="text-primary text-xs font-bold hover:underline">View All</button>
                </div>
                <div className="space-y-5">
                  {staff.map((s) => (
                    <div key={s.name} className="flex items-center justify-between group">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-surface-container overflow-hidden ring-2 ring-primary/5">
                          <img 
                            alt={s.name} 
                            src={`https://picsum.photos/seed/${s.seed}/100/100`} 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div>
                          <p className="text-sm font-bold">{s.name}</p>
                          <p className="text-[10px] font-medium text-on-surface-variant">{s.role}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={cn(
                          "text-xs font-bold",
                          s.color === 'primary' ? "text-primary" : s.color === 'emerald' ? "text-emerald-600" : "text-amber-600"
                        )}>
                          {s.active} Active
                        </p>
                        <div className="w-16 bg-surface-container h-1 rounded-full mt-1">
                          <div 
                            className={cn(
                              "h-1 rounded-full",
                              s.color === 'primary' ? "bg-primary" : s.color === 'emerald' ? "bg-emerald-500" : "bg-amber-500"
                            )}
                            style={{ width: `${s.progress}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
