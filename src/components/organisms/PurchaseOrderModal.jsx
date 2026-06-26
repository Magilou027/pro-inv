import React, { useState, useMemo } from 'react';
import { X, ShoppingCart, PlusCircle, Trash2, DollarSign } from 'lucide-react';
import { useSuppliers } from '@/hooks/useSuppliers.js';
import { useItems } from '@/hooks/useItems.js';
import { addPurchaseOrder } from '@/hooks/usePurchaseOrders.js';

const PurchaseOrderModal = ({ isOpen, closeModal }) => {
    const { suppliers } = useSuppliers();
    const { items: allItems } = useItems();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const getInitialFormState = () => ({
        supplierId: '',
        orderDate: new Date().toISOString().slice(0, 10),
        expectedDate: '',
        notes: '',
        items: [{ itemId: '', quantity: 1, price: 0 }],
    });

    const [formState, setFormState] = useState(getInitialFormState());

    const { supplierId, orderDate, expectedDate, notes, items } = formState;

    const totalCost = useMemo(() => {
        return items.reduce((total, item) => total + (item.quantity * item.price), 0);
    }, [items]);

    const handleItemChange = (index, field, value) => {
        const newItems = [...items];
        const numericValue = Number(value);

        if (field === 'itemId') {
            const selectedItem = allItems.find(i => i.id === value);
            newItems[index].itemId = value;
            newItems[index].price = selectedItem ? selectedItem.price : 0;
        } else {
            newItems[index][field] = field === 'quantity' 
                ? (numericValue > 0 ? numericValue : 1) 
                : (numericValue >= 0 ? numericValue : 0);
        }
        setFormState(prev => ({ ...prev, items: newItems }));
    };

    const handleFormChange = (field, value) => {
        setFormState(prev => ({ ...prev, [field]: value }));
    };

    const addItem = () => {
        setFormState(prev => ({ ...prev, items: [...prev.items, { itemId: '', quantity: 1, price: 0 }] }));
    };

    const removeItem = (index) => {
        const newItems = items.filter((_, i) => i !== index);
        setFormState(prev => ({ ...prev, items: newItems }));
    };

    const resetForm = () => {
        setFormState(getInitialFormState());
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await addPurchaseOrder({ 
                supplierId, 
                orderDate, 
                expectedDate, 
                notes, 
                items, 
                totalCost 
            });
            resetForm();
            closeModal();
        } catch (error) {
            // You can implement a more user-friendly error display here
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
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4 transition-opacity duration-300" onClick={handleOverlayClick}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-3xl p-8 shadow-2xl border dark:border-gray-700 transform transition-all duration-300 scale-95 opacity-100 animate-scale-in" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center pb-4 border-b dark:border-gray-700 mb-6">
                    <div className="flex items-center space-x-3">
                        <ShoppingCart className="w-7 h-7 text-teal-600" />
                        <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Buat Pesanan Pembelian Baru</h3>
                    </div>
                    <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors rounded-full p-1">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Supplier and Dates */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-1">
                            <label htmlFor="supplier" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pemasok</label>
                            <select id="supplier" value={supplierId} onChange={(e) => handleFormChange('supplierId', e.target.value)} required className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl shadow-sm focus:ring-teal-500 focus:border-teal-500 bg-white dark:bg-gray-700 dark:text-gray-200">
                                <option value="" disabled>Pilih pemasok</option>
                                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="orderDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tanggal Pesanan</label>
                            <input type="date" id="orderDate" value={orderDate} onChange={(e) => handleFormChange('orderDate', e.target.value)} required className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl shadow-sm focus:ring-teal-500 focus:border-teal-500 bg-white dark:bg-gray-700 dark:text-gray-200" />
                        </div>
                        <div>
                            <label htmlFor="expectedDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tanggal Diterima</label>
                            <input type="date" id="expectedDate" value={expectedDate} onChange={(e) => handleFormChange('expectedDate', e.target.value)} className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl shadow-sm focus:ring-teal-500 focus:border-teal-500 bg-white dark:bg-gray-700 dark:text-gray-200" />
                        </div>
                    </div>

                    {/* Items */}
                    <div className="space-y-4">
                        <h4 className="text-lg font-medium text-gray-800 dark:text-gray-200">Barang</h4>
                        {items.map((item, index) => (
                            <div key={index} className="grid grid-cols-12 gap-4 items-center p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                                <div className="col-span-5">
                                    <label className="text-xs text-gray-500">Barang</label>
                                    <select value={item.itemId} onChange={(e) => handleItemChange(index, 'itemId', e.target.value)} required className="w-full mt-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 bg-white dark:bg-gray-700 dark:text-gray-200">
                                        <option value="" disabled>Pilih barang</option>
                                        {allItems.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                                    </select>
                                </div>
                                <div className="col-span-3">
                                    <label className="text-xs text-gray-500">Jumlah</label>
                                    <input type="number" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', e.target.value)} min="1" required className="w-full mt-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 bg-white dark:bg-gray-700 dark:text-gray-200" />
                                </div>
                                <div className="col-span-3">
                                    <label className="text-xs text-gray-500">Harga</label>
                                    <input type="number" value={item.price} onChange={(e) => handleItemChange(index, 'price', e.target.value)} min="0" step="0.01" required className="w-full mt-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 bg-white dark:bg-gray-700 dark:text-gray-200" />
                                </div>
                                <div className="col-span-1 flex items-end justify-center h-full">
                                    {items.length > 1 && (
                                        <button type="button" onClick={() => removeItem(index)} className="text-red-500 hover:text-red-700 dark:hover:text-red-400 transition-colors">
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                        <button type="button" onClick={addItem} className="flex items-center space-x-2 text-sm font-medium text-teal-600 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300 transition-colors">
                            <PlusCircle className="w-5 h-5" />
                            <span>Tambah Barang</span>
                        </button>
                    </div>

                    {/* Notes */}
                    <div>
                        <label htmlFor="notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Catatan</label>
                        <textarea id="notes" value={notes} onChange={(e) => handleFormChange('notes', e.target.value)} rows="3" className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl shadow-sm focus:ring-teal-500 focus:border-teal-500 bg-white dark:bg-gray-700 dark:text-gray-200"></textarea>
                    </div>

                    {/* Total and Actions */}
                    <div className="pt-6 border-t dark:border-gray-700 flex justify-between items-center">
                        <div className="flex items-center space-x-2">
                            <DollarSign className="w-6 h-6 text-gray-500 dark:text-gray-400" />
                            <span className="text-lg font-bold text-gray-800 dark:text-gray-100">Total:</span>
                            <span className="text-lg font-bold text-teal-600 dark:text-teal-400">
                                {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(totalCost)}
                            </span>
                        </div>
                        <div className="flex space-x-4">
                            <button type="button" onClick={closeModal} className="px-6 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-semibold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all">
                                Batal
                            </button>
                            <button type="submit" disabled={isSubmitting} className="px-6 py-2.5 bg-teal-600 text-white font-semibold rounded-xl hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-all shadow-lg disabled:bg-teal-400 disabled:cursor-not-allowed">
                                {isSubmitting ? 'Menyimpan...' : 'Simpan Pesanan'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PurchaseOrderModal;