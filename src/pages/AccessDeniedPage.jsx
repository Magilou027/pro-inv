import React from 'react';
import { ShieldOff } from 'lucide-react';

const AccessDeniedPage = ({ setActivePage }) => {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center">
            <ShieldOff className="w-24 h-24 text-red-500 mb-6" />
            <h2 className="text-4xl font-bold text-gray-800 dark:text-gray-100 mb-2">Akses Ditolak</h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">Anda tidak memiliki izin untuk mengakses halaman ini.</p>
            <button
                onClick={() => setActivePage('dashboardSection')}
                className="bg-teal-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:bg-teal-700 transition-all"
            >
                Kembali ke Dashboard
            </button>
        </div>
    );
};

export default AccessDeniedPage;