import React, { useMemo, useState } from 'react';
import { doc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/utils/firebase';
import { Box, Package, AlertTriangle, DollarSign, PlusCircle, Loader, ServerCrash, PackageSearch } from 'lucide-react';
import StatCard from "@/components/molecules/StatCard";
import ItemRow from '@/components/molecules/ItemRow';
import ConfirmationDialog from '@/components/molecules/ConfirmationDialog';
import SortableHeader from '@/components/molecules/SortableHeader';
import { useItems } from '@/hooks/useItems.js';
import { parsePrice, formatToRupiah } from '@/utils/formatters';

const DashboardPage = ({ openModal }) => {
    const { items, loading, error } = useItems();
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [sortConfig, setSortConfig] = useState({ key: 'updatedAt', direction: 'descending' });

    const handleUpdateItem = async (itemId, itemData) => {
        const itemDoc = doc(db, "items", itemId);
        const { _id, ...dataToSave } = itemData;
        const updatedData = {
            ...dataToSave,
            price: formatToRupiah(dataToSave.price), // Format back to string for DB
            updatedAt: serverTimestamp()
        };
        await updateDoc(itemDoc, updatedData);
    };

    const requestDeleteItem = (itemId) => {
        setItemToDelete(itemId);
        setIsConfirmOpen(true);
    };

    const confirmDeleteItem = async () => {
        if (!itemToDelete) return;
        setIsDeleting(true);
        const itemDoc = doc(db, "items", itemToDelete);
        await deleteDoc(itemDoc);
        setIsDeleting(false);
        setIsConfirmOpen(false);
        setItemToDelete(null);
    };

    const requestSort = (key) => {
        let direction = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const sortedItems = useMemo(() => {
        let sortableItems = [...items];
        sortableItems.sort((a, b) => {
            const valA = a[sortConfig.key];
            const valB = b[sortConfig.key];

            if (sortConfig.key === 'exp' || sortConfig.key === 'prodDate') {
                const dateA = valA ? valA.toMillis() : 0;
                const dateB = valB ? valB.toMillis() : 0;
                if (dateA < dateB) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (dateA > dateB) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            }

            if (valA < valB) return sortConfig.direction === 'ascending' ? -1 : 1;
            if (valA > valB) return sortConfig.direction === 'ascending' ? 1 : -1;
            return 0;
        });
        return sortableItems;
    }, [items, sortConfig]);

    const stats = useMemo(() => {
        const totalStock = items.reduce((sum, item) => sum + (Number(item.stock) || 0), 0);
        const lowStockItems = items.filter(item => item.stock > 0 && item.stock < 20).length;
        const totalAssetValue = items.reduce((sum, item) => sum + (item.stock * parsePrice(item.price)), 0);
        const totalCapital = 250000000;
        const profitLoss = totalAssetValue - totalCapital;

        return {
            totalItems: items.length,
            totalStock,
            lowStockItems,
            totalAssetValue: formatToRupiah(totalAssetValue),
            totalCapital: formatToRupiah(totalCapital),
            profitLoss: formatToRupiah(profitLoss),
        };
    }, [items]); // Removed 'expenses' from dependency array

    if (error) {
        return (
            <div className="flex flex-col justify-center items-center h-64 bg-red-50 text-red-700 rounded-2xl">
                <ServerCrash className="w-12 h-12 mb-4" />
                <h3 className="text-xl font-semibold">Terjadi Kesalahan</h3>
                <p>{error?.message || String(error)}</p>
            </div>
        );
    }

    return (
        <section className="space-y-10">
            <ConfirmationDialog
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={confirmDeleteItem}
                title="Konfirmasi Hapus Barang"
                message="Apakah Anda yakin ingin menghapus barang ini secara permanen? Tindakan ini tidak dapat dibatalkan."
                confirmText="Ya, Hapus"
                isLoading={isDeleting}
            />

            <header>
                <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Data Statistik (Dashboard)</h2>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Ringkasan cepat status inventaris Anda saat ini.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard
                    title="Total Jenis Barang"
                    value={loading ? '...' : stats.totalItems}
                    detail="Jenis barang unik"
                    icon={Box}
                    iconColor="text-teal-500"
                    className="dark:bg-gray-800 dark:border-gray-700"
                />
                <StatCard
                    title="Total Unit Stok"
                    value={loading ? '...' : stats.totalStock.toLocaleString()}
                    detail="Unit tersedia"
                    icon={Package}
                    iconColor="text-indigo-500"
                    className="dark:bg-gray-800 dark:border-gray-700"
                />
                <StatCard
                    title="Barang Stok Minim"
                    value={loading ? '...' : stats.lowStockItems}
                    detail="Segera lakukan pemesanan!"
                    icon={AlertTriangle}
                    iconColor="text-red-500"
                    detailColor="text-red-500"
                    className="dark:bg-gray-800 dark:border-gray-700"
                />
                <StatCard
                    title="Nilai Total Aset"
                    value={loading ? '...' : stats.totalAssetValue}
                    detail="Berdasarkan harga beli"
                    icon={DollarSign}
                    iconColor="text-green-600"
                    detailColor="text-green-500"
                    className="dark:bg-gray-800 dark:border-gray-700"
                />
                <StatCard
                    title="Total Modal"
                    value={loading ? '...' : formatToRupiah(250000000)}
                    detail="Modal yang diinvestasikan"
                    icon={DollarSign}
                    iconColor="text-blue-500"
                    className="dark:bg-gray-800 dark:border-gray-700"
                />
                <StatCard
                    title="Laba / Rugi"
                    value={loading ? '...' : stats.profitLoss}
                    detail="Aset - Modal"
                    icon={DollarSign}
                    iconColor={stats.profitLoss.startsWith('-') ? "text-red-500" : "text-green-500"}
                    className="dark:bg-gray-800 dark:border-gray-700"
                />
            </div>

            <section className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700">
                <div className="flex justify-between items-center mb-6 border-b pb-4 dark:border-gray-700">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">Aktivitas Terkini</h3>
                    <button onClick={openModal} className="flex items-center space-x-2 bg-teal-600 text-white px-5 py-2 rounded-xl font-medium shadow-md hover:bg-teal-700 transition-all">
                        <PlusCircle className="w-5 h-5" />
                        <span>Tambah Barang</span>
                    </button>
                </div>

                {loading ? (
                    <div className="flex justify-center items-center h-40">
                        <Loader className="animate-spin text-teal-500" size={40} />
                    </div>
                ) : items.length === 0 ? (
                    <div className="h-40 flex flex-col items-center justify-center text-center text-gray-500 dark:text-gray-400">
                        <PackageSearch className="w-10 h-10 mb-3" />
                        <p>Belum ada barang di inventaris.</p>
                        <p className="text-sm">Klik "Tambah Barang" untuk memulai.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-700/50">
                                <tr>
                                    <SortableHeader name="name" sortConfig={sortConfig} requestSort={requestSort}>Nama Barang</SortableHeader>
                                    <SortableHeader name="stock" sortConfig={sortConfig} requestSort={requestSort}>Stok</SortableHeader>
                                    <SortableHeader name="price" sortConfig={sortConfig} requestSort={requestSort}>Harga Satuan</SortableHeader>
                                    <SortableHeader name="exp" sortConfig={sortConfig} requestSort={requestSort}>Kedaluwarsa</SortableHeader>
                                    <SortableHeader name="prodDate" sortConfig={sortConfig} requestSort={requestSort}>Tgl. Produksi</SortableHeader>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                                    <SortableHeader name="updatedAt" sortConfig={sortConfig} requestSort={requestSort}>Terakhir Diubah</SortableHeader>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {sortedItems.map(item => (
                                    <ItemRow 
                                        key={item.id} 
                                        item={item}
                                        onUpdate={handleUpdateItem}
                                        onDelete={requestDeleteItem}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </section>
    );
};

export default DashboardPage;