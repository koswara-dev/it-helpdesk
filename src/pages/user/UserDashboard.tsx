import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { useTicketStore } from '../../store/useTicketStore';
import { DashboardLayout } from '../../components/DashboardLayout';
import type { Ticket } from '../../data/mockData';
import { 
  PlusCircle, CheckCircle, FileText, Clock, User as UserIcon, X, 
  Settings, ChevronsUp, ChevronUp, Equal
} from 'lucide-react';
import { UserTickets } from './UserTickets';
import { formatShortDate, formatFullDate } from '../../utils/date';

export const UserDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const allTickets = useTicketStore((state) => state.tickets);
  const loadTickets = useTicketStore((state) => state.loadTickets);
  const addTicket = useTicketStore((state) => state.addTicket);
  
  // Navigation State
  const [activeTab, setActiveTab] = useState<'home' | 'tickets' | 'settings'>('home');

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'Hardware' | 'Software' | 'Network' | 'Access' | 'Other'>('Software');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium');
  const [description, setDescription] = useState('');
  
  // Selected ticket for modal detail view
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [formSuccess, setFormSuccess] = useState(false);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  // Filter own tickets
  const ownTickets = allTickets.filter(t => t.creatorEmployeeId === user?.employeeId);

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !user) return;

    const prefix = category === 'Access' || category === 'Software' ? 'REQ' : 'INC';
    const randNum = Math.floor(4000 + Math.random() * 999);

    const newTicket: Ticket = {
      id: `#${prefix}-${randNum}`,
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      status: 'Open',
      createdBy: user.name,
      creatorEmployeeId: user.employeeId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addTicket(newTicket);

    // Reset Form
    setTitle('');
    setDescription('');
    setCategory('Software');
    setPriority('Medium');
    
    // Show success banner
    setFormSuccess(true);
    setTimeout(() => setFormSuccess(false), 4000);
  };

  // Translate Category
  const translateCategory = (cat: string) => {
    switch (cat) {
      case 'Hardware': return 'Perangkat Keras';
      case 'Software': return 'Perangkat Lunak';
      case 'Network': return 'Jaringan';
      case 'Access': return 'Akses';
      case 'Other':
      default:
        return 'Lainnya';
    }
  };

  // Translate Status
  const translateStatus = (status: string) => {
    switch (status) {
      case 'Open': return 'Terbuka';
      case 'Pending': return 'Ditangguhkan';
      case 'Resolved': return 'Selesai';
      case 'Closed': return 'Ditutup';
      default: return status;
    }
  };

  // Color mappings
  const priorityColors = {
    Low: 'bg-slate-100 text-slate-700 border-slate-200',
    Medium: 'bg-blue-50 text-blue-700 border-blue-100',
    High: 'bg-amber-50 text-amber-700 border-amber-100',
    Critical: 'bg-rose-50 text-rose-700 border-rose-100',
  };

  const statusColors = {
    Open: 'bg-sky-50 text-sky-700 border-sky-100',
    Pending: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    Closed: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  const renderPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'Critical':
      case 'High':
        return <ChevronsUp size={14} className="text-rose-500 inline-block mr-1 stroke-[3px]" />;
      case 'Medium':
        return <ChevronUp size={14} className="text-amber-500 inline-block mr-1 stroke-[3px]" />;
      case 'Low':
      default:
        return <Equal size={14} className="text-slate-400 inline-block mr-1 stroke-[2.5px]" />;
    }
  };

  return (
    <DashboardLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      searchTerm={searchTerm}
      onSearchChange={setSearchTerm}
    >
      {/* 1. HOME TAB */}
      {activeTab === 'home' && (
        <div className="p-6 space-y-8 text-left">
          
          {/* Welcome Section */}
          <div>
            <h2 className="font-display font-extrabold text-2xl text-slate-800">Halo, {user?.name.split(' ')[0]}!</h2>
            <p className="text-slate-500 text-sm mt-1">Butuh bantuan teknis IT? Kirim tiket aduan dan departemen IT kami akan membantu menyelesaikannya.</p>
          </div>

          {/* Dash Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Column: Form (45% width) */}
            <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-100 p-6">
              <div className="flex items-center gap-2 mb-6">
                <PlusCircle className="text-brand-teal" size={20} />
                <h3 className="font-display font-bold text-base text-slate-800">Kirim Tiket Pengaduan Baru</h3>
              </div>

              {formSuccess && (
                <div className="mb-6 flex items-center gap-2.5 bg-emerald-50 border border-emerald-100 text-emerald-800 text-sm rounded-xl p-3.5 animate-bounce">
                  <CheckCircle size={18} className="shrink-0 text-emerald-600" />
                  <div>Tiket pengaduan berhasil dikirim! Tim IT akan segera meninjaunya.</div>
                </div>
              )}

              <form onSubmit={handleCreateTicket} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                    Judul Masalah / Ringkasan Masalah
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Outlook gagal memuat profil email"
                    className="w-full px-4 py-2.5 bg-[#f8fafc] hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-brand-teal rounded-xl text-slate-800 focus:outline-none transition-all text-sm animate-fade-in"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                      Kategori
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as any)}
                      className="w-full px-3 py-2.5 bg-[#f8fafc] hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-brand-teal rounded-xl text-slate-800 focus:outline-none text-sm cursor-pointer"
                    >
                      <option value="Hardware">💻 Perangkat Keras</option>
                      <option value="Software">💿 Perangkat Lunak</option>
                      <option value="Network">🌐 Jaringan</option>
                      <option value="Access">🔑 Akses</option>
                      <option value="Other">❓ Lainnya</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                      Prioritas
                    </label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as any)}
                      className="w-full px-3 py-2.5 bg-[#f8fafc] hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-brand-teal rounded-xl text-slate-800 focus:outline-none text-sm cursor-pointer"
                    >
                      <option value="Low">Rendah (Low)</option>
                      <option value="Medium">Sedang (Medium)</option>
                      <option value="High">Tinggi (High)</option>
                      <option value="Critical">Kritis (Critical) 🔥</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                    Deskripsi Rinci Masalah
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Tulis rincian masalah Anda: kapan mulai terjadi, pesan error yang muncul, dan langkah-langkah yang sudah Anda coba lakukan..."
                    className="w-full px-4 py-2.5 bg-[#f8fafc] hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-brand-teal rounded-xl text-slate-800 focus:outline-none focus:ring-4 focus:ring-brand-teal-bg/30 transition-all text-sm resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-brand-teal hover:bg-brand-teal-hover text-white py-3 px-4 rounded-xl font-semibold shadow-sm transition-all focus:outline-none focus:ring-4 focus:ring-brand-teal-bg/50 active:scale-[0.99] text-xs cursor-pointer"
                >
                  Kirim Tiket Pengaduan
                </button>
              </form>
            </section>

            {/* Right Column: Ticket List Overview (55% width) */}
            <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-100 p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <FileText className="text-brand-teal" size={20} />
                  <h3 className="font-display font-bold text-base text-slate-800">Tiket Dukungan Saya</h3>
                </div>
                <span className="bg-slate-100 text-slate-600 text-xs px-2.5 py-1 rounded-full font-bold">
                  {ownTickets.length} total
                </span>
              </div>

              {ownTickets.length === 0 ? (
                <div className="text-center py-16 px-4 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                  <Clock size={40} className="mx-auto text-slate-300 mb-3" />
                  <h4 className="font-semibold text-slate-700 text-sm">Tidak ada tiket aktif</h4>
                  <p className="text-slate-400 text-xs mt-1">Jika Anda butuh bantuan teknis, kirim tiket aduan baru menggunakan formulir.</p>
                </div>
              ) : (
                <div className="space-y-3.5 max-h-[440px] overflow-y-auto pr-1">
                  {ownTickets.slice(0, 4).map((t) => (
                    <div
                      key={t.id}
                      onClick={() => setSelectedTicket(t)}
                      className="group border border-slate-100 hover:border-slate-200 rounded-xl p-4 hover:shadow-md hover:shadow-slate-100/50 cursor-pointer bg-white transition-all duration-200 text-left"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.id}</span>
                          <h4 className="font-semibold text-slate-800 group-hover:text-brand-teal transition-colors text-sm line-clamp-1">{t.title}</h4>
                        </div>
                        
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${priorityColors[t.priority]}`}>
                          {renderPriorityIcon(t.priority)} {t.priority === 'Critical' ? 'Kritis' : t.priority === 'High' ? 'Tinggi' : t.priority === 'Medium' ? 'Sedang' : 'Rendah'}
                        </span>
                      </div>

                      <p className="text-slate-500 text-xs mt-2 line-clamp-2">{t.description}</p>
                      
                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-50 text-[11px] text-slate-400">
                        <div className="flex items-center gap-3">
                          <span className="font-semibold px-2 py-0.5 bg-slate-50 border border-slate-100 rounded text-slate-600">
                            {translateCategory(t.category)}
                          </span>
                          <span>{formatShortDate(t.createdAt)}</span>
                        </div>

                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusColors[t.status]}`}>
                          {translateStatus(t.status)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

          </div>

        </div>
      )}

      {/* 2. TICKETS LOG TAB */}
      {activeTab === 'tickets' && (
        <UserTickets searchTerm={searchTerm} />
      )}

      {/* 3. SETTINGS TAB */}
      {activeTab === 'settings' && (
        <div className="p-6 flex flex-col items-center justify-center text-center py-24">
          <div className="p-4 bg-brand-teal-bg text-brand-teal rounded-full mb-4">
            <Settings size={32} />
          </div>
          <h3 className="font-display font-bold text-slate-800 text-lg">Modul Pengaturan Ditangguhkan</h3>
          <p className="text-slate-400 text-xs mt-1">Modul ini direncanakan untuk tahap integrasi di masa mendatang.</p>
        </div>
      )}

      {/* Ticket Details Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden animate-fade-in text-left">
            <div className="bg-brand-teal text-white p-6 flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold text-teal-100 uppercase tracking-widest">{selectedTicket.id}</span>
                <h3 className="font-display font-bold text-xl mt-1">{selectedTicket.title}</h3>
              </div>
              <button 
                onClick={() => setSelectedTicket(null)}
                className="text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-xl transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              {/* Badges Info */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs">
                <div>
                  <h4 className="font-bold text-slate-400 uppercase tracking-wider">Status</h4>
                  <span className={`inline-block mt-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusColors[selectedTicket.status]}`}>
                    {translateStatus(selectedTicket.status)}
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-slate-400 uppercase tracking-wider">Prioritas</h4>
                  <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded border ${priorityColors[selectedTicket.priority]}`}>
                    {selectedTicket.priority === 'Critical' ? 'Kritis' : selectedTicket.priority === 'High' ? 'Tinggi' : selectedTicket.priority === 'Medium' ? 'Sedang' : 'Rendah'}
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-slate-400 uppercase tracking-wider">Kategori</h4>
                  <span className="inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 bg-slate-200 border border-slate-300 rounded text-slate-700">
                    {translateCategory(selectedTicket.category)}
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-slate-400 uppercase tracking-wider">Diajukan Pada</h4>
                  <p className="text-slate-800 text-xs font-semibold mt-1">
                    {formatFullDate(selectedTicket.createdAt)}
                  </p>
                </div>
              </div>

              {/* Description */}
              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Deskripsi Permintaan</h4>
                <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed max-h-40 overflow-y-auto">
                  {selectedTicket.description}
                </div>
              </div>

              {/* IT Administration Response Notes */}
              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Catatan Administrator IT Support</h4>
                {selectedTicket.notes ? (
                  <div className="bg-brand-teal-bg/40 border border-teal-100 p-4 rounded-xl">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-brand-teal mb-1.5">
                      <UserIcon size={14} />
                      <span>{selectedTicket.technician || 'IT Support'}</span>
                      <span className="text-slate-400 font-normal">| Diperbarui {formatFullDate(selectedTicket.updatedAt)}</span>
                    </div>
                    <p className="text-slate-700 text-xs italic font-medium">"{selectedTicket.notes}"</p>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-slate-400 text-xs italic bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <Clock size={14} />
                    <span>Belum ada catatan administrator yang ditambahkan. Tiket Anda sedang menunggu penilaian.</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
