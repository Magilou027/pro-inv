import React, { useMemo } from 'react';
import { usePurchaseOrders } from '@/hooks/usePurchaseOrders';
import { useSuppliers } from '@/hooks/useSuppliers';
import { Loader, ServerCrash, Inbox, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';

const StatusChip = ({ status }) => {
    let chipClass, statusText;
    switch (status) {
        case 'pending':
            chipClass = "text-yellow-800 bg-yellow-100";
            statusText = "Tertunda";
            break;
        case 'completed':
            chipClass = "text-green-800 bg-green-100";
            statusText = "Selesai";
            break;
        case 'cancelled':
            chipClass = "text-red-800 bg-red-100";
            statusText = "Dibatalkan";
            break;
        default:
            chipClass = "text-gray-800 bg-gray-100";
            statusText = status;
    }
    return <span className={`px-2 py-1 text-xs font-medium rounded-full ${chipClass}`}>{statusText}</span>;
};

const PurchaseOrderList = ({ onOrderClick }) => {
    const { purchaseOrders, loading, error } = usePurchaseOrders();
    const { suppliers } = useSuppliers();

    const suppliersMap = useMemo(() => {
        return suppliers.reduce((acc, supplier) => {
            acc[supplier.id] = supplier.name;
            return acc;
        }, {});
    }, [suppliers]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-40">
                <Loader className="animate-spin text-teal-500" size={32} />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col justify-center items-center h-40 bg-red-50 text-red-700 rounded-2xl">
                <ServerCrash className="w-10 h-10 mb-2" />
                <h3 className="text-lg font-semibold">Gagal Memuat Pesanan</h3>
                <p>{error?.message || 'Terjadi kesalahan yang tidak diketahui.'}</p>
            </div>
        );
    }

    if (purchaseOrders.length === 0) {
        return (
            <div className="text-center py-10 text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
                <Inbox className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Belum Ada Pesanan Pembelian</h3>
                <p className="text-sm">Buat pesanan pertama Anda untuk melihatnya di sini.</p>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 p-6 border-b dark:border-gray-700">Pesanan Pembelian Terbaru</h3>
            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                {purchaseOrders.map(order => (
                    <li key={order.id} onClick={() => onOrderClick(order)} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors flex justify-between items-center cursor-pointer">
                        <div>
                            <p className="text-sm font-semibold text-teal-600 dark:text-teal-400">
                                {suppliersMap[order.supplierId] || 'Pemasok tidak diketahui'}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                                {order.createdAt && format(typeof order.createdAt.toDate === 'function' ? order.createdAt.toDate() : new Date(order.createdAt), 'd MMMM yyyy, HH:mm')}
                            </p>
                            <p className="text-lg font-bold text-gray-800 dark:text-gray-100 mt-1">
                                {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(order.totalCost)}
                            </p>
                        </div>
                        <div className="flex items-center space-x-4">
                            <StatusChip status={order.status} />
                            <ChevronRight className="w-5 h-5 text-gray-400" />
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default PurchaseOrderList;