import React, { useState, useEffect } from 'react';
import { User, Palette, Save, Moon, Sun, CheckCircle, AlertCircle } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import useUserProfile from '@/hooks/useUserProfile';

const SettingsPage = ({ user }) => {
    const firebaseEmail = user?.email || '';
    const { profile, saveProfile } = useUserProfile(firebaseEmail);

    const [name, setName] = useState('');
    const [feedback, setFeedback] = useState(null);

    // Sinkronkan input saat profil dimuat dari localStorage
    useEffect(() => {
        setName(profile.name || '');
    }, [profile.name]);

    const showFeedback = (type, message) => {
        setFeedback({ type, message });
        setTimeout(() => setFeedback(null), 3000);
    };

    const handleSave = (e) => {
        e.preventDefault();
        if (!name.trim()) {
            showFeedback('error', 'Nama lengkap tidak boleh kosong.');
            return;
        }
        saveProfile({ name: name.trim() });
        showFeedback('success', 'Profil berhasil disimpan!');
    };

    return (
        <section className="space-y-10">
            <header>
                <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Pengaturan</h2>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Kelola preferensi akun dan aplikasi Anda.</p>
            </header>

            {/* Feedback Alert */}
            {feedback && (
                <div className={`flex items-center space-x-3 px-5 py-4 rounded-xl border text-sm font-medium transition-all ${feedback.type === 'success'
                    ? 'bg-teal-50 dark:bg-teal-900/30 border-teal-300 dark:border-teal-700 text-teal-700 dark:text-teal-300'
                    : 'bg-red-50 dark:bg-red-900/30 border-red-300 dark:border-red-700 text-red-700 dark:text-red-300'
                    }`}>
                    {feedback.type === 'success'
                        ? <CheckCircle className="w-5 h-5 flex-shrink-0" />
                        : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
                    <span>{feedback.message}</span>
                </div>
            )}

            {/* User Profile Section */}
            <form onSubmit={handleSave}>
                <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center space-x-4 border-b dark:border-gray-700 pb-6 mb-6">
                        {/* Avatar Preview */}
                        <div className="w-14 h-14 rounded-full bg-teal-600 flex items-center justify-center text-white font-bold text-xl shadow-lg flex-shrink-0">
                            {name
                                ? name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
                                : <User className="w-7 h-7" />}
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">Profil Pengguna</h3>
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                                Akun: <span className="font-medium text-gray-500 dark:text-gray-400">{firebaseEmail}</span>
                                {' · '}
                                <span className="capitalize font-semibold text-teal-600 dark:text-teal-400">{user?.role}</span>
                            </p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {/* Nama */}
                        <div className="max-w-sm">
                            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Nama Tampilan
                            </label>
                            <input
                                type="text"
                                id="fullName"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Masukkan nama Anda"
                                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl shadow-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white dark:bg-gray-700 dark:text-gray-200 outline-none transition"
                            />
                            <p className="text-xs text-gray-400 mt-1">Nama ini akan ditampilkan di sidebar.</p>
                        </div>

                        {/* Email (read-only) */}
                        <div className="max-w-sm">
                            <label htmlFor="emailDisplay" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Alamat Email
                            </label>
                            <input
                                type="email"
                                id="emailDisplay"
                                value={firebaseEmail}
                                readOnly
                                className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed"
                            />
                            <p className="text-xs text-gray-400 mt-1">Email Firebase tidak dapat diubah dari sini.</p>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                className="flex items-center space-x-2 bg-teal-600 text-white px-6 py-2.5 rounded-xl font-medium shadow-md hover:bg-teal-700 active:scale-95 transition-all"
                            >
                                <Save className="w-5 h-5" />
                                <span>Simpan Perubahan</span>
                            </button>
                        </div>
                    </div>
                </div>
            </form>

            {/* Application Preferences Section */}
            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700">
                <div className="flex items-center space-x-4 border-b dark:border-gray-700 pb-6 mb-6">
                    <Palette className="w-8 h-8 text-indigo-600" />
                    <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">Preferensi Aplikasi</h3>
                </div>
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-700 dark:text-gray-300">Mode Tampilan</span>
                        <ThemeToggleButton />
                    </div>
                </div>
            </div>

            {/* About Section */}
            <div className="text-center text-gray-400 text-sm">
                <p>Aplikasi Manajemen Inventaris v1.0.1</p>
                <p>Dibuat dengan ❤️ untuk Proyek Akhir</p>
            </div>
        </section>
    );
};

const ThemeToggleButton = () => {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className={`relative inline-flex items-center h-7 rounded-full w-14 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 dark:focus:ring-offset-gray-800 ${theme === 'dark' ? 'bg-teal-600' : 'bg-gray-200'
                }`}
        >
            <span
                className={`inline-flex items-center justify-center w-6 h-6 transform bg-white rounded-full shadow-lg transition-transform duration-300 ${theme === 'dark' ? 'translate-x-7' : 'translate-x-1'
                    }`}
            >
                {theme === 'dark'
                    ? <Moon className="w-4 h-4 text-teal-700" />
                    : <Sun className="w-4 h-4 text-yellow-500" />}
            </span>
        </button>
    );
};

export default SettingsPage;