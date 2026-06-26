import React, { useState } from 'react';
import { auth } from '@/utils/firebase';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';

const LoginScreen = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [isNextLoginAdmin, setIsNextLoginAdmin] = useState(true);

    const handleQuickLoginToggle = () => {
        if (isNextLoginAdmin) {
            // Set credentials for Admin
            setEmail('admingudang@gmail.com');
            setPassword('admingudang');
        } else {
            // Set credentials for Staff
            setEmail('staffgudang@gmail.com');
            setPassword('staffgudang');
        }
        setMessage('');
        setIsNextLoginAdmin(!isNextLoginAdmin);
    };

    const handleForgotPassword = async () => {
        if (!email) {
            setMessage('Silakan masukkan alamat email Anda untuk mengatur ulang kata sandi.');
            return;
        }
        setLoading(true);
        setMessage('Mengirim email pengaturan ulang kata sandi...');
        try {
            await sendPasswordResetEmail(auth, email);
            setMessage(`Email pengaturan ulang kata sandi telah dikirim ke ${email}.`);
        } catch (error) {
            setMessage('Gagal mengirim email. Pastikan email yang dimasukkan benar.');
            console.error("Forgot Password Error:", error);
        }
        setLoading(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setLoading(true);

        try {
            await signInWithEmailAndPassword(auth, email, password);
            // If login is successful, App.jsx will handle the state change
        } catch (error) {
            setMessage('Email atau kata sandi salah.');
            console.error("Firebase Login Error:", error);
        }
        setLoading(false);
    };

    return (
        <section className="absolute inset-0 z-50 flex items-center justify-center bg-gray-900/90 transition-opacity duration-500">
            <div className="w-full max-w-sm p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl animate-in fade-in zoom-in duration-500">
                <div className="text-center mb-6">
                    <h1 className="text-3xl font-bold text-teal-600 tracking-wider">INV : Pro Login</h1>
                    <p className="text-gray-500 mt-2">Masuk untuk mengelola inventaris Anda</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Alamat Email</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="mt-1 block w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl shadow-sm focus:ring-teal-500 focus:border-teal-500 bg-white dark:bg-gray-700 dark:text-gray-200"
                            required
                        />
                    </div>
                    <div>
                        <div className="flex justify-between items-center">
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Kata Sandi</label>
                            <button type="button" onClick={handleForgotPassword} className="text-sm text-teal-600 hover:text-teal-500 dark:text-teal-400 dark:hover:text-teal-300 font-medium">
                                Lupa kata sandi?
                            </button>
                        </div>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="mt-1 block w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl shadow-sm focus:ring-teal-500 focus:border-teal-500 bg-white dark:bg-gray-700 dark:text-gray-200"
                            required
                        />
                    </div>
                    {message && <p className="text-sm text-center text-red-500 dark:text-red-400">{message}</p>}
                    <button type="submit" disabled={loading} className="w-full bg-teal-600 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg hover:bg-teal-700 transition-all mt-4 disabled:bg-teal-400 disabled:cursor-not-allowed">
                        {loading ? 'Memproses...' : 'Masuk ke Dashboard'}
                    </button>
                </form>

                <div className="relative flex py-5 items-center">
                    <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
                    <span className="flex-shrink mx-4 text-gray-400 text-sm">Atau</span>
                    <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
                </div>

                <button onClick={handleQuickLoginToggle} disabled={loading} className="w-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 px-5 py-2.5 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all">
                    {isNextLoginAdmin ? 'Masuk sebagai Admin' : 'Masuk sebagai Staff'}
                </button>
            </div>
        </section>
    );
};

export default LoginScreen;