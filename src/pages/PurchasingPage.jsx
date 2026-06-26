import React from 'react';
import { ShoppingCart, PackagePlus, History } from 'lucide-react';
import PurchaseOrderList from '@/components/organisms/PurchaseOrderList';

const PurchasingPage = ({ openPurchaseOrderModal, openPurchaseOrderDetailModal, openReceiveItemsModal, openIncomeHistoryModal, openExpenseHistoryModal }) => {
    return (
        <section>
            <header className="mb-8">
                <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Pembelian & Pengeluaran</h2>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Kelola pesanan pembelian, penerimaan barang, dan lihat riwayat pendapatan.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Create Purchase Order */}
                <div onClick={openPurchaseOrderModal} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 hover:shadow-xl transition-shadow cursor-pointer">
                    <div className="flex items-center space-x-4">
                        <div className="p-3 rounded-xl bg-blue-100 text-blue-600">
                            <ShoppingCart className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Buat Pesanan Pembelian</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Buat pesanan baru untuk pemasok.</p>
                        </div>
                    </div>
                </div>

                {/* Receive Items */}
                <div onClick={openReceiveItemsModal} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 hover:shadow-xl transition-shadow cursor-pointer">
                    <div className="flex items-center space-x-4">
                        <div className="p-3 rounded-xl bg-green-100 text-green-600">
                            <PackagePlus className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Terima Barang</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Catat barang yang diterima dari pemasok.</p>
                        </div>
                    </div>
                </div>

                {/* View Income History */}
                <div onClick={openIncomeHistoryModal} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 hover:shadow-xl transition-shadow cursor-pointer">
                    <div className="flex items-center space-x-4">
                        <div className="p-3 rounded-xl bg-purple-100 text-purple-600">
                            <History className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Riwayat Pendapatan</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Tinjau riwayat transaksi pendapatan.</p>
                        </div>
                    </div>
                </div>
                {/* View Income History */}
                <div onClick={openExpenseHistoryModal} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 hover:shadow-xl transition-shadow cursor-pointer">
                    <div className="flex items-center space-x-4">
                        <div className="p-3 rounded-xl bg-red-100 text-red-600">
                            <History className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Riwayat Pengeluaran</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Tinjau riwayat transaksi Pengeluaran.</p>
                        </div>
                    </div>
                </div>
            </div>

            <PurchaseOrderList onOrderClick={openPurchaseOrderDetailModal} />
        </section>
    );
};

export default PurchasingPage;