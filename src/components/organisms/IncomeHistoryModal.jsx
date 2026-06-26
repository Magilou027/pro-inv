import React from 'react';
import { X, History } from 'lucide-react';

const IncomeHistoryModal = ({ isOpen, closeModal }) => {
    if (!isOpen) return null;

    const handleOverlayClick = (e) => {
        if (e.target === e.currentTarget) {
            closeModal();
        }
    };

    return (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-25 flex items-center justify-center z-50 p-4" onClick={handleOverlayClick}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-4xl p-8 shadow-2xl border dark:border-gray-700" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center pb-4 border-b dark:border-gray-700 mb-6">
                    <div className="flex items-center space-x-3">
                        <History className="w-7 h-7 text-purple-600" />
                        <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Riwayat Pendapatan</h3>
                    </div>
                    <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors rounded-full p-1">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                <p className="text-gray-600 dark:text-gray-300">Tabel riwayat pendapatan akan ditampilkan di sini.</p>
            </div>
        </div>
    );
};

export default IncomeHistoryModal;