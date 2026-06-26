import React from 'react';
import { LayoutDashboard, Package, BarChart3, LogOut, UserCircle } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const Sidebar = () => {
    const linkClasses = "flex items-center px-4 py-3 text-gray-600 dark:text-gray-300 rounded-xl transition-all duration-200";
    const activeLinkClasses = "bg-teal-100 dark:bg-teal-900/50 text-teal-700 dark:text-teal-200 font-semibold";

    return (
        <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
            <div className="p-6">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Inventaris</h1>
            </div>
            <nav className="flex-grow px-4 space-y-2">
                <NavLink
                    to="/"
                    className={({ isActive }) => `${linkClasses} ${isActive ? activeLinkClasses : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                >
                    <LayoutDashboard className="w-5 h-5 mr-3" />
                    Dashboard
                </NavLink>
                <NavLink
                    to="/items"
                    className={({ isActive }) => `${linkClasses} ${isActive ? activeLinkClasses : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                >
                    <Package className="w-5 h-5 mr-3" />
                    Barang
                </NavLink>
                <NavLink
                    to="/reports"
                    className={({ isActive }) => `${linkClasses} ${isActive ? activeLinkClasses : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                >
                    <BarChart3 className="w-5 h-5 mr-3" />
                    Laporan
                </NavLink>
            </nav>
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center mb-4">
                    <UserCircle className="w-10 h-10 text-gray-400 mr-3" />
                    <div>
                        <p className="font-semibold text-gray-800 dark:text-gray-100">Nama Pengguna</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">user@example.com</p>
                    </div>
                </div>
                <button className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-red-600 bg-red-100 dark:bg-red-900/50 dark:text-red-300 rounded-lg hover:bg-red-200 dark:hover:bg-red-900 transition-all">
                    <LogOut className="w-4 h-4 mr-2" />
                    Keluar
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;