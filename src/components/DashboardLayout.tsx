import React, { useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useTicketStore } from '../store/useTicketStore';
import { 
  LogOut, Search, Bell, Grid, Home, Ticket as TicketIcon, 
  Users, BarChart3, Settings, HelpCircle, ChevronDown, Menu, X, Shield,
  AlertCircle, CheckCircle, Clock
} from 'lucide-react';
import { Logo } from './Logo';
import { formatRelativeTime } from '../utils/date';

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

interface DashboardLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: any) => void;
  searchTerm?: string;
  onSearchChange?: (term: string) => void;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  activeTab,
  onTabChange,
  searchTerm = '',
  onSearchChange,
}) => {
  const { user, logout } = useAuthStore();
  const tickets = useTicketStore((state) => state.tickets);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('helpdesk_read_notifications') || '[]');
    } catch (e) {
      return [];
    }
  });

  const translateStatus = (status: string) => {
    switch (status) {
      case 'Open': return 'Terbuka';
      case 'Pending': return 'Ditangguhkan';
      case 'Resolved': return 'Selesai';
      case 'Closed': return 'Ditutup';
      default: return status;
    }
  };

  // Generate dynamic notification items based on tickets and user role
  const getNotifications = () => {
    const list: {
      id: string;
      type: 'info' | 'success' | 'warning';
      title: string;
      message: React.ReactNode;
      time: string;
      timestamp: number;
    }[] = [];



    // Filter tickets based on role (General staff see their own, admins see all)
    const targetTickets = user?.role === 'admin' 
      ? tickets 
      : tickets.filter(t => t.creatorEmployeeId === user?.employeeId);

    targetTickets.forEach((t) => {
      // 1. Ticket Created Notification
      list.push({
        id: `created-${t.id}`,
        type: 'info',
        title: user?.role === 'admin' ? 'Tiket Baru Dibuka' : 'Tiket Diajukan',
        message: user?.role === 'admin' ? (
          <span><strong>{t.createdBy}</strong> membuka tiket baru <strong>{t.id}</strong>: "{t.title}"</span>
        ) : (
          <span>Anda telah mengajukan tiket <strong>{t.id}</strong>: "{t.title}"</span>
        ),
        time: formatRelativeTime(t.createdAt),
        timestamp: new Date(t.createdAt).getTime(),
      });

      // 2. Ticket Status Changed Notification (if not Open)
      if (t.status !== 'Open') {
        list.push({
          id: `status-${t.id}-${t.status}`,
          type: t.status === 'Resolved' ? 'success' : 'warning',
          title: t.status === 'Resolved' ? 'Tiket Selesai' : 'Pembaruan Tiket',
          message: user?.role === 'admin' ? (
            <span>Status tiket <strong>{t.id}</strong> diperbarui menjadi <strong>{translateStatus(t.status)}</strong></span>
          ) : (
            <span>Status tiket Anda <strong>{t.id}</strong> kini menjadi <strong>{translateStatus(t.status)}</strong>{t.technician ? ` oleh ${t.technician}` : ''}</span>
          ),
          time: formatRelativeTime(t.updatedAt),
          timestamp: new Date(t.updatedAt).getTime(),
        });
      }

      // 3. Remarks Comment Notification
      if (t.notes) {
        list.push({
          id: `remarks-${t.id}`,
          type: 'success',
          title: 'Catatan Ditambahkan',
          message: user?.role === 'admin' ? (
            <span>Catatan administrator disimpan untuk <strong>{t.id}</strong></span>
          ) : (
            <span>Admin IT Support memberikan catatan pada <strong>{t.id}</strong>: "{t.notes}"</span>
          ),
          time: formatRelativeTime(t.updatedAt),
          timestamp: new Date(t.updatedAt).getTime() + 1000,
        });
      }
    });

    // Sort by timestamp descending and take the most recent 15
    return list.sort((a, b) => b.timestamp - a.timestamp).slice(0, 15);
  };

  const notifications = getNotifications();
  const unreadNotifications = notifications.filter(n => !readIds.includes(n.id));
  const unreadCount = unreadNotifications.length;

  const handleMarkAllRead = () => {
    const allIds = notifications.map(n => n.id);
    const newReadIds = Array.from(new Set([...readIds, ...allIds]));
    setReadIds(newReadIds);
    localStorage.setItem('helpdesk_read_notifications', JSON.stringify(newReadIds));
  };

  const handleNotificationClick = (id: string) => {
    if (!readIds.includes(id)) {
      const newReadIds = [...readIds, id];
      setReadIds(newReadIds);
      localStorage.setItem('helpdesk_read_notifications', JSON.stringify(newReadIds));
    }
  };

  // Define sidebar items based on role (Indonesian labels)
  const getSidebarItems = (): SidebarItem[] => {
    if (user?.role === 'admin') {
      return [
        { id: 'home', label: 'Beranda', icon: Home },
        { id: 'tickets', label: 'Daftar Tiket', icon: TicketIcon },
        { id: 'users', label: 'Daftar Karyawan', icon: Users },
        { id: 'reports', label: 'Laporan', icon: BarChart3 },
        { id: 'settings', label: 'Pengaturan', icon: Settings },
      ];
    }
    
    // For general employees (User)
    return [
      { id: 'home', label: 'Beranda', icon: Home },
      { id: 'tickets', label: 'Tiket Saya', icon: TicketIcon },
      { id: 'settings', label: 'Pengaturan', icon: Settings },
    ];
  };

  const menuItems = getSidebarItems();

  const handleTabClick = (tabId: string) => {
    onTabChange(tabId);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-800 font-sans antialiased">
      
      {/* 1. SIDEBAR (DESKTOP) */}
      <aside className="w-[260px] bg-white border-r border-slate-100 shrink-0 hidden md:flex flex-col justify-between py-6">
        <div>
          {/* Custom Branding Header */}
          <div className="px-6 mb-8 text-left">
            <Logo size="sm" showText={true} />
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5 px-4">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 font-semibold text-sm cursor-pointer ${
                    isActive
                      ? 'bg-slate-50 text-brand-teal relative font-bold'
                      : 'text-slate-500 hover:bg-slate-50/50 hover:text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <Icon size={18} className={isActive ? 'text-brand-teal' : 'text-slate-400'} />
                    <span>{item.label}</span>
                  </div>
                  {isActive && <span className="absolute right-0 top-1/4 bottom-1/4 w-1 bg-brand-teal rounded-l-md"></span>}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Help Center Footer */}
        <div className="px-4">
          <button 
            onClick={() => alert(`Direktori Pusat Bantuan IT JuaraCoding:\nTelepon: +62 812-3456-7890\nEmail: itsupport@juaracoding.com`)}
            className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors font-semibold text-sm text-left cursor-pointer"
          >
            <HelpCircle size={18} className="text-slate-400" />
            <span>Pusat Bantuan</span>
          </button>
        </div>
      </aside>

      {/* 2. SIDEBAR (MOBILE DRAWER) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 md:hidden">
          <aside className="w-[260px] bg-white h-full flex flex-col justify-between py-6 animate-fade-in border-r border-slate-100">
            <div>
              <div className="px-6 mb-8 flex items-center justify-between">
                <Logo size="sm" showText={true} />
                <button 
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-slate-400 hover:text-slate-600 p-1"
                >
                  <X size={18} />
                </button>
              </div>

              <nav className="space-y-1.5 px-4">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleTabClick(item.id)}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 font-semibold text-sm cursor-pointer ${
                        isActive
                          ? 'bg-slate-50 text-brand-teal relative font-bold'
                          : 'text-slate-500 hover:bg-slate-50/50 hover:text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <Icon size={18} className={isActive ? 'text-brand-teal' : 'text-slate-400'} />
                        <span>{item.label}</span>
                      </div>
                      {isActive && <span className="absolute right-0 top-1/4 bottom-1/4 w-1 bg-brand-teal rounded-l-md"></span>}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="px-4">
              <button 
                onClick={() => alert(`Direktori Pusat Bantuan IT JuaraCoding:\nTelepon: +62 812-3456-7890\nEmail: itsupport@juaracoding.com`)}
                className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors font-semibold text-sm text-left cursor-pointer"
              >
                <HelpCircle size={18} className="text-slate-400" />
                <span>Pusat Bantuan</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* 3. MAIN WORKSPACE CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* TOP HEADER NAVBAR */}
        <header className="h-16 bg-white border-b border-slate-100 px-4 md:px-6 flex items-center justify-between sticky top-0 z-35 shadow-sm">
          {/* Left search & mobile burger */}
          <div className="flex items-center gap-3 w-full max-w-md">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 text-slate-500 hover:bg-slate-50 rounded-xl md:hidden shrink-0"
            >
              <Menu size={20} />
            </button>

            {onSearchChange && (
              <div className="relative w-full">
                <Search className="absolute inset-y-0 left-3 flex items-center text-slate-400 pointer-events-none mt-2.5" size={18} />
                <input
                  type="text"
                  placeholder="Cari tiket, karyawan, atau artikel bantuan..."
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-[#f8fafc] border border-slate-200 focus:bg-white rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-brand-teal-bg/30 text-slate-800 transition-all placeholder:text-slate-400"
                />
              </div>
            )}
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2 md:gap-4">
            
            {/* Admin Badge */}
            {user?.role === 'admin' && (
              <span className="hidden sm:inline-flex bg-brand-teal-bg text-brand-teal text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border border-teal-100 items-center gap-1">
                <Shield size={12} />
                Portal Admin
              </span>
            )}

            {/* Notifications Button */}
            <div className="relative">
              <button 
                onClick={() => setNotificationOpen(!notificationOpen)}
                className="p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-800 rounded-xl relative transition-all cursor-pointer"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-4 h-4 px-1 bg-rose-500 text-white text-[9px] font-extrabold rounded-full flex items-center justify-center border border-white leading-none">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notificationOpen && (
                <div className="absolute right-0 mt-2.5 w-80 md:w-96 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 text-left z-50 animate-fade-in flex flex-col max-h-[460px]">
                  <div className="flex justify-between items-center pb-2.5 border-b border-slate-100 mb-2">
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">Notifikasi</h4>
                      <p className="text-[10px] text-slate-400 font-semibold">{unreadCount} pembaruan belum dibaca</p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-[10px] font-bold text-brand-teal hover:text-brand-teal-hover transition-colors cursor-pointer"
                      >
                        Tandai semua dibaca
                      </button>
                    )}
                  </div>

                  <div className="space-y-2 overflow-y-auto flex-1 pr-1 max-h-80 scrollbar-thin">
                    {notifications.length === 0 ? (
                      <div className="text-center py-8 text-slate-400">
                        <Bell size={24} className="mx-auto text-slate-350 mb-2" />
                        <p className="text-xs">Belum ada notifikasi</p>
                      </div>
                    ) : (
                      notifications.map((n) => {
                        const isUnread = !readIds.includes(n.id);
                        return (
                          <div
                            key={n.id}
                            onClick={() => handleNotificationClick(n.id)}
                            className={`p-3 rounded-xl border transition-all cursor-pointer flex gap-3 text-xs text-left ${
                              isUnread
                                ? 'bg-slate-50 border-slate-100 hover:bg-slate-100/50'
                                : 'bg-white border-transparent hover:bg-slate-50/50'
                            }`}
                          >
                            <div className={`p-2 rounded-lg shrink-0 h-fit ${
                              n.type === 'success' ? 'bg-emerald-50 text-emerald-600' :
                              n.type === 'warning' ? 'bg-amber-50 text-amber-600' :
                              'bg-blue-50 text-blue-600'
                            }`}>
                              {n.type === 'success' && <CheckCircle size={14} />}
                              {n.type === 'warning' && <Clock size={14} />}
                              {n.type === 'info' && <AlertCircle size={14} />}
                            </div>
                            
                            <div className="space-y-0.5 flex-1 min-w-0">
                              <div className="flex justify-between items-start gap-2">
                                <span className="font-bold text-slate-800 leading-tight block">{n.title}</span>
                                <span className="text-[10px] text-slate-400 font-semibold shrink-0">{n.time}</span>
                              </div>
                              <p className="text-slate-500 text-[11px] leading-relaxed pr-1 break-words">
                                {n.message}
                              </p>
                            </div>

                            {isUnread && (
                              <span className="w-1.5 h-1.5 bg-rose-500 rounded-full shrink-0 self-center"></span>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Grid Apps Button */}
            <button 
              onClick={() => alert('Aksi Cepat: JuaraCoding LMS, Direktori Dukungan.')}
              className="p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-800 rounded-xl transition-all hidden sm:block"
            >
              <Grid size={20} />
            </button>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-1.5 p-1 rounded-xl hover:bg-slate-50 transition-all focus:outline-none cursor-pointer"
              >
                {user?.avatarUrl ? (
                  <img 
                    src={user.avatarUrl} 
                    alt={user.name} 
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-brand-teal/10"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-brand-teal-bg text-brand-teal flex items-center justify-center font-bold">
                    {user?.name.charAt(0)}
                  </div>
                )}
                <ChevronDown size={14} className="text-slate-400" />
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2.5 w-52 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 text-left z-50 overflow-hidden animate-fade-in">
                  <div className="px-4 py-2 border-b border-slate-50">
                    <p className="font-bold text-slate-800 text-sm line-clamp-1">{user?.name}</p>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase">{user?.employeeId}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-rose-600 hover:bg-rose-50/50 text-xs font-semibold transition-colors text-left cursor-pointer"
                  >
                    <LogOut size={14} />
                    <span>Keluar</span>
                  </button>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* WORKSPACE CONTENT MAIN BODY */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>

      </div>

    </div>
  );
};
