import React, { useMemo, useState, useRef, useCallback } from 'react';
import { PieChart, BarChart as BarChartIcon, Star, Loader, AlertCircle, ServerCrash, Package, Box, PackageX, ArrowUpDown, LayoutGrid, FileText, ChevronDown, TrendingUp, Archive, PackageSearch, Icon, PieChartIcon } from 'lucide-react';
import ReportCard from '@/components/molecules/ReportCard';
import { useAllItems } from '@/hooks/useAllItems.js';
import { parsePrice } from '@/utils/formatters';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { useClickOutside } from '@/hooks/useClickOutside.js';
import SortableHeader from '@/components/molecules/SortableHeader';
import ExportMenu from '@/components/molecules/ExportMenu';

ChartJS.register(
  CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement
);


const COLORS = ['#10b981', '#f59e0b', '#ef4444']; // Green, Amber, Red

// eslint-disable-next-line no-unused-vars
const StatHighlightCard = ({ title, value, colorClass, icon: Icon }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 flex items-start space-x-4">
        <div className={`p-3 rounded-xl ${colorClass.bg}`}>
            <Icon className={`w-6 h-6 ${colorClass.text}`} />
        </div>
        <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                {value}
            </p>
        </div>
    </div>
);

const ReportsPage = () => {
    const { items, loading, error } = useAllItems();
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'ascending' });
    const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
    const [filterLast30Days, setFilterLast30Days] = useState(false);
    const [filterExpiringSoon, setFilterExpiringSoon] = useState(false);

    const exportMenuRef = useRef(null);
    // Close the export menu when clicking outside of it.
    useClickOutside(exportMenuRef, () => setIsExportMenuOpen(false));

    const chartData = useMemo(() => {
        if (!items) return { pieData: [], topValuableItems: [], totalItems: 0, stockStatus: { available: 0, low: 0, outOfStock: 0 }, categoryData: [] };

        const initialStats = {
            stockStatus: { available: 0, low: 0, outOfStock: 0 },
            topValuableItems: [],
            categoryCounts: {},
        };

        const { stockStatus, topValuableItems, categoryCounts } = items.reduce((acc, item) => {
            // 1. Stock Status
            if (item.stock >= 20) {
                acc.stockStatus.available++;
            } else if (item.stock > 0 && item.stock < 20) {
                acc.stockStatus.low++;
            } else {
                acc.stockStatus.outOfStock++;
            }

            // 2. Top Valuable Items
            const value = (item.stock || 0) * Number(parsePrice(item.price) || 0);
            if (!isNaN(value) && value > 0) {
                acc.topValuableItems.push({ name: item.name, value });
            }

            // 3. Category Counts
            const category = item.category || 'Lainnya';
            acc.categoryCounts[category] = (acc.categoryCounts[category] || 0) + 1;

            return acc;
        }, initialStats);

        const pieData = [
            { name: 'Tersedia', value: stockStatus.available },
            { name: 'Stok Rendah', value: stockStatus.low },
            { name: 'Habis', value: stockStatus.outOfStock },
        ].filter(entry => entry.value > 0);

        const sortedTopValuable = topValuableItems.sort((a, b) => b.value - a.value).slice(0, 5);

        const categoryData = Object.entries(categoryCounts)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value);

        return { pieData, topValuableItems: sortedTopValuable, totalItems: items.length, stockStatus, categoryData };
    }, [items]);

    const sortedAndFilteredItems = useMemo(() => {
        let sortableItems = [...items];

        if (filterLast30Days) {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            thirtyDaysAgo.setHours(0, 0, 0, 0); // Start of the day 30 days ago
            sortableItems = sortableItems.filter(item => {
                if (!item.prodDate?.toDate) return false;
                return item.prodDate.toDate() >= thirtyDaysAgo;
            });
        }

        if (filterExpiringSoon) {
            const sevenDaysFromNow = new Date();
            sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
            sevenDaysFromNow.setHours(23, 59, 59, 999); // End of the 7th day

            sortableItems = sortableItems.filter(item => {
                if (!item.exp?.toDate) return false;
                const expDate = item.exp.toDate();
                return expDate <= sevenDaysFromNow; // Show items already expired or expiring within 7 days
            });
        }

        if (searchTerm) {
            sortableItems = sortableItems.filter(item =>
                item.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        if (sortConfig.key !== null) {
            sortableItems.sort((a, b) => {
                let valA = a[sortConfig.key];
                let valB = b[sortConfig.key];

                if (sortConfig.key === 'stock') {
                    valA = Number(valA);
                    valB = Number(valB);
                }

                // Handle date sorting for expiration and production
                if (sortConfig.key === 'exp' || sortConfig.key === 'prodDate') {
                    valA = a[sortConfig.key] ? a[sortConfig.key].toMillis() : 0;
                    valB = b[sortConfig.key] ? b[sortConfig.key].toMillis() : 0;
                }

                if (valA < valB) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (valA > valB) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        return sortableItems;
    }, [items, searchTerm, sortConfig, filterLast30Days, filterExpiringSoon]);

    const requestSort = (key) => {
        let direction = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const getExportData = useCallback(() => {
        const headers = ["Nama Barang", "Stok", "Status", "Tanggal Dibuat", "Tanggal Produksi", "Tanggal Kedaluwarsa"];
        const data = sortedAndFilteredItems.map(item => [
            item.name,
            item.stock,
            item.deletedAt ? "Dihapus" : "Aktif",
            item.createdAt?.toDate ? format(item.createdAt.toDate(), 'yyyy-MM-dd') : 'N/A',
            item.prodDate?.toDate ? format(item.prodDate.toDate(), 'yyyy-MM-dd') : 'N/A',
            item.exp?.toDate ? format(item.exp.toDate(), 'yyyy-MM-dd') : 'N/A'
        ]);

        return { headers, data };
    }, [sortedAndFilteredItems]);

    const exportFileName = useMemo(() => {
        const today = new Date();
        const day = String(today.getDate()).padStart(2, '0');
        const month = String(today.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
        const year = today.getFullYear();
        return `master_data_barang_${day}-${month}-${year}`;
    }, []);

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    color: '#4b5563', // text-gray-600
                }
            },
        },
    };

    const pieChartJsData = useMemo(() => ({
        labels: chartData.pieData.map(d => d.name),
        datasets: [{
            data: chartData.pieData.map(d => d.value),
            backgroundColor: COLORS,
            borderColor: '#ffffff',
            borderWidth: 2,
        }],
    }), [chartData.pieData]);

    const barChartOptions = (formatter) => ({
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            x: { display: false },
            y: { ticks: { color: '#4b5563' } }
        },
        plugins: {
            legend: { display: false },
            tooltip: {
                callbacks: {
                    label: (context) => formatter(context.raw)
                }
            }
        },
    });

    const topValuableItemsData = useMemo(() => ({
        labels: chartData.topValuableItems.map(item => item.name),
        datasets: [
            {
                label: 'Nilai Total',
                data: chartData.topValuableItems.map(item => item.value),
                backgroundColor: '#22c55e',
                barThickness: 20,
                borderRadius: 4,
            },
        ],
    }), [chartData.topValuableItems]);

    const categoryChartData = useMemo(() => ({
        labels: chartData.categoryData.map(item => item.name),
        datasets: [{
            label: 'Jumlah Jenis',
            data: chartData.categoryData.map(item => item.value),
            backgroundColor: '#8884d8',
            barThickness: 20,
            borderRadius: 4,
        }],
    }), [chartData.categoryData]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader className="animate-spin text-teal-500" size={48} />
            </div>
        );
    }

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
                <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Laporan Stok & Analisis</h2>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Visualisasi data untuk pengambilan keputusan yang lebih baik.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 ">
                <StatHighlightCard title="Total Jenis Barang" value={chartData.totalItems} icon={Box} colorClass={{ bg: 'bg-teal-100', text: 'text-teal-600' }} />
                <StatHighlightCard title="Stok Aman" value={chartData.stockStatus.available} icon={Package} colorClass={{ bg: 'bg-green-100', text: 'text-green-600' }} />
                <StatHighlightCard title="Stok Rendah" value={chartData.stockStatus.low} icon={AlertCircle} colorClass={{ bg: 'bg-yellow-100', text: 'text-yellow-600' }} />
                <StatHighlightCard title="Stok Habis" value={chartData.stockStatus.outOfStock} icon={PackageX} colorClass={{ bg: 'bg-red-100', text: 'text-red-600' }} />
            </div>

            <div className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <ReportCard title="Status Stok Barang" icon={PieChartIcon}>
                        {chartData.pieData.length > 0 ? (
                            <div className="relative h-[300px]">
                                <Pie data={pieChartJsData} options={chartOptions} />
                            </div>
                        ) : (
                            <div className="h-[300px] flex flex-col items-center justify-center text-center text-gray-500 dark:text-gray-400">
                                <PackageSearch className="w-10 h-10 mb-3" />
                                <p>Tidak ada data barang untuk ditampilkan.</p>
                            </div>
                        )}
                    </ReportCard>

                    <ReportCard title="5 Barang Paling Bernilai" icon={TrendingUp}>
                        {chartData.topValuableItems.length > 0 ? (
                            <div className="relative h-[300px]">
                                <Bar options={barChartOptions((value) => `Rp ${Number(value).toLocaleString()}`)} data={topValuableItemsData} />
                            </div>
                        ) : (
                            <div className="h-[300px] flex flex-col items-center justify-center text-center text-gray-500 dark:text-gray-400">
                                <PackageSearch className="w-10 h-10 mb-3" />
                                <p>Tidak ada barang bernilai untuk ditampilkan.</p>
                            </div>
                        )}
                    </ReportCard>

                    <ReportCard title="Barang per Kategori" icon={BarChartIcon}>
                        {chartData.categoryData.length > 0 ? (
                            <div className="relative h-[300px]">
                                <Bar options={barChartOptions((value) => `${value} jenis barang`)} data={categoryChartData} />
                            </div>
                        ) : (
                            <div className="h-[300px] flex flex-col items-center justify-center text-center text-gray-500 dark:text-gray-400">
                                <PackageSearch className="w-10 h-10 mb-3" />
                                <p>Tidak ada kategori untuk ditampilkan.</p>
                            </div>
                        )}
                    </ReportCard>
                </div>

                <ReportCard title="Master Data Semua Barang" icon={Archive}>
                    <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
                        <div className="flex flex-wrap items-center gap-4 flex-grow">
                            <input
                                type="text"
                                placeholder="Cari barang..."
                                className="px-4 py-2 border border-gray-300 rounded-xl w-full sm:w-auto flex-grow dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="filter-30-days"
                                    checked={filterLast30Days}
                                    onChange={(e) => setFilterLast30Days(e.target.checked)}
                                    className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500 dark:bg-gray-600 dark:border-gray-500"
                                />
                                <label htmlFor="filter-30-days" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">Produksi 30 Hari Terakhir</label>
                            </div>
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="filter-expiring"
                                    checked={filterExpiringSoon}
                                    onChange={(e) => setFilterExpiringSoon(e.target.checked)}
                                    className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500 dark:bg-gray-600 dark:border-gray-500"
                                />
                                <label htmlFor="filter-expiring" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">Kedaluwarsa &lt; 7 Hari</label>
                            </div>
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
                            {isExportMenuOpen && 
                                <ExportMenu 
                                    getExportData={getExportData} 
                                    setIsOpen={setIsExportMenuOpen}
                                    fileName={exportFileName}
                                    sheetName="MasterData"
                                    title="Master Data Barang" />
                            }
                        </div>
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        Menampilkan <span className="font-bold text-gray-800 dark:text-gray-200">{sortedAndFilteredItems.length}</span> dari <span className="font-bold text-gray-800 dark:text-gray-200">{items.length}</span> total barang.
                    </div>
                    <div className="overflow-x-auto max-h-[400px]">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0">
                                <tr>
                                    <SortableHeader name="name" sortConfig={sortConfig} requestSort={requestSort}>Nama Barang</SortableHeader>
                                    <SortableHeader name="stock" sortConfig={sortConfig} requestSort={requestSort}>Stok</SortableHeader>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                                    <SortableHeader name="prodDate" sortConfig={sortConfig} requestSort={requestSort}>Tgl. Produksi</SortableHeader>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Tanggal Dibuat</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {sortedAndFilteredItems.map(item => (
                                    <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">{item.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{item.stock}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {item.deletedAt ? (
                                                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-gray-200 text-gray-800">Dihapus</span>
                                            ) : (
                                                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Aktif</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                            {item.prodDate?.toDate ? format(item.prodDate.toDate(), 'd MMM yyyy', { locale: id }) : '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                            {item.createdAt?.toDate ? format(item.createdAt.toDate(), 'd MMM yyyy', { locale: id }) : 'N/A'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </ReportCard>
            </div>
        </section>
    );
}; 

export default ReportsPage;