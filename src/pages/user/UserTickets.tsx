import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { useTicketStore } from '../../store/useTicketStore';
import type { Ticket } from '../../data/mockData';
import { 
  Clock, X, ChevronsUp, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, 
  User as UserIcon, SlidersHorizontal, ArrowUpDown
} from 'lucide-react';
import { formatRelativeTime, formatFullDate } from '../../utils/date';

interface UserTicketsProps {
  searchTerm: string;
}

export const UserTickets: React.FC<UserTicketsProps> = ({ searchTerm }) => {
  const { user } = useAuthStore();
  const tickets = useTicketStore((state) => state.tickets);
  const loadTickets = useTicketStore((state) => state.loadTickets);

  // Filter tabs & pagination states
  const [statusTab, setStatusTab] = useState<'ALL' | 'Open' | 'Pending' | 'Resolved' | 'Closed'>('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  // Selected ticket for modal detail view
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  // Reset pagination on search or tab changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusTab]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  // Translate category to Indonesian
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

  // Translate status to Indonesian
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

  const statusColors = {
    Open: 'bg-orange-50 text-orange-600 border-orange-100',
    Pending: 'bg-blue-50 text-blue-600 border-blue-100',
    Resolved: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    Closed: 'bg-slate-100 text-slate-500 border-slate-200',
  };

  const priorityColors = {
    Low: 'bg-slate-100 text-slate-700 border-slate-200',
    Medium: 'bg-blue-50 text-blue-700 border-blue-100',
    High: 'bg-amber-50 text-amber-700 border-amber-100',
    Critical: 'bg-rose-50 text-rose-700 border-rose-100',
  };

  // Filter own tickets by active employee ID
  const ownTickets = tickets.filter(t => t.creatorEmployeeId === user?.employeeId);

  // Filter by tab status and search query
  const filteredTickets = ownTickets.filter((t) => {
    const matchesSearch = 
      t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.description.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesStatus = statusTab === 'ALL' || t.status === statusTab;
    return matchesSearch && matchesStatus;
  });

  // Client-side pagination (4 entries per page)
  const pageSize = 4;
  const totalEntries = filteredTickets.length;
  const totalPages = Math.ceil(totalEntries / pageSize);
  const startIndex = totalEntries === 0 ? 0 : (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalEntries);
  const paginatedTickets = filteredTickets.slice(startIndex, endIndex);


  return (
    <div className="p-6 space-y-6 text-left animate-fade-in">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl text-slate-800 leading-tight">Riwayat Tiket Saya</h1>
          <p className="text-slate-400 text-sm mt-1">Audit, cari, dan lacak catatan penyelesaian dari permintaan teknis Anda.</p>
        </div>
      </div>

      {/* Filter and tab bar */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Status tabs */}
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
              {tab === 'ALL' ? 'Semua Tiket Saya' : translateStatus(tab)}
            </button>
          ))}
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => alert('Filter diterapkan berdasarkan tab status & kata kunci pencarian.')}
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

      {/* Tickets Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {totalEntries === 0 ? (
          <div className="text-center py-20 px-4">
            <Clock size={40} className="mx-auto text-slate-300 mb-3" />
            <h4 className="font-semibold text-slate-700 text-sm">Tiket tidak ditemukan</h4>
            <p className="text-slate-400 text-xs mt-1">Tidak ada tiket yang cocok dengan kata kunci pencarian atau filter status Anda.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm text-slate-600">
              <thead className="bg-[#f1f5f9]/70 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4.5">ID Tiket</th>
                  <th className="px-6 py-4.5">Subjek</th>
                  <th className="px-6 py-4.5">Kategori</th>
                  <th className="px-6 py-4.5">Prioritas</th>
                  <th className="px-6 py-4.5">Status</th>
                  <th className="px-6 py-4.5">Teknisi</th>
                  <th className="px-6 py-4.5">Pembaruan Terakhir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedTickets.map((t) => (
                  <tr
                    key={t.id}
                    onClick={() => setSelectedTicket(t)}
                    className="hover:bg-slate-50/50 cursor-pointer transition-colors group"
                  >
                    <td className="px-6 py-5 font-bold text-slate-800 tracking-wider">
                      {t.id}
                    </td>
                    <td className="px-6 py-5 font-semibold text-slate-800 line-clamp-1 max-w-[240px] md:max-w-[320px] pt-7.5">
                      {t.title}
                    </td>
                    <td className="px-6 py-5">
                      <span className="px-2 py-0.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-600">
                        {translateCategory(t.category)}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      {renderPriorityIcon(t.priority)}
                    </td>
                    <td className="px-6 py-5">
                      <span className={`text-[10px] font-extrabold px-3 py-0.5 rounded border tracking-wider uppercase ${statusBadges[t.status]}`}>
                        {translateStatus(t.status)}
                      </span>
                    </td>
                    <td className="px-6 py-5 font-semibold text-slate-700">
                      {t.technician || <span className="text-slate-400 italic font-normal">Belum Ditugaskan</span>}
                    </td>
                    <td className="px-6 py-5 text-xs font-medium text-slate-400">
                      {formatRelativeTime(t.createdAt)}
                    </td>
                  </tr>
                ))}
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

      {/* Ticket Details Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden animate-fade-in text-left border border-slate-100">
            <div className="bg-brand-teal text-white p-6 flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold text-teal-100 uppercase tracking-widest">{selectedTicket.id}</span>
                <h3 className="font-display font-bold text-xl mt-1">{selectedTicket.title}</h3>
              </div>
              <button 
                onClick={() => setSelectedTicket(null)}
                className="text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-xl transition-all"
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
    </div>
  );
};
