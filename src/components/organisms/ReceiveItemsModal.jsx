import React, { useState, useMemo } from 'react';
import { X, PackagePlus, Inbox, CheckCircle } from 'lucide-react';
import { usePurchaseOrders, receivePurchaseOrderItems } from '@/hooks/usePurchaseOrders.js';
import { useItems } from '@/hooks/useItems.js';

const ReceiveItemsModal = ({ isOpen, closeModal }) => {
    const { purchaseOrders, loading: ordersLoading } = usePurchaseOrders();
    const { items: allItems, loading: itemsLoading } = useItems();
    const [selectedOrderId, setSelectedOrderId] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const pendingOrders = useMemo(() => 
        purchaseOrders.filter(order => order.status === 'pending'), 
    [purchaseOrders]);

    const selectedOrder = useMemo(() => 
        pendingOrders.find(order => order.id === selectedOrderId), 
    [pendingOrders, selectedOrderId]);

    const itemsMap = useMemo(() => 
        allItems.reduce((acc, item) => {
            acc[item.id] = item.name;
            return acc;
        }, {}),
    [allItems]);

    const handleSubmit = async () => {
        if (!selectedOrder) return;

        setIsSubmitting(true);
        try {
            await receivePurchaseOrderItems(selectedOrder);
            closeModal();
            setSelectedOrderId('');
        } catch (error) {
            alert(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    const handleOverlayClick = (e) => {
        if (e.target === e.currentTarget) {
            closeModal();
        }
    };

    return (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4" onClick={handleOverlayClick}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl p-8 shadow-2xl border dark:border-gray-700 transform transition-all duration-300 scale-95 opacity-100 animate-scale-in" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center pb-4 border-b dark:border-gray-700 mb-6">
                    <div className="flex items-center space-x-3">
                        <PackagePlus className="w-7 h-7 text-green-600" />
                        <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Terima Barang dari Pesanan</h3>
                    </div>
                    <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors rounded-full p-1">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="space-y-6">
                    <div>
                        <label htmlFor="purchaseOrder" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pilih Pesanan Pembelian</label>
                        <select id="purchaseOrder" value={selectedOrderId} onChange={(e) => setSelectedOrderId(e.target.value)} disabled={ordersLoading} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl shadow-sm focus:ring-teal-500 focus:border-teal-500 bg-white dark:bg-gray-700 dark:text-gray-200">
                            <option value="" disabled>
                                {ordersLoading ? 'Memuat pesanan...' : 'Pilih pesanan yang tertunda'}
                            </option>
                            {pendingOrders.map(order => <option key={order.id} value={order.id}>Pesanan #{order.id.substring(0, 5)}... ({order.items.length} barang)</option>)}
                        </select>
                    </div>

                    {selectedOrder && (
                        <div className="border dark:border-gray-700 rounded-lg p-4 space-y-3 max-h-60 overflow-y-auto">
                            <h4 className="font-semibold text-gray-700 dark:text-gray-200">Barang yang akan diterima:</h4>
                            {itemsLoading ? <p>Memuat detail barang...</p> : (
                                <ul className="divide-y dark:divide-gray-700">
                                    {selectedOrder.items.map((item, index) => (
                                        <li key={index} className="py-2 flex justify-between">
                                            <span className="text-gray-800 dark:text-gray-100">{itemsMap[item.itemId] || 'Barang tidak diketahui'}</span>
                                            <span className="font-medium text-gray-600 dark:text-gray-300">Jumlah: {item.quantity}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}

                    {!selectedOrderId && (
                        <div className="text-center py-10 text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                            <Inbox className="w-10 h-10 mx-auto mb-2" />
                            <p>Pilih pesanan untuk melihat detail barang.</p>
                        </div>
                    )}

                    <div className="pt-6 border-t dark:border-gray-700 flex justify-end">
                        <button onClick={handleSubmit} disabled={!selectedOrderId || isSubmitting || itemsLoading} className="flex items-center justify-center px-6 py-2.5 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">
                            <CheckCircle className="w-5 h-5 mr-2" />
                            {isSubmitting ? 'Memproses...' : 'Konfirmasi Penerimaan'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReceiveItemsModal;