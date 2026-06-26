import React, { useState, useEffect, useMemo } from 'react';
import { db } from '../utils/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Papa from 'papaparse';
import { parsePrice} from '@/utils/formatters';
import StatCard from '../components/molecules/StatCard';
import { TrendingUp, TrendingDown, Wallet, Package, Banknote, Loader, DollarSign } from 'lucide-react';

const OmsetReportPage = () => {
    const [allIncome, setAllIncome] = useState([]);
    const [allExpenses, setAllExpenses] = useState([]);
    const [allPurchaseOrders, setAllPurchaseOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [allItems, setAllItems] = useState([]);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [incomePage, setIncomePage] = useState(1);
    const [expensePage, setExpensePage] = useState(1);
    const ITEMS_PER_PAGE = 10;

    // Fetch data from Firestore
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                // Fetch Income
                const incomeQuery = query(collection(db, 'income'), orderBy('date', 'desc'));
                const incomeSnapshot = await getDocs(incomeQuery);
                const incomeList = incomeSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setAllIncome(incomeList);

                // Fetch Expenses
                const expensesQuery = query(collection(db, 'expenses'), orderBy('date', 'desc'));
                const expensesSnapshot = await getDocs(expensesQuery);
                const expenseList = expensesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setAllExpenses(expenseList);

                // Fetch Purchase Orders
                const purchaseOrdersQuery = query(collection(db, 'purchase_orders'), orderBy('orderDate', 'desc'));
                const purchaseOrdersSnapshot = await getDocs(purchaseOrdersQuery);
                const purchaseOrderList = purchaseOrdersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setAllPurchaseOrders(purchaseOrderList);

                // Fetch Items for Asset Value Calculation
                const itemsQuery = query(collection(db, 'items'), orderBy('name'));
                const itemsSnapshot = await getDocs(itemsQuery);
                const itemsList = itemsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setAllItems(itemsList);
            } catch (error) {
                console.error("Error fetching omset data: ", error);
            }
            setLoading(false);
        };

        fetchData();
    }, []);

    // Filter data based on date range
    const { filteredIncome, filteredExpenses, filteredPurchaseOrders } = useMemo(() => {
        const start = startDate ? new Date(startDate) : null;
        const end = endDate ? new Date(endDate) : null;

        if (start) start.setHours(0, 0, 0, 0);
        if (end) end.setHours(23, 59, 59, 999);

        const filterByDate = (item) => {
            const dateField = item.date?.toDate ? item.date.toDate() : (item.orderDate ? new Date(item.orderDate) : null);
            if (!dateField) return false;
            const itemDate = dateField;
            if (start && itemDate < start) return false;
            if (end && itemDate > end) return false;
            return true;
        };

        return {
            filteredIncome: allIncome.filter(filterByDate),
            filteredExpenses: allExpenses.filter(filterByDate),
            filteredPurchaseOrders: allPurchaseOrders.filter(item => {
                if (!item.orderDate) return false;
                const itemDate = new Date(item.orderDate);
                if (start && itemDate < start) return false;
                if (end && itemDate > end) return false;
                return true;
            }),
        };
    // Reset page to 1 when filters change
    }, [allIncome, allExpenses, allPurchaseOrders, startDate, endDate]);


    // Process data for the chart
    const chartData = useMemo(() => {
        if (loading || (!filteredIncome.length && !filteredExpenses.length)) return [];

        const monthlyData = {};

        const processItems = (items, type) => {
            items.forEach(item => {
                if (!item.date || !item.date.toDate) return;
                const date = item.date.toDate();
                const monthKey = `${date.getFullYear()}-${String(date.getMonth()).padStart(2, '0')}`; // YYYY-MM

                if (!monthlyData[monthKey]) {
                    monthlyData[monthKey] = { Pemasukan: 0, Pengeluaran: 0 };
                }
                monthlyData[monthKey][type] += item.total;
            });
        };

        processItems(filteredIncome, 'Pemasukan');
        processItems(filteredExpenses, 'Pengeluaran');

        return Object.keys(monthlyData)
            .map(monthKey => {
                const [year, month] = monthKey.split('-');
                const date = new Date(year, month);
                return {
                    name: date.toLocaleString('id-ID', { month: 'short', year: 'numeric' }),
                    ...monthlyData[monthKey],
                    date: date,
                };
            })
            .sort((a, b) => a.date - b.date)
            .map(({ ...rest }) => rest);

    }, [filteredIncome, filteredExpenses, loading]);


    // --- Calculations and Formatters ---

    const totalIncome = filteredIncome.reduce((sum, item) => sum + item.total, 0);
    const otherExpenses = filteredExpenses.reduce((sum, item) => sum + item.total, 0);
    const purchaseOrderExpenses = filteredPurchaseOrders.reduce((sum, order) => sum + (order.totalCost || 0), 0);
    const totalExpenses = otherExpenses + purchaseOrderExpenses;
    const netOmset = totalIncome - totalExpenses;
    const totalAssetValue = allItems.reduce((sum, item) => sum + (item.stock * parsePrice(item.price)), 0);
    const totalCapital = 250000000; // Static capital value
    const profitLoss = totalAssetValue - totalCapital;

    const formatDate = (timestamp) => {
        if (timestamp && timestamp.toDate) {
            return timestamp.toDate().toLocaleDateString('id-ID');
        }
        return 'N/A';
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount || 0);
    };

    const handleClearFilters = () => {
        setStartDate('');
        setEndDate('');
    };

    const handleExportToCSV = () => {
        if (filteredIncome.length === 0 && filteredExpenses.length === 0) {
            alert("Tidak ada data untuk diekspor.");
            return;
        }

        const allTransactions = [
            ...filteredIncome.map(item => ({ ...item, type: 'Pemasukan' })),
            ...filteredExpenses.map(item => ({ ...item, type: 'Pengeluaran' }))
        ].sort((a, b) => b.date.toDate() - a.date.toDate()); 

        const dataForCSV = allTransactions.map(item => ({
            'Tanggal': formatDate(item.date),
            'Keterangan': item.itemName || (item.type === 'Pemasukan' ? 'Pemasukan Lain' : 'Pengeluaran Lain'),
            'Jenis': item.type,
            'Jumlah': item.total,
        }));

        // Add summary rows
        dataForCSV.push({}); // Blank row
        dataForCSV.push({ 'Keterangan': 'Total Pemasukan', 'Jumlah': totalIncome });
        dataForCSV.push({ 'Keterangan': 'Total Pengeluaran', 'Jumlah': totalExpenses });
        dataForCSV.push({ 'Keterangan': 'Omset Bersih', 'Jumlah': netOmset });

        const csv = Papa.unparse(dataForCSV);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        
        const today = new Date();
        const day = String(today.getDate()).padStart(2, '0');
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const year = today.getFullYear();
        const dateSuffix = `${day}-${month}-${year}`; 

        link.setAttribute("href", url);
        link.setAttribute("download", `laporan-omset-${dateSuffix}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // --- Pagination Logic ---
    const paginatedIncome = useMemo(() => {
        const startIndex = (incomePage - 1) * ITEMS_PER_PAGE;
        return filteredIncome.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    }, [filteredIncome, incomePage]);

    const totalIncomePages = Math.ceil(filteredIncome.length / ITEMS_PER_PAGE);

    const paginatedExpenses = useMemo(() => {
        const startIndex = (expensePage - 1) * ITEMS_PER_PAGE;
        return filteredExpenses.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    }, [filteredExpenses, expensePage]);

    const totalExpensePages = Math.ceil(filteredExpenses.length / ITEMS_PER_PAGE);

    // Reset page to 1 if filters change and current page becomes invalid
    useEffect(() => {
        if (incomePage > totalIncomePages) setIncomePage(Math.max(1, totalIncomePages));
    }, [incomePage, totalIncomePages]);

    useEffect(() => {
        if (expensePage > totalExpensePages) setExpensePage(Math.max(1, totalExpensePages));
    }, [expensePage, totalExpensePages]);

    if (loading) {
        return <div className="text-center p-10">Loading report data...</div>;
    }

    return (
        <div className="p-4 md:p-6 text-gray-900 dark:text-gray-100 space-y-8">
            <div className="flex flex-wrap justify-between items-center gap-4">
                <h1 className="text-2xl font-bold">Laporan Omset</h1>
                <button onClick={handleExportToCSV} className="px-4 py-2 bg-teal-600 text-white rounded-md shadow-sm text-sm font-medium hover:bg-teal-700">
                    Export ke CSV
                </button>
            </div>

            {/* Filter Section */}
            <div className="flex flex-wrap gap-4 items-end bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                <div>
                    <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Tanggal Mulai</label>
                    <input
                        type="date"
                        id="startDate"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                    />
                </div>
                <div>
                    <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Tanggal Akhir</label>
                    <input
                        type="date"
                        id="endDate"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                    />
                </div>
                <button onClick={handleClearFilters} className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Reset Filter</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard
                    title="Total Pemasukan"
                    value={formatCurrency(totalIncome)}
                    detail="Jumlah pendapatan kotor dari penjualan"
                    icon={TrendingUp}
                    iconColor="text-green-500"
                    className="dark:bg-gray-800 dark:border-gray-700"
                />
                <StatCard
                    title="Total Pengeluaran"
                    value={formatCurrency(totalExpenses)}
                    detail="Biaya operasional dan pembelian"
                    icon={TrendingDown}
                    iconColor="text-red-500"
                    className="dark:bg-gray-800 dark:border-gray-700"
                />
                <StatCard
                    title="Omset Bersih"
                    value={formatCurrency(netOmset)}
                    detail="Pemasukan - Pengeluaran"
                    icon={Wallet}
                    iconColor={netOmset < 0 ? "text-red-500" : "text-blue-500"}
                    className="dark:bg-gray-800 dark:border-gray-700"
                />
                <StatCard
                    title="Total Nilai Aset"
                    value={formatCurrency(totalAssetValue)}
                    detail="Nilai total inventaris"
                    icon={Package}
                    iconColor="text-amber-500"
                    className="dark:bg-gray-800 dark:border-gray-700"
                />
                <StatCard
                    title="Total Modal"
                    value={formatCurrency(totalCapital)}
                    detail="Total investasi awal"
                    icon={Banknote}
                    iconColor="text-sky-500"
                    className="dark:bg-gray-800 dark:border-gray-700"
                />
                <StatCard
                    title="Laba / Rugi"
                    value={formatCurrency(profitLoss)}
                    detail="Aset - Modal"
                    icon={DollarSign}
                    iconColor={profitLoss < 0 ? "text-red-500" : "text-green-500"}
                    className="dark:bg-gray-800 dark:border-gray-700"
                />
            </div>
            {/* Chart Section */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold mb-4">Grafik Omset Bulanan</h2>
                <div style={{ width: '100%', height: 400 }} className="text-gray-800 dark:text-gray-300">
                    <ResponsiveContainer>
                        <BarChart
                            data={chartData}
                            margin={{ top: 5, right: 20, left: 30, bottom: 5 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.3)" />
                            <XAxis dataKey="name" />
                            <YAxis tickFormatter={(value) => new Intl.NumberFormat('id-ID', { notation: 'compact', compactDisplay: 'short' }).format(value)} />
                            <Tooltip formatter={(value) => formatCurrency(value)} />
                            <Legend />
                            <Bar dataKey="Pemasukan" fill="#2dd4bf" />
                            <Bar dataKey="Pengeluaran" fill="#f87171" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                    <h2 className="text-xl font-semibold mb-4">Riwayat Pemasukan</h2>
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                            {paginatedIncome.length > 0 ? (
                                paginatedIncome.map(item => (
                                    <li key={item.id} className="p-4 flex justify-between items-center">
                                        <span>{item.itemName || 'Pemasukan'} - {formatDate(item.date)}</span>
                                        <span className="font-semibold text-green-600 dark:text-green-400">{formatCurrency(item.total)}</span>
                                    </li>
                                ))
                            ) : (
                                <li className="p-4 text-center text-gray-500 dark:text-gray-400">Tidak ada data pemasukan.</li>
                            )}
                        </ul>
                        {totalIncomePages > 1 && (
                            <div className="p-4 bg-gray-50 dark:bg-gray-700/50 flex justify-between items-center text-sm">
                                <button 
                                    onClick={() => setIncomePage(p => p - 1)} 
                                    disabled={incomePage === 1}
                                    className="px-3 py-1 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Sebelumnya
                                </button>
                                <span>Halaman {incomePage} dari {totalIncomePages}</span>
                                <button 
                                    onClick={() => setIncomePage(p => p + 1)} 
                                    disabled={incomePage === totalIncomePages}
                                    className="px-3 py-1 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Berikutnya
                                </button>
                            </div>
                        )}
                    </div>
                </div>
                <div>
                    <h2 className="text-xl font-semibold mb-4">Riwayat Pengeluaran</h2>
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                            {paginatedExpenses.length > 0 ? (
                                paginatedExpenses.map(item => (
                                    <li key={item.id} className="p-4 flex justify-between items-center">
                                        <span>{item.itemName || 'Pengeluaran'} - {formatDate(item.date)}</span>
                                        <span className="font-semibold text-red-600 dark:text-red-400">{formatCurrency(item.total)}</span>
                                    </li>
                                ))
                            ) : (
                                <li className="p-4 text-center text-gray-500 dark:text-gray-400">Tidak ada data pengeluaran.</li>
                            )}
                        </ul>
                        {totalExpensePages > 1 && (
                            <div className="p-4 bg-gray-50 dark:bg-gray-700/50 flex justify-between items-center text-sm">
                                <button onClick={() => setExpensePage(p => p - 1)} disabled={expensePage === 1} className="px-3 py-1 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed">
                                    Sebelumnya
                                </button>
                                <span>Halaman {expensePage} dari {totalExpensePages}</span>
                                <button onClick={() => setExpensePage(p => p + 1)} disabled={expensePage === totalExpensePages} className="px-3 py-1 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed">
                                    Berikutnya
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OmsetReportPage;