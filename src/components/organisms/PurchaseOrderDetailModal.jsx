import React, { useMemo, useState } from 'react';
import { X, FileText, Calendar, User, DollarSign, Package, Hash, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { useSuppliers } from '@/hooks/useSuppliers.js';
import { useItems } from '@/hooks/useItems.js';
import { updatePurchaseOrderStatus } from '@/hooks/usePurchaseOrders.js';
import ConfirmationDialog from '@/components/molecules/ConfirmationDialog.jsx';

const PurchaseOrderDetailModal = ({ isOpen, closeModal, order }) => {
    const { suppliers } = useSuppliers();
    const { items: allItems } = useItems();
    const [isUpdating, setIsUpdating] = useState(false);
    const [isConfirmCancelOpen, setIsConfirmCancelOpen] = useState(false);

    const supplierName = useMemo(() => 
        suppliers.find(s => s.id === order?.supplierId)?.name || 'Pemasok tidak diketahui',
    [suppliers, order]);

    const itemsMap = useMemo(() => 
        allItems.reduce((acc, item) => {
            acc[item.id] = item.name;
            return acc;
        }, {}),
    [allItems]);

    if (!isOpen || !order) return null;

    const handleOverlayClick = (e) => {
        if (e.target === e.currentTarget) {
            closeModal();
        }
    };

    const handleUpdateStatus = async (status) => {
        setIsUpdating(true);
        try {
            if (isConfirmCancelOpen) setIsConfirmCancelOpen(false);
            await updatePurchaseOrderStatus(order.id, status);
            closeModal();
        } catch (error) {
            // You could show a toast notification here
            alert(error.message);
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-opacity-75 flex items-center justify-center z-50 p-4 transition-opacity duration-300" onClick={handleOverlayClick}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-3xl p-8 shadow-2xl border dark:border-gray-700 transform transition-all duration-300 scale-95 opacity-100 animate-scale-in" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center pb-4 border-b dark:border-gray-700 mb-6">
                    <div className="flex items-center space-x-3">
                        <FileText className="w-7 h-7 text-teal-600" />
                        <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Detail Pesanan Pembelian</h3>
                    </div>
                    <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors rounded-full p-1">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="space-y-6">
                    {/* Order Info */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                        <div className="flex items-center space-x-2"><User className="w-5 h-5 text-gray-500" /><p><span className="font-semibold text-gray-600 dark:text-gray-400">Pemasok:</span> {supplierName}</p></div>
                        <div className="flex items-center space-x-2"><Calendar className="w-5 h-5 text-gray-500" /><p><span className="font-semibold text-gray-600 dark:text-gray-400">Tgl Pesan:</span> {format(new Date(order.orderDate), 'd MMM yyyy')}</p></div>
                        <div className="flex items-center space-x-2"><DollarSign className="w-5 h-5 text-gray-500" /><p><span className="font-semibold text-gray-600 dark:text-gray-400">Total:</span> {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(order.totalCost)}</p></div>
                    </div>

                    {/* Items List */}
                    <div>
                        <h4 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-3">Barang yang Dipesan</h4>
                        <div className="border dark:border-gray-700 rounded-lg max-h-60 overflow-y-auto">
                            <ul className="divide-y dark:divide-gray-700">
                                {order.items.map((item, index) => (
                                    <li key={index} className="p-4 flex justify-between items-center">
                                        <div className="flex items-center space-x-3">
                                            <Package className="w-5 h-5 text-teal-500" />
                                            <div>
                                                <p className="font-semibold text-gray-800 dark:text-gray-100">{itemsMap[item.itemId] || 'Barang tidak diketahui'}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Harga: {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(item.price)}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-2 text-sm">
                                            <Hash className="w-4 h-4 text-gray-400" />
                                            <span>{item.quantity}</span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {order.status === 'pending' && (
                        <div className="pt-6 border-t dark:border-gray-700 flex justify-end items-center space-x-4">
                            <button 
                                onClick={() => setIsConfirmCancelOpen(true)} 
                                disabled={isUpdating}
                                className="flex items-center justify-center px-4 py-2.5 bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-300 font-semibold rounded-xl hover:bg-red-200 dark:hover:bg-red-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <XCircle className="w-5 h-5 mr-2" />
                                Batalkan Pesanan
                            </button>
                            <button 
                                onClick={() => handleUpdateStatus('completed')}
                                disabled={isUpdating}
                                className="flex items-center justify-center px-4 py-2.5 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <CheckCircle className="w-5 h-5 mr-2" />
                                {isUpdating ? 'Menyelesaikan...' : 'Tandai Selesai'}
                            </button>
                        </div>
                    )}
                </div>
                <ConfirmationDialog
                    isOpen={isConfirmCancelOpen}
                    onClose={() => setIsConfirmCancelOpen(false)}
                    onConfirm={() => handleUpdateStatus('cancelled')}
                    title="Batalkan Pesanan Pembelian"
                    message="Apakah Anda yakin ingin membatalkan pesanan ini? Tindakan ini tidak dapat diurungkan."
                    confirmText="Ya, Batalkan"
                    isLoading={isUpdating}
                />
            </div>
        </div>
    );
};

export default PurchaseOrderDetailModal;