import React, { useMemo } from 'react';
import { LayoutDashboard, Package, TrendingUp, Users, Settings, LogOut, ShoppingCart } from 'lucide-react';
import useUserProfile from '@/hooks/useUserProfile';

const Sidebar = ({ user, activePage, setActivePage, handleLogout }) => {
    const { profile } = useUserProfile(user?.email || '');

    const allNavItems = [
        { id: 'dashboardSection', icon: LayoutDashboard, label: 'Dashboard' },
        { id: 'itemsSection', icon: Package, label: 'Daftar Barang' },
        { id: 'reportsSection', icon: TrendingUp, label: 'Laporan Stok', roles: ['admin'] },
        { id: 'omsetReportSection', icon: TrendingUp, label: 'Laporan Omset', roles: ['admin'] },
        { id: 'purchasingSection', icon: ShoppingCart, label: 'Belanja' },
        { id: 'suppliersSection', icon: Users, label: 'Supplier', roles: ['admin'] },
        { id: 'settingsSection', icon: Settings, label: 'Pengaturan', roles: ['admin'] },
    ];

    const navItems = useMemo(() => {
        return allNavItems.filter(item => {
            if (!item.roles) return true;
            if (!user?.role) return false;
            return item.roles.includes(user.role);
        });
    }, [user]);

    // Ambil inisial dari nama profil
    const initials = profile.name
        ? profile.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
        : (user?.email?.[0] || '?').toUpperCase();

    return (
        <aside className="w-64 bg-white dark:bg-gray-800 shadow-xl flex flex-col h-screen sticky top-0 transition-colors duration-300">
            {/* Logo/Judul */}
            <div className="flex items-center justify-center h-20 border-b border-gray-200 dark:border-gray-700">
                <h1 className="text-2xl font-bold text-teal-600">
                    <Package className="inline-block w-8 h-8 mr-2" />
                    INV : PRO
                </h1>
            </div>

            {/* Navigasi Utama */}
            <nav className="flex-grow p-4 space-y-2">
                {navItems.map(item => {
                    const isActive = activePage === item.id;
                    return (
                        <a
                            key={item.id}
                            href="#"
                            onClick={(e) => { e.preventDefault(); setActivePage(item.id); }}
                            className={`flex items-center space-x-3 p-3 rounded-xl transition-all ${
                                isActive
                                    ? 'bg-teal-600 text-white font-semibold shadow-lg'
                                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                            }`}
                        >
                            <item.icon className="w-6 h-6" />
                            <span>{item.label}</span>
                        </a>
                    );
                })}
            </nav>

            {/* Footer Sidebar */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-3">
                {/* Kartu Profil */}
                <div className="flex items-center space-x-3 px-3 py-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-600">
                    {/* Avatar Inisial */}
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-teal-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
                        {initials}
                    </div>
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">
                            {profile.name || user?.email || 'Pengguna'}
                        </p>
                        <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full capitalize mt-0.5 ${
                            user?.role === 'admin'
                                ? 'bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300'
                                : 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300'
                        }`}>
                            {user?.role || 'staff'}
                        </span>
                    </div>
                </div>

                {/* Tombol Keluar */}
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-3 p-3 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-red-500 hover:text-white dark:hover:bg-red-500 transition-all group"
                >
                    <LogOut className="w-6 h-6 text-gray-600 dark:text-gray-300 group-hover:text-white" />
                    <span className="font-medium">Keluar</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;