export interface User {
  id: string;
  name: string;
  email: string;
  employeeId: string;
  role: 'admin' | 'user';
  department?: string;
  avatarUrl?: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  category: 'Hardware' | 'Software' | 'Network' | 'Access' | 'Other';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Open' | 'Pending' | 'Resolved' | 'Closed';
  createdBy: string; // User Name
  creatorEmployeeId: string;
  creatorDepartment?: string;
  createdAt: string;
  updatedAt: string;
  technician?: string;
  notes?: string;
}

export const mockUsers: (User & { passwordHash: string })[] = [
  {
    id: '1',
    name: 'Admin Helpdesk',
    email: 'admin@helpdesk.com',
    employeeId: 'EMP-10001',
    role: 'admin',
    passwordHash: 'admin123',
    department: 'Departemen IT Support',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=100',
  },
  {
    id: '2',
    name: 'Ahmad Hasan',
    email: 'ahmad@helpdesk.com',
    employeeId: 'EMP-20002',
    role: 'user',
    passwordHash: 'user123',
    department: 'Departemen Pemasaran',
  },
  {
    id: '3',
    name: 'Siti Nurbaya',
    email: 'siti@helpdesk.com',
    employeeId: 'EMP-20003',
    role: 'user',
    passwordHash: 'user123',
    department: 'Departemen Keuangan',
  },
  {
    id: '4',
    name: 'Budi Santoso',
    email: 'budi@helpdesk.com',
    employeeId: 'EMP-20004',
    role: 'user',
    passwordHash: 'user123',
    department: 'Departemen SDM',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100',
  },
  {
    id: '5',
    name: 'Dian Wijaya',
    email: 'dian@helpdesk.com',
    employeeId: 'EMP-20005',
    role: 'user',
    passwordHash: 'user123',
    department: 'Departemen Operasional',
  }
];

// Generate 42 tickets to fulfill "Showing 1 to 4 of 42 entries" layout requirement
const initialTickets: Ticket[] = [
  {
    id: '#TKT-2039',
    title: 'Tidak bisa mengakses Shared Drive Z:',
    description: 'Gagal menghubungkan ke folder bersama Z: untuk aset pemasaran. Muncul error jalur jaringan tidak ditemukan.',
    category: 'Network',
    priority: 'High',
    status: 'Open',
    createdBy: 'Ahmad Hasan',
    creatorEmployeeId: 'EMP-20002',
    creatorDepartment: 'Departemen Pemasaran',
    createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(), // 10 mins ago
    updatedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
  },
  {
    id: '#TKT-2038',
    title: 'Permintaan mouse ergonomis baru',
    description: 'Meminta mouse ergonomis standar untuk meja kerja saya sesuai rekomendasi kesehatan kerja.',
    category: 'Hardware',
    priority: 'Medium',
    status: 'Pending',
    createdBy: 'Siti Nurbaya',
    creatorEmployeeId: 'EMP-20003',
    creatorDepartment: 'Departemen Keuangan',
    createdAt: new Date(Date.now() - 120 * 60 * 1000).toISOString(), // 2 hours ago
    updatedAt: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
  },
  {
    id: '#TKT-2035',
    title: 'Konfigurasi printer di lantai 3',
    description: 'Membutuhkan instalasi driver printer pada laptop baru saya untuk printer Xerox di lantai 3.',
    category: 'Hardware',
    priority: 'Low',
    status: 'Resolved',
    createdBy: 'Budi Santoso',
    creatorEmployeeId: 'EMP-20004',
    creatorDepartment: 'Departemen SDM',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Yesterday
    updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    technician: 'Admin Helpdesk',
    notes: 'Telah dikonfigurasi secara jarak jauh. Halaman uji coba cetak berhasil dicetak.'
  },
  {
    id: '#TKT-2034',
    title: 'Jaringan internet terputus di Blok B',
    description: 'Seluruh lantai di Blok B mengalami gangguan jaringan Wi-Fi dan kabel ethernet terputus total.',
    category: 'Network',
    priority: 'High',
    status: 'Open',
    createdBy: 'Dian Wijaya',
    creatorEmployeeId: 'EMP-20005',
    creatorDepartment: 'Departemen Operasional',
    createdAt: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(), // Yesterday
    updatedAt: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
  }
];

// Seed other mock tickets to reach 42 entries
const mockSubjects = [
  'Outlook macet saat dibuka',
  'Pembaruan lisensi software plugin Excel',
  'Pengaturan profil VPN untuk kerja jarak jauh',
  'Penggantian tombol keyboard yang macet',
  'Reset kata sandi Portal SDM',
  'Koneksi basis data ERP mengalami timeout',
  'Permintaan monitor tambahan kedua',
  'Pembaruan token akses GitLab',
  'Masalah keterlambatan notifikasi Teams',
  'Peningkatan sistem dari Win10 ke Win11',
];

const mockCreators = [
  { name: 'Ahmad Hasan', id: 'EMP-20002', dept: 'Departemen Pemasaran' },
  { name: 'Siti Nurbaya', id: 'EMP-20003', dept: 'Departemen Keuangan' },
  { name: 'Budi Santoso', id: 'EMP-20004', dept: 'Departemen SDM' },
  { name: 'Dian Wijaya', id: 'EMP-20005', dept: 'Departemen Operasional' },
];

const mockPriorities: ('Low' | 'Medium' | 'High' | 'Critical')[] = ['Low', 'Medium', 'High', 'Critical'];
const mockStatuses: ('Open' | 'Pending' | 'Resolved' | 'Closed')[] = ['Open', 'Pending', 'Resolved', 'Closed'];
const mockCategories: ('Hardware' | 'Software' | 'Network' | 'Access' | 'Other')[] = ['Hardware', 'Software', 'Network', 'Access', 'Other'];

// Loop to generate remaining 38 tickets
for (let i = 1; i <= 38; i++) {
  const creator = mockCreators[i % mockCreators.length];
  const priority = mockPriorities[i % mockPriorities.length];
  const status = mockStatuses[i % mockStatuses.length];
  const category = mockCategories[i % mockCategories.length];
  const idNum = 2000 - i;
  
  initialTickets.push({
    id: `#TKT-${idNum}`,
    title: mockSubjects[i % mockSubjects.length] + ` (Ref #${i})`,
    description: `Detail masalah otomatis untuk pengujian entri nomor ${i}. Membantu verifikasi pengguliran halaman dan pelacakan log.`,
    category,
    priority,
    status,
    createdBy: creator.name,
    creatorEmployeeId: creator.id,
    creatorDepartment: creator.dept,
    createdAt: new Date(Date.now() - (i + 2) * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - (i + 1) * 24 * 60 * 60 * 1000).toISOString(),
    technician: status !== 'Open' ? 'Admin Helpdesk' : undefined,
    notes: status === 'Resolved' ? 'Selesai setelah membersihkan cache driver.' : undefined,
  });
}

export const mockTickets: Ticket[] = initialTickets;

export const supportContact = {
  phone: '+62 812-3456-7890',
  email: 'itsupport@juaracoding.com',
  hours: 'Senin - Jumat, 08:00 - 17:00 (WIB)',
  telegram: '@JuaraCodingITSupport'
};
