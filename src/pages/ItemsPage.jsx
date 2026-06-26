import React, { useState, useMemo, useRef, useCallback } from 'react';
import { Package, FileText, Loader, ChevronDown, ServerCrash } from 'lucide-react';
import { useItems } from '@/hooks/useItems.js';
import SortableHeader from '@/components/molecules/SortableHeader';
import { useClickOutside } from '@/hooks/useClickOutside.js';
import { format } from 'date-fns';
import ExportMenu from '@/components/molecules/ExportMenu';

const ItemsPage = () => {
    const { items, loading, error } = useItems();
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'ascending' });
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);

    const exportMenuRef = useRef(null);
    // Close the export menu when clicking outside of it.
    useClickOutside(exportMenuRef, () => setIsExportMenuOpen(false));

    const getStatus = useCallback((stock) => {
        if (stock === 0) return { text: "Habis", className: "bg-red-100 text-red-800" };
        if (stock < 20) return { text: "Stok Rendah", className: "bg-yellow-100 text-yellow-800" };
        return { text: "Tersedia", className: "bg-green-100 text-green-800" };
    }, []);

    const categories = useMemo(() => {
        if (!items) return [];
        const uniqueCategories = new Set(items.map(item => item.category).filter(Boolean));
        return ['All', ...Array.from(uniqueCategories).sort()];
    }, [items]);

    const sortedAndFilteredItems = useMemo(() => {
        let filteredItems = [...items];
        if (selectedCategory !== 'All') {
            filteredItems = filteredItems.filter(item => item.category === selectedCategory);
        }
        if (searchTerm) {
            filteredItems = filteredItems.filter(item =>
                item.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        if (sortConfig.key) {
            filteredItems.sort((a, b) => {
                let valA = a[sortConfig.key];
                let valB = b[sortConfig.key];

                // Handle numeric sorting for stock and price
                if (sortConfig.key === 'stock' || sortConfig.key === 'price') {
                    valA = Number(valA);
                    valB = Number(valB);
                }

                // Handle date sorting for expiration
                if (sortConfig.key === 'exp') {
                    valA = a.exp ? a.exp.toMillis() : 0;
                    valB = b.exp ? b.exp.toMillis() : 0;
                }
                if (valA < valB) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                } else if (valA > valB) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return filteredItems;
    }, [items, searchTerm, sortConfig, selectedCategory]);

    const requestSort = (key) => {
        let direction = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const getExportData = useCallback(() => {
        const headers = ["Nama Barang", "Stok", "Harga Satuan", "Status", "Kedaluwarsa"];
        const data = sortedAndFilteredItems.map(item => [
            item.name,
            item.stock,
            item.price,
            getStatus(item.stock).text,
            item.exp?.toDate ? format(item.exp.toDate(), 'yyyy-MM-dd') : 'N/A'
        ]);

        return { headers, data };
    }, [sortedAndFilteredItems, getStatus]);

    const exportFileName = useMemo(() => {
        const today = new Date();
        const day = String(today.getDate()).padStart(2, '0');
        const month = String(today.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
        const year = today.getFullYear();
        return `daftar_barang_${day}-${month}-${year}`;
    }, []);

    if (error) {
        return (
            <div className="flex flex-col justify-center items-center h-64 bg-red-50 text-red-700 rounded-2xl">
                <ServerCrash className="w-12 h-12 mb-4" />
                <h3 className="text-xl font-semibold">Terjadi Kesalahan</h3>
                <p>{error}</p>
            </div>
        );
    }


    return (
        <section>
            <header className="mb-8 dark:text-gray-100">
                <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Daftar Barang Lengkap</h2>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Kelola dan telusuri semua daftar barang yang terdaftar dalam inventaris.</p>
            </header>
            <div className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700">
                <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
                    <div className="flex items-center gap-4">
                        <input 
                            type="text" 
                            placeholder="Cari barang..." 
                            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl shadow-sm focus:ring-teal-500 focus:border-teal-500 w-full max-w-xs bg-white dark:bg-gray-700 dark:text-gray-200"
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl shadow-sm focus:ring-teal-500 focus:border-teal-500 bg-white dark:bg-gray-700 dark:text-gray-200"
                        >
                            {categories.map(category => (
                                <option key={category} value={category}>{category === 'All' ? 'Semua Kategori' : category}</option>
                            ))}
                        </select>
                    </div>
                    <div className="relative" ref={exportMenuRef}>
                        <button 
                            onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
                            className="flex items-center space-x-2 bg-gray-600 text-white px-5 py-2 rounded-xl font-medium shadow-md hover:bg-gray-700 transition-all"
                        >
                            <FileText className="w-5 h-5" />
                            <span>Ekspor Data</span>
                            <ChevronDown className={`w-4 h-4 transition-transform ${isExportMenuOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isExportMenuOpen && (
                            <ExportMenu 
                                getExportData={getExportData} 
                                setIsOpen={setIsExportMenuOpen}
                                fileName={exportFileName}
                                sheetName="Barang"
                                title="Daftar Barang" />
                        )}
                    </div>
                </div>
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <Loader className="animate-spin text-teal-500" size={48} />
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-700/50">
                                <tr>
                                    <SortableHeader name="name" sortConfig={sortConfig} requestSort={requestSort}>Nama Barang</SortableHeader>
                                    <SortableHeader name="stock" sortConfig={sortConfig} requestSort={requestSort}>Stok</SortableHeader>
                                    <SortableHeader name="price" sortConfig={sortConfig} requestSort={requestSort}>Harga Satuan</SortableHeader>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                                    <SortableHeader name="exp" sortConfig={sortConfig} requestSort={requestSort}>Kedaluwarsa</SortableHeader>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {sortedAndFilteredItems.map(item => {
                                    const status = getStatus(item.stock);
                                    return (
                                        <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">{item.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{item.stock}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{item.price}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${status.className}`}>
                                                {status.text}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                                            {item.exp?.toDate ? format(item.exp.toDate(), 'd MMM yyyy') : '-'}
                                        </td>
                                    </tr>
                                )}
                            )}
                            </tbody>
                        </table>
                        {sortedAndFilteredItems.length === 0 && !loading && (
                            <div className="text-center py-10 text-gray-500 dark:text-gray-400">
                                <Package className="w-10 h-10 mx-auto mb-3" />
                                <p>Tidak ada barang yang ditemukan.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
};

export default ItemsPage;