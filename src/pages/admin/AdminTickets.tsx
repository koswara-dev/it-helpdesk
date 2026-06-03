import React, { useState, useEffect } from 'react';
import { useTicketStore } from '../../store/useTicketStore';
import { mockUsers } from '../../data/mockData';
import type { Ticket } from '../../data/mockData';
import { 
  Plus, ChevronsUp, ChevronUp, ChevronDown, 
  ChevronLeft, ChevronRight, X, SlidersHorizontal, 
  ArrowUpDown, Clock
} from 'lucide-react';
import { formatRelativeTime } from '../../utils/date';

interface AdminTicketsProps {
  searchTerm: string;
}

export const AdminTickets: React.FC<AdminTicketsProps> = ({ searchTerm }) => {
  const tickets = useTicketStore((state) => state.tickets);
  const loadTickets = useTicketStore((state) => state.loadTickets);
  const addTicket = useTicketStore((state) => state.addTicket);
  const updateTicket = useTicketStore((state) => state.updateTicket);

  // Tickets Tab status & pagination states
  const [statusTab, setStatusTab] = useState<'ALL' | 'Open' | 'Pending' | 'Resolved' | 'Closed'>('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  // Modal Controls
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);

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

  // Reset pagination on search or tab changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusTab]);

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

  const startEditTicket = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setNewStatus(ticket.status);
    setNewTechnician(ticket.technician || '');
    setNewNotes(ticket.notes || '');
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

  // Filter tickets specifically for this layout tab
  const ticketsForTab = tickets.filter((t) => {
    const matchesSearch = 
      t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      t.createdBy.toLowerCase().includes(searchTerm.toLowerCase()) || 
      t.id.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesStatus = statusTab === 'ALL' || t.status === statusTab;
    return matchesSearch && matchesStatus;
  });

  // Pagination setup
  const pageSize = 4; // Exactly matching the design rows limit
  const totalEntries = ticketsForTab.length;
  const totalPages = Math.ceil(totalEntries / pageSize);
  const startIndex = totalEntries === 0 ? 0 : (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalEntries);
  const paginatedTickets = ticketsForTab.slice(startIndex, endIndex);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const mockCreatorsColors = [
    { name: 'Admin Helpdesk', initials: 'AH', color: 'bg-teal-50 text-teal-700 border-teal-200' },
    { name: 'Ahmad Hasan', initials: 'AH', color: 'bg-blue-50 text-blue-700 border-blue-200' },
    { name: 'Siti Nurbaya', initials: 'SN', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    { name: 'Budi Santoso', initials: 'BS', color: 'bg-amber-50 text-amber-700 border-amber-200' },
    { name: 'Dian Wijaya', initials: 'DW', color: 'bg-slate-100 text-slate-700 border-slate-200' },
  ];



  return (
    <div className="p-6 space-y-6 text-left animate-fade-in">
      {/* Header Title Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl text-slate-800 leading-tight">Daftar Tiket</h1>
          <p className="text-slate-400 text-sm mt-1">Kelola dan pantau semua permintaan bantuan IT.</p>
        </div>

        <button
          onClick={() => setShowNewTicketModal(true)}
          className="inline-flex items-center gap-2 bg-[#c59b3f] hover:bg-brand-gold-hover text-white px-4 py-2.5 rounded-xl font-semibold shadow-md shadow-brand-gold-light/40 text-xs transition-all active:scale-[0.98] self-start cursor-pointer"
        >
          <Plus size={16} /> Buat Tiket
        </button>
      </div>

      {/* Filter Bar Box */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left tabs filter */}
        <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-200/60 max-w-fit flex-wrap gap-1">
          {(['ALL', 'Open', 'Pending', 'Resolved', 'Closed'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusTab(tab)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                statusTab === tab
                  ? 'bg-[#064e4e] text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab === 'ALL' ? 'Semua Tiket' : translateStatus(tab)}
            </button>
          ))}
        </div>

        {/* Right Filter & Sort triggers */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => alert('Saring diterapkan berdasarkan tab status & kata kunci pencarian.')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 hover:border-slate-300 rounded-xl text-slate-600 hover:text-slate-800 bg-white font-bold text-xs transition-colors shadow-sm cursor-pointer"
          >
            <SlidersHorizontal size={14} className="text-slate-400" />
            <span>Saring</span>
          </button>
          <button
            onClick={() => alert('Pengurutan: Berdasarkan tanggal (terbaru dahulu).')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 hover:border-slate-300 rounded-xl text-slate-600 hover:text-slate-800 bg-white font-bold text-xs transition-colors shadow-sm cursor-pointer"
          >
            <ArrowUpDown size={14} className="text-slate-400" />
            <span>Urutkan</span>
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {totalEntries === 0 ? (
          <div className="text-center py-20 px-4">
            <Clock size={40} className="mx-auto text-slate-300 mb-3" />
            <h4 className="font-semibold text-slate-700 text-sm">Tiket tidak ditemukan</h4>
            <p className="text-slate-400 text-xs mt-1">Tidak ada entri yang cocok dengan pencarian atau filter status Anda.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm text-slate-600">
              <thead className="bg-[#f1f5f9]/70 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4.5">ID Tiket</th>
                  <th className="px-6 py-4.5">Pengguna</th>
                  <th className="px-6 py-4.5">Subjek</th>
                  <th className="px-6 py-4.5">Prioritas</th>
                  <th className="px-6 py-4.5">Status</th>
                  <th className="px-6 py-4.5">Pembaruan Terakhir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedTickets.map((t) => {
                  const creatorMeta = mockCreatorsColors.find(c => c.name === t.createdBy);
                  const matchUser = mockUsers.find(u => u.employeeId === t.creatorEmployeeId);
                  
                  return (
                    <tr
                      key={t.id}
                      onClick={() => startEditTicket(t)}
                      className="hover:bg-slate-50/50 cursor-pointer transition-colors group"
                    >
                      <td className="px-6 py-5 font-bold text-slate-800 tracking-wider">
                        {t.id}
                      </td>
                      
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          {matchUser?.avatarUrl ? (
                            <img
                              src={matchUser.avatarUrl}
                              alt={t.createdBy}
                              className="w-8 h-8 rounded-full object-cover shrink-0 ring-2 ring-slate-100"
                            />
                          ) : (
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 border ${
                              creatorMeta?.color || 'bg-slate-100 text-slate-600 border-slate-200'
                            }`}>
                              {getInitials(t.createdBy)}
                            </div>
                          )}
                          <div className="text-left">
                            <p className="font-bold text-slate-800 leading-tight">{t.createdBy}</p>
                            <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                              {matchUser?.department || t.creatorDepartment || 'Staf Umum'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5 font-semibold text-slate-800 line-clamp-1 max-w-[240px] md:max-w-[320px] pt-7.5">
                        {t.title}
                      </td>

                      <td className="px-6 py-5">
                        {renderPriorityIcon(t.priority)}
                      </td>

                      <td className="px-6 py-5">
                        <span className={`text-[10px] font-extrabold px-3 py-0.5 rounded border tracking-wider uppercase ${statusBadges[t.status]}`}>
                          {translateStatus(t.status)}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-xs font-medium text-slate-400">
                        {formatRelativeTime(t.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {totalEntries > 0 && (
          <div className="px-6 py-4.5 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-medium bg-white">
            <div>
              Menampilkan <span className="font-bold text-slate-800">{startIndex + 1}</span> sampai <span className="font-bold text-slate-800">{endIndex}</span> dari <span className="font-bold text-slate-800">{totalEntries}</span> entri
            </div>
            
            <div className="flex items-center gap-1.5 select-none">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-1.5 border border-slate-200 rounded-lg hover:border-slate-300 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:border-slate-200 transition-colors shrink-0 cursor-pointer"
              >
                <ChevronLeft size={14} className="text-slate-500" />
              </button>
              
              {Array.from({ length: totalPages }).map((_, index) => {
                const pageNum = index + 1;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-7.5 h-7.5 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                      currentPage === pageNum
                        ? 'bg-[#064e4e] text-white border-[#064e4e] shadow-sm'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-1.5 border border-slate-200 rounded-lg hover:border-slate-300 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:border-slate-200 transition-colors shrink-0 cursor-pointer"
              >
                <ChevronRight size={14} className="text-slate-500" />
              </button>
            </div>
          </div>
        )}
      </div>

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
              <div className="bg-slate-50 px-6 py-4 flex justify-end gap-3.5">
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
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

              <div className="bg-slate-50 px-6 py-4 flex justify-end gap-3.5">
                <button
                  type="button"
                  onClick={() => setShowNewTicketModal(false)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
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
    </div>
  );
};
