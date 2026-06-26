import React, { useState, useMemo, useEffect } from 'react';
import { auth } from './utils/firebase';
import { Menu, X } from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import LoginScreen from './pages/LoginScreen';
import Sidebar from './components/organisms/Sidebar';
import DashboardPage from './pages/DashboardPage';
import ItemsPage from './pages/ItemsPage';
import ReportsPage from './pages/ReportsPage';
import SuppliersPage from './pages/SuppliersPage';
import OmsetReportPage from './pages/OmsetReportPage';
import PurchasingPage from './pages/PurchasingPage';
import SettingsPage from './pages/SettingsPage';
import AccessDeniedPage from './pages/AccessDeniedPage';
import AddModal from './components/organisms/AddModal';
import PurchaseOrderModal from './components/organisms/PurchaseOrderModal';
import PurchaseOrderDetailModal from './components/organisms/PurchaseOrderDetailModal';
import ReceiveItemsModal from './components/organisms/ReceiveItemsModal';
import IncomeHistoryModal from './components/organisms/IncomeHistoryModal';
import ExpenseHistoryModal from './components/organisms/ExpenseHistoryModal';

const App = () => {
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [activePage, setActivePage] = useState('dashboardSection');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPurchaseOrderModalOpen, setIsPurchaseOrderModalOpen] = useState(false);
    const [isPurchaseOrderDetailModalOpen, setIsPurchaseOrderDetailModalOpen] = useState(false);
    const [isReceiveItemsModalOpen, setIsReceiveItemsModalOpen] = useState(false);
    const [isIncomeHistoryModalOpen, setIsIncomeHistoryModalOpen] = useState(false);
    const [isExpenseHistoryModalOpen, setIsExpenseHistoryModalOpen] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
            if (firebaseUser) {
                // In a real app, you'd fetch the user's role from Firestore or custom claims.
                // For this example, we'll simulate it based on email.
                const role = firebaseUser.email === 'admingudang@gmail.com' ? 'admin' : 'staff'; // Corrected role assignment
                setUser({
                    uid: firebaseUser.uid,
                    email: firebaseUser.email,
                    role: role,
                });
            } else {
                setUser(null);
            }
            setAuthLoading(false);
        });

        // Cleanup subscription on unmount
        return () => unsubscribe();
    }, []);

    const adminPages = ['reportsSection', 'settingsSection', 'omsetReportSection'];
    const hasAccess = user?.role === 'admin' || !adminPages.includes(activePage);

    // Fungsi untuk menampilkan komponen halaman yang aktif
    const renderPage = useMemo(() => {
        switch (activePage) {
            case 'dashboardSection':
                return <DashboardPage
                    openModal={() => setIsModalOpen(true)}
                    user={user}
                />;
            case 'itemsSection':
                return <ItemsPage />;
            case 'reportsSection':
                return <ReportsPage />;
            case 'omsetReportSection':
                return <OmsetReportPage />;
            case 'purchasingSection':
                return <PurchasingPage
                    openPurchaseOrderModal={() => setIsPurchaseOrderModalOpen(true)}
                    openPurchaseOrderDetailModal={(order) => {
                        setSelectedOrder(order);
                        setIsPurchaseOrderDetailModalOpen(true);
                    }}
                    openReceiveItemsModal={() => setIsReceiveItemsModalOpen(true)}
                    openIncomeHistoryModal={() => setIsIncomeHistoryModalOpen(true)}
                    openExpenseHistoryModal={() => setIsExpenseHistoryModalOpen(true)}
                />;
            case 'suppliersSection':
                return <SuppliersPage />;
            case 'settingsSection':
                return <SettingsPage user={user} />;
            default:
                return <DashboardPage openModal={() => setIsModalOpen(true)} user={user} />;
        }
    }, [activePage, user]);

    if (authLoading) {
        // You can replace this with a proper loading spinner component
        return <div className="flex items-center justify-center h-screen bg-gray-900 text-white">Loading...</div>;
    }

    if (!user) {
        return <LoginScreen />;
    }

    return (
        <div className="flex min-h-screen w-full bg-gray-50 dark:bg-gray-900 font-inter relative">
            {/* Tombol Hamburger untuk Mobile */}
            <button
                className="md:hidden fixed top-4 left-4 z-20 text-gray-500 dark:text-gray-400"
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            >
                {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Sidebar */}
            <div className={`fixed inset-y-0 left-0 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out md:relative md:translate-x-0 z-10`}>
                <Sidebar
                    user={user}
                    activePage={activePage}
                    setActivePage={(page) => {
                        setActivePage(page);
                        setIsSidebarOpen(false); // Tutup sidebar setelah memilih halaman di mobile
                    }}
                    handleLogout={() => {
                        auth.signOut();
                    }}
                />
            </div>

            {/* Main Content Area */}
            <main className="flex-grow p-6 md:p-10 overflow-auto md:ml-0">
                {/* Padding atas untuk memberi ruang bagi tombol hamburger di mobile */}
                <div className="md:hidden h-10"></div>
                {hasAccess
                    ? renderPage
                    : <AccessDeniedPage setActivePage={setActivePage} />}
            </main>

            {/* Modal Tambah Barang */}
            <AddModal
                isModalOpen={isModalOpen}
                closeModal={() => setIsModalOpen(false)}
            />

            <PurchaseOrderModal
                isOpen={isPurchaseOrderModalOpen}
                closeModal={() => setIsPurchaseOrderModalOpen(false)}
            />

            <PurchaseOrderDetailModal
                isOpen={isPurchaseOrderDetailModalOpen}
                closeModal={() => setIsPurchaseOrderDetailModalOpen(false)}
                order={selectedOrder}
            />

            <ReceiveItemsModal
                isOpen={isReceiveItemsModalOpen}
                closeModal={() => setIsReceiveItemsModalOpen(false)}
            />

            <IncomeHistoryModal
                isOpen={isIncomeHistoryModalOpen}
                closeModal={() => setIsIncomeHistoryModalOpen(false)}
            />

            <ExpenseHistoryModal
                isOpen={isExpenseHistoryModalOpen}
                closeModal={() => setIsExpenseHistoryModalOpen(false)}
            />
        </div>
    );
};

export default App;