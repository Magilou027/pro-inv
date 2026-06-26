import React, { useMemo } from 'react';
import { X, History, Loader, ServerCrash, Inbox } from 'lucide-react';
import { usePurchaseOrders } from '@/hooks/usePurchaseOrders';
import { useSuppliers } from '@/hooks/useSuppliers';
import { format } from 'date-fns';

const getStatusChip = (status) => {
    switch (status) {
        case 'completed':
            return <span className="px-2 py-1 text-xs font-medium text-green-800 bg-green-100 rounded-full">Selesai</span>;
        case 'cancelled':
            return <span className="px-2 py-1 text-xs font-medium text-red-800 bg-red-100 rounded-full">Dibatalkan</span>;
        default:
            return <span className="px-2 py-1 text-xs font-medium text-gray-800 bg-gray-100 rounded-full">{status}</span>;
    }
};

const ExpenseHistoryModal = ({ isOpen, closeModal }) => {
    const { purchaseOrders, loading, error } = usePurchaseOrders();
    const { suppliers } = useSuppliers();

    const suppliersMap = useMemo(() => 
        suppliers.reduce((acc, supplier) => {
            acc[supplier.id] = supplier.name;
            return acc;
        }, {}), 
    [suppliers]);

    const expenseHistory = useMemo(() => 
        purchaseOrders.filter(order => order.status === 'completed' || order.status === 'cancelled'), 
    [purchaseOrders]);

    if (!isOpen) return null;

    const handleOverlayClick = (e) => {
        if (e.target === e.currentTarget) closeModal();
    };

    const renderContent = () => {
        if (loading) return <div className="flex justify-center items-center h-64"><Loader className="animate-spin text-teal-500" size={32} /></div>;
        if (error) return <div className="flex flex-col justify-center items-center h-64 bg-red-50 text-red-700 rounded-lg"><ServerCrash className="w-10 h-10 mb-2" /><h3 className="font-semibold">Gagal memuat riwayat</h3><p>{error}</p></div>;
        if (expenseHistory.length === 0) return <div className="flex flex-col justify-center items-center h-64 text-gray-500"><Inbox className="w-12 h-12 mb-3" /><h3 className="font-semibold text-lg">Belum Ada Riwayat Pengeluaran</h3><p>Selesaikan pesanan pembelian untuk melihatnya di sini.</p></div>;

        return (
            <div className="overflow-y-auto max-h-[60vh]">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700/50 sticky top-0">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Pemasok</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Tanggal Pesanan</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Total</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {expenseHistory.map(order => (
                            <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">{suppliersMap[order.supplierId] || 'Tidak diketahui'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">{format(new Date(order.orderDate), 'd MMMM yyyy')}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(order.totalCost)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">{getStatusChip(order.status)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    return (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-25 flex items-center justify-center z-50 p-4" onClick={handleOverlayClick}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-4xl p-8 shadow-2xl border dark:border-gray-700" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center pb-4 border-b dark:border-gray-700 mb-6">
                    <div className="flex items-center space-x-3">
                        <History className="w-7 h-7 text-red-600" />
                        <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Riwayat Pengeluaran</h3>
                    </div>
                    <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors rounded-full p-1">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                {renderContent()}
            </div>
        </div>
    );
};

export default ExpenseHistoryModal;