import React, { useState, useEffect } from 'react';
import { useTicketStore } from '../../store/useTicketStore';
import { DashboardLayout } from '../../components/DashboardLayout';
import type { Ticket } from '../../data/mockData';
import { 
  Plus, Ticket as TicketIcon, AlertCircle, MessageSquare, CheckCircle, 
  ChevronsUp, ChevronUp, ChevronDown, UserPlus, Laptop, BookOpen, Activity, 
  Server, X, UserCheck, Settings
} from 'lucide-react';
import { AdminTickets } from './AdminTickets';
import { formatRelativeTime } from '../../utils/date';

export const AdminDashboard: React.FC = () => {
  const tickets = useTicketStore((state) => state.tickets);
  const loadTickets = useTicketStore((state) => state.loadTickets);
  const addTicket = useTicketStore((state) => state.addTicket);
  const updateTicket = useTicketStore((state) => state.updateTicket);

  // Active Tab: 'home' | 'tickets' | 'users' | 'reports' | 'settings'
  const [activeTab, setActiveTab] = useState<'home' | 'tickets' | 'users' | 'reports' | 'settings'>('home');

  // Search State
  const [searchTerm, setSearchTerm] = useState('');

  // Modal Controls
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const [showNewUserModal, setShowNewUserModal] = useState(false);

  // Edit ticket state
  const [newStatus, setNewStatus] = useState<'Open' | 'Pending' | 'Resolved' | 'Closed'>('Open');
  const [newTechnician, setNewTechnician] = useState('');
  const [newNotes, setNewNotes] = useState('');

  // New ticket state (Admin submitting on behalf of someone)
  const [newTicketTitle, setNewTicketTitle] = useState('');
  const [newTicketDesc, setNewTicketDesc] = useState('');
  const [newTicketCategory, setNewTicketCategory] = useState<'Hardware' | 'Software' | 'Network' | 'Access' | 'Other'>('Software');
  const [newTicketPriority, setNewTicketPriority] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium');
  const [newTicketCreator, setNewTicketCreator] = useState('Ahmad Hasan');
  const [newTicketCreatorId, setNewTicketCreatorId] = useState('EMP-20002');

  // New user state
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserEmpId, setNewUserEmpId] = useState('');
  const [newUserRole, setNewUserRole] = useState<'admin' | 'user'>('user');

  // Load tickets on mount
  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const handleUpdateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;

    updateTicket(selectedTicket.id, {
      status: newStatus,
      technician: newTechnician.trim() || undefined,
      notes: newNotes.trim() || undefined,
    });
    
    setSelectedTicket(null);
  };

  const handleCreateTicketOnBehalf = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicketTitle.trim() || !newTicketDesc.trim()) return;

    const prefix = newTicketCategory === 'Access' || newTicketCategory === 'Software' ? 'REQ' : 'INC';
    const randNum = Math.floor(4000 + Math.random() * 999);

    const ticket: Ticket = {
      id: `#${prefix}-${randNum}`,
      title: newTicketTitle.trim(),
      description: newTicketDesc.trim(),
      category: newTicketCategory,
      priority: newTicketPriority,
      status: 'Open',
      createdBy: newTicketCreator,
      creatorEmployeeId: newTicketCreatorId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addTicket(ticket);
    setShowNewTicketModal(false);

    // Reset Form
    setNewTicketTitle('');
    setNewTicketDesc('');
    setNewTicketCategory('Software');
    setNewTicketPriority('Medium');
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim() || !newUserEmpId.trim()) return;

    // Simulate creation
    alert(`Akun karyawan baru ${newUserName} (${newUserEmpId}) berhasil dibuat dalam basis data!`);
    setShowNewUserModal(false);
    
    // Reset Form
    setNewUserName('');
    setNewUserEmail('');
    setNewUserEmpId('');
  };

  const startEditTicket = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setNewStatus(ticket.status);
    setNewTechnician(ticket.technician || '');
    setNewNotes(ticket.notes || '');
  };

  // Dynamic calculations from Zustand state
  const stats = {
    total: tickets.length,
    open: tickets.filter((t) => t.status === 'Open').length,
    inProgress: tickets.filter((t) => t.status === 'Pending').length,
    resolved: tickets.filter((t) => t.status === 'Resolved' || t.status === 'Closed').length,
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

  // Priority icons and labels in Indonesian
  const renderPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'Critical':
        return (
          <span className="flex items-center gap-1 text-rose-600 font-bold text-xs">
            <ChevronsUp size={14} className="stroke-[3px]" /> Kritis
          </span>
        );
      case 'High':
        return (
          <span className="flex items-center gap-1 text-rose-600 font-bold text-xs">
            <ChevronsUp size={14} className="stroke-[3px]" /> Tinggi
          </span>
        );
      case 'Medium':
        return (
          <span className="flex items-center gap-1 text-amber-500 font-semibold text-xs">
            <ChevronUp size={14} className="stroke-[3.5px]" /> Sedang
          </span>
        );
      case 'Low':
      default:
        return (
          <span className="flex items-center gap-1 text-slate-400 font-medium text-xs">
            <ChevronDown size={14} className="stroke-[2.5px]" /> Rendah
          </span>
        );
    }
  };

  const statusBadges = {
    Open: 'bg-orange-50 text-orange-600 border-orange-100',
    Pending: 'bg-blue-50 text-blue-600 border-blue-100',
    Resolved: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    Closed: 'bg-slate-100 text-slate-500 border-slate-200',
  };

  // Recent 4 tickets for overview table
  const recentTickets = tickets.slice(0, 4);



  return (
    <DashboardLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      searchTerm={searchTerm}
      onSearchChange={setSearchTerm}
    >
      {/* WORKSPACE CONTENT BODY */}
      {activeTab === 'home' && (
        <div className="p-6 space-y-8 text-left">
          
          {/* Title Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-display font-extrabold text-2xl text-slate-800 leading-tight">Ikhtisar Dasbor</h1>
              <p className="text-slate-400 text-sm mt-1">Selamat datang kembali. Berikut aktivitas helpdesk hari ini.</p>
            </div>

            <button
              onClick={() => setShowNewTicketModal(true)}
              className="inline-flex items-center gap-2 bg-brand-teal hover:bg-brand-teal-hover text-white px-4 py-2.5 rounded-xl font-semibold shadow-md shadow-brand-teal-bg/30 text-xs transition-all active:scale-[0.98] self-start cursor-pointer"
            >
              <Plus size={16} /> Tiket Baru
            </button>
          </div>

          {/* 4 KPI Stats Cards Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            
            {/* Card 1: Total */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between relative overflow-hidden text-left min-h-[120px]">
              <div className="flex justify-between items-start">
                <div className="p-2.5 bg-slate-50 text-slate-500 rounded-xl">
                  <TicketIcon size={20} />
                </div>
                <span className="bg-amber-50 border border-amber-100 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  +12%
                </span>
              </div>
              <div className="mt-4">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Tiket</p>
                <h3 className="text-2xl font-extrabold text-slate-800 mt-0.5">{stats.total}</h3>
              </div>
            </div>

            {/* Card 2: Open */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between relative overflow-hidden text-left min-h-[120px]">
              <div className="flex justify-between items-start">
                <div className="p-2.5 bg-orange-50 text-orange-500 rounded-xl">
                  <AlertCircle size={20} />
                </div>
              </div>
              <div className="mt-4">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tiket Terbuka</p>
                <h3 className="text-2xl font-extrabold text-slate-800 mt-0.5">{stats.open}</h3>
              </div>
            </div>

            {/* Card 3: In Progress */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between relative overflow-hidden text-left min-h-[120px]">
              <div className="flex justify-between items-start">
                <div className="p-2.5 bg-blue-50 text-blue-500 rounded-xl">
                  <MessageSquare size={20} />
                </div>
              </div>
              <div className="mt-4">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ditangguhkan</p>
                <h3 className="text-2xl font-extrabold text-slate-800 mt-0.5">{stats.inProgress}</h3>
              </div>
            </div>

            {/* Card 4: Resolved */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between relative overflow-hidden text-left min-h-[120px]">
              <div className="flex justify-between items-start">
                <div className="p-2.5 bg-emerald-50 text-emerald-500 rounded-xl">
                  <CheckCircle size={20} />
                </div>
                <span className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  +5%
                </span>
              </div>
              <div className="mt-4">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Diselesaikan</p>
                <h3 className="text-2xl font-extrabold text-slate-800 mt-0.5">{stats.resolved}</h3>
              </div>
            </div>

          </div>

          {/* Split Grid: Left Table & Right Action Column */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Column: Recent Tickets Table (65%) */}
            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden text-left">
              <div className="px-6 py-5 border-b border-slate-50 flex items-center justify-between">
                <h3 className="font-display font-bold text-base text-slate-800">Tiket Terbaru</h3>
                <button 
                  onClick={() => setActiveTab('tickets')}
                  className="text-xs font-bold text-brand-teal hover:underline flex items-center cursor-pointer"
                >
                  Lihat Semua
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest border-b border-slate-50">
                      <th className="px-6 py-4">ID Tiket</th>
                      <th className="px-6 py-4">Subjek</th>
                      <th className="px-6 py-4">Prioritas</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Tanggal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 font-medium text-slate-600">
                    {recentTickets.map((t) => (
                      <tr 
                        key={t.id}
                        onClick={() => startEditTicket(t)}
                        className="hover:bg-slate-50/50 cursor-pointer transition-colors"
                      >
                        <td className="px-6 py-4.5 font-bold text-brand-teal text-xs tracking-wider">
                          {t.id}
                        </td>
                        <td className="px-6 py-4.5 text-slate-800 font-semibold line-clamp-1 max-w-[200px] md:max-w-[260px] pt-5">
                          {t.title}
                        </td>
                        <td className="px-6 py-4.5">
                          {renderPriorityIcon(t.priority)}
                        </td>
                        <td className="px-6 py-4.5">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusBadges[t.status]}`}>
                            {translateStatus(t.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4.5 text-xs text-slate-400">
                          {formatRelativeTime(t.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Column: Actions & Server Status (35%) */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Quick Actions Panel */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm text-left">
                <h3 className="font-display font-bold text-base text-slate-800 mb-4">Aksi Cepat</h3>
                
                <div className="grid grid-cols-2 gap-3.5">
                  
                  <button
                    onClick={() => setShowNewUserModal(true)}
                    className="flex flex-col items-center justify-center p-4 border border-slate-100 hover:border-brand-teal/20 hover:bg-slate-50 rounded-2xl transition-all duration-200 group text-center cursor-pointer"
                  >
                    <div className="p-2.5 bg-slate-50 text-slate-400 group-hover:text-brand-teal rounded-xl transition-colors">
                      <UserPlus size={18} />
                    </div>
                    <span className="text-[11px] font-bold text-slate-600 mt-2.5">Karyawan Baru</span>
                  </button>

                  <button
                    onClick={() => alert('Fitur Penugasan Aset sedang dikembangkan...')}
                    className="flex flex-col items-center justify-center p-4 border border-slate-100 hover:border-brand-teal/20 hover:bg-slate-50 rounded-2xl transition-all duration-200 group text-center cursor-pointer"
                  >
                    <div className="p-2.5 bg-slate-50 text-slate-400 group-hover:text-brand-teal rounded-xl transition-colors">
                      <Laptop size={18} />
                    </div>
                    <span className="text-[11px] font-bold text-slate-600 mt-2.5">Tugaskan Aset</span>
                  </button>

                  <button
                    onClick={() => alert('Basis Pengetahuan IT: Terindeks 12 artikel tutorial.')}
                    className="flex flex-col items-center justify-center p-4 border border-slate-100 hover:border-brand-teal/20 hover:bg-slate-50 rounded-2xl transition-all duration-200 group text-center cursor-pointer"
                  >
                    <div className="p-2.5 bg-slate-50 text-slate-400 group-hover:text-brand-teal rounded-xl transition-colors">
                      <BookOpen size={18} />
                    </div>
                    <span className="text-[11px] font-bold text-slate-600 mt-2.5">Basis Pengetahuan</span>
                  </button>

                  <button
                    onClick={() => alert('Verifikasi Node Jaringan: 5 node normal.')}
                    className="flex flex-col items-center justify-center p-4 border border-slate-100 hover:border-brand-teal/20 hover:bg-slate-50 rounded-2xl transition-all duration-200 group text-center cursor-pointer"
                  >
                    <div className="p-2.5 bg-slate-50 text-slate-400 group-hover:text-brand-teal rounded-xl transition-colors">
                      <Activity size={18} />
                    </div>
                    <span className="text-[11px] font-bold text-slate-600 mt-2.5">Status Sistem</span>
                  </button>

                </div>
              </div>

              {/* System Status Panel */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm text-center flex flex-col items-center justify-center">
                <div className="relative">
                  <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl">
                    <Server size={28} />
                  </div>
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white"></span>
                </div>
                <h4 className="font-display font-bold text-slate-800 text-sm mt-4">Semua Jaringan Operasional</h4>
                <p className="text-slate-400 text-[10px] font-semibold mt-1">Terakhir diperiksa: 2 menit lalu</p>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* FULL TICKETS VIEW TAB */}
      {activeTab === 'tickets' && (
        <AdminTickets searchTerm={searchTerm} />
      )}

      {/* FULL USERS TAB */}
      {activeTab === 'users' && (
        <div className="p-6 space-y-6 text-left">
          <div>
            <h1 className="font-display font-extrabold text-2xl text-slate-800 leading-tight">Daftar Karyawan Terdaftar</h1>
            <p className="text-slate-400 text-xs mt-1">Direktori staf yang berwenang untuk mengajukan tiket dukungan IT.</p>
          </div>
          
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-50 pb-4">
              <span className="font-bold text-slate-800 text-sm">Direktori Database Sistem</span>
              <button
                onClick={() => setShowNewUserModal(true)}
                className="px-3 py-1.5 bg-brand-teal text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Buat Akun Karyawan
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <UserCheck className="text-brand-teal" size={18} />
                  <div>
                    <p className="text-xs font-bold text-slate-800">Admin Helpdesk</p>
                    <p className="text-[10px] text-slate-400 font-semibold">EMP-10001 | admin@helpdesk.com</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-brand-teal-bg text-brand-teal border border-teal-100 text-[10px] font-bold uppercase rounded">Administrator</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <UserCheck className="text-slate-500" size={18} />
                  <div>
                    <p className="text-xs font-bold text-slate-800">Ahmad Hasan</p>
                    <p className="text-[10px] text-slate-400 font-semibold">EMP-20002 | ahmad@helpdesk.com</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-slate-200 text-slate-600 border border-slate-300 text-[10px] font-bold uppercase rounded">Karyawan</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <UserCheck className="text-slate-500" size={18} />
                  <div>
                    <p className="text-xs font-bold text-slate-800">Siti Nurbaya</p>
                    <p className="text-[10px] text-slate-400 font-semibold">EMP-20003 | siti@helpdesk.com</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-slate-200 text-slate-600 border border-slate-300 text-[10px] font-bold uppercase rounded">Karyawan</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REPORTS & SETTINGS PLACEHOLDERS */}
      {(activeTab === 'reports' || activeTab === 'settings') && (
        <div className="p-6 flex flex-col items-center justify-center text-center py-24">
          <div className="p-4 bg-brand-teal-bg text-brand-teal rounded-full mb-4">
            <Settings size={32} />
          </div>
          <h3 className="font-display font-bold text-slate-800 text-lg">Modul Pengaturan Ditangguhkan</h3>
          <p className="text-slate-400 text-xs mt-1">Modul ini direncanakan untuk tahap integrasi di masa mendatang.</p>
        </div>
      )}

      {/* MODALS AND FLOATING PANELS */}
      
      {/* Edit Ticket Administration Modal */}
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
            
            <form onSubmit={handleUpdateTicket}>
              <div className="p-6 space-y-4">
                
                {/* Meta details */}
                <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs">
                  <div>
                    <h4 className="font-bold text-slate-400 uppercase tracking-wider">Pembuat</h4>
                    <p className="text-slate-800 font-bold mt-0.5">{selectedTicket.createdBy}</p>
                    <p className="text-slate-500 text-[10px]">{selectedTicket.creatorEmployeeId}</p>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-400 uppercase tracking-wider">Kategori</h4>
                    <p className="text-slate-800 font-bold mt-0.5">{translateCategory(selectedTicket.category)}</p>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Deskripsi</h4>
                  <div className="bg-slate-50 p-3.5 rounded-xl text-slate-700 text-xs leading-relaxed max-h-24 overflow-y-auto border border-slate-100">
                    {selectedTicket.description}
                  </div>
                </div>

                {/* Admin Selects */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                      Perbarui Status
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none cursor-pointer"
                    >
                      <option value="Open">Terbuka (Open)</option>
                      <option value="Pending">Ditangguhkan (Pending)</option>
                      <option value="Resolved">Selesai (Resolved)</option>
                      <option value="Closed">Ditutup (Closed)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                      Tugaskan Teknisi
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Admin Helpdesk"
                      value={newTechnician}
                      onChange={(e) => setNewTechnician(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                {/* Resolution Remarks */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                    Catatan Tindakan (Terlihat oleh karyawan)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Contoh: Kami telah memesan perangkat pengganti. Coba muat ulang koneksi VPN Anda."
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-brand-teal focus:bg-white rounded-xl text-slate-800 text-xs focus:outline-none resize-none"
                  />
                </div>

              </div>

              {/* Footer */}
              <div className="bg-slate-50 px-6 py-4 flex justify-end gap-3.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-350 text-slate-700 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-brand-teal hover:bg-brand-teal-hover text-white font-semibold rounded-xl text-xs transition-all shadow-sm cursor-pointer"
                >
                  Simpan Perubahan Administrasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Ticket Modal (On Behalf of User) */}
      {showNewTicketModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden animate-fade-in text-left">
            <div className="bg-brand-teal text-white p-6 flex justify-between items-start">
              <div>
                <h3 className="font-display font-bold text-xl">Buat Tiket (Atas Nama Karyawan)</h3>
                <p className="text-teal-100 text-xs mt-1">Kirimkan aduan/permintaan baru ke dalam sistem log atas nama karyawan</p>
              </div>
              <button 
                onClick={() => setShowNewTicketModal(false)}
                className="text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-xl transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateTicketOnBehalf}>
              <div className="p-6 space-y-4">
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                      Nama Pembuat
                    </label>
                    <input
                      type="text"
                      required
                      value={newTicketCreator}
                      onChange={(e) => setNewTicketCreator(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                      ID Karyawan
                    </label>
                    <input
                      type="text"
                      required
                      value={newTicketCreatorId}
                      onChange={(e) => setNewTicketCreatorId(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                    Judul Masalah / Subjek
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Tidak dapat mengakses email perusahaan..."
                    value={newTicketTitle}
                    onChange={(e) => setNewTicketTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                      Kategori
                    </label>
                    <select
                      value={newTicketCategory}
                      onChange={(e) => setNewTicketCategory(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none cursor-pointer"
                    >
                      <option value="Hardware">💻 Perangkat Keras</option>
                      <option value="Software">💿 Perangkat Lunak</option>
                      <option value="Network">🌐 Jaringan</option>
                      <option value="Access">🔑 Akses</option>
                      <option value="Other">❓ Lainnya</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                      Prioritas
                    </label>
                    <select
                      value={newTicketPriority}
                      onChange={(e) => setNewTicketPriority(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none cursor-pointer"
                    >
                      <option value="Low">Rendah (Low)</option>
                      <option value="Medium">Sedang (Medium)</option>
                      <option value="High">Tinggi (High)</option>
                      <option value="Critical">Kritis (Critical)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                    Deskripsi Masalah
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Berikan detail rincian masalah..."
                    value={newTicketDesc}
                    onChange={(e) => setNewTicketDesc(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none resize-none"
                  />
                </div>

              </div>

              <div className="bg-slate-50 px-6 py-4 flex justify-end gap-3.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewTicketModal(false)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-350 text-slate-700 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-brand-teal hover:bg-brand-teal-hover text-white font-semibold rounded-xl text-xs transition-all shadow-sm cursor-pointer"
                >
                  Ajukan Tiket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New User Modal */}
      {showNewUserModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-fade-in text-left">
            <div className="bg-brand-teal text-white p-6 flex justify-between items-start">
              <div>
                <h3 className="font-display font-bold text-xl">Buat Akun Karyawan</h3>
                <p className="text-teal-100 text-xs mt-1">Daftarkan karyawan baru ke dalam domain Helpdesk</p>
              </div>
              <button 
                onClick={() => setShowNewUserModal(false)}
                className="text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-lg transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateUser}>
              <div className="p-6 space-y-4">
                
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                    Nama Karyawan
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Alice Cooper"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                    Email Perusahaan
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="alice@helpdesk.com"
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                      ID Karyawan
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="EMP-20005"
                      value={newUserEmpId}
                      onChange={(e) => setNewUserEmpId(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                      Peran Sistem
                    </label>
                    <select
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:outline-none cursor-pointer"
                    >
                      <option value="user">Karyawan (User)</option>
                      <option value="admin">Administrator (Admin)</option>
                    </select>
                  </div>
                </div>

              </div>

              <div className="bg-slate-50 px-6 py-4 flex justify-end gap-3.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewUserModal(false)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-350 text-slate-700 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-brand-teal hover:bg-brand-teal-hover text-white font-semibold rounded-xl text-xs transition-all shadow-sm cursor-pointer"
                >
                  Buat Karyawan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
