import React, { useState } from 'react';
import { X } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/utils/firebase';
import { formatToRupiah } from '@/utils/formatters';

const AddModal = ({ isModalOpen, closeModal }) => {
    const [name, setName] = useState('');
    const [stock, setStock] = useState('');
    const [price, setPrice] = useState('');
    const [category, setCategory] = useState('Elektronik');
    const [exp, setExp] = useState('');
    const [prodDate, setProdDate] = useState('');
    const [notification, setNotification] = useState({ message: '', type: '' });
    const [isLoading, setIsLoading] = useState(false);

    if (!isModalOpen) return null;

    const resetForm = () => {
        setName('');
        setStock('');
        setPrice('');
        setCategory('Elektronik');
        setExp('');
        setProdDate('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name || !stock || !price || (['Makanan', 'Minuman'].includes(category) && (!exp || !prodDate))) {
            setNotification({ message: 'Mohon isi semua kolom, termasuk tanggal produksi & kedaluwarsa untuk makanan/minuman.', type: 'error' });
            return;
        }
        setIsLoading(true);

        try {
            const newItem = {
                name,
                stock: Number(stock),
                price: formatToRupiah(price),
                category,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            };

            if (['Makanan', 'Minuman'].includes(category) && exp) {
                newItem.exp = new Date(exp);
                newItem.prodDate = new Date(prodDate);
            }

            await addDoc(collection(db, "items"), newItem);
            setNotification({ message: `Barang "${name}" berhasil ditambahkan.`, type: 'success' });
            
            setTimeout(() => {
                resetForm();
                closeModal();
                setNotification({ message: '', type: '' });
            }, 1500);

        } catch (error) {
            console.error("Error adding document: ", error);
            setNotification({ message: `Gagal menambahkan barang: ${error.message}`, type: 'error' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4 transition-opacity duration-300 ease-in-out">
            <div className="bg-white rounded-2xl w-full max-w-lg p-8 shadow-2xl transform scale-100 transition-transform duration-300 ease-in-out">
                {/* Header Modal */}
                <div className="flex justify-between items-center pb-4 border-b">
                    <h3 className="text-2xl font-bold text-gray-800">Tambah Barang Baru</h3>
                    <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="mt-6 space-y-6">
                    {notification.message && (
                        <div className={`p-3 rounded-lg text-center ${notification.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {notification.message}
                        </div>
                    )}
                    <div>
                        <label htmlFor="nama" className="block text-sm font-medium text-gray-700">Nama Barang</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} id="nama" name="nama" placeholder="Contoh: Meja Kerja Minimalis" className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-xl shadow-sm focus:ring-teal-500 focus:border-teal-500 transition-all" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="stok" className="block text-sm font-medium text-gray-700">Jumlah Stok Awal</label>
                            <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} id="stok" name="stok" placeholder="100" className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-xl shadow-sm focus:ring-teal-500 focus:border-teal-500 transition-all" required min="0" />
                        </div>
                        <div>
                            <label htmlFor="harga" className="block text-sm font-medium text-gray-700">Harga Beli (Rp)</label>
                            <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} id="harga" name="harga" placeholder="500000" className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-xl shadow-sm focus:ring-teal-500 focus:border-teal-500 transition-all" required min="0" />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="kategori" className="block text-sm font-medium text-gray-700">Kategori</label>
                        <select id="kategori" name="kategori" value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-xl shadow-sm focus:ring-teal-500 focus:border-teal-500 transition-all bg-white">
                            <option>Elektronik</option>
                            <option>Furnitur</option>
                            <option>Alat Tulis</option>
                            <option>Makanan</option>
                            <option>Minuman</option>
                            <option>Lainnya</option>
                        </select>
                    </div>
                    {['Makanan', 'Minuman'].includes(category) && (
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="prodDate" className="block text-sm font-medium text-gray-700">Tanggal Produksi</label>
                                <input type="date" value={prodDate} onChange={(e) => setProdDate(e.target.value)} id="prodDate" name="prodDate" className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-xl shadow-sm focus:ring-teal-500 focus:border-teal-500 transition-all bg-white" required />
                            </div>
                            <div>
                                <label htmlFor="exp" className="block text-sm font-medium text-gray-700">Tanggal Kedaluwarsa</label>
                                <input type="date" value={exp} onChange={(e) => setExp(e.target.value)} id="exp" name="exp" className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-xl shadow-sm focus:ring-teal-500 focus:border-teal-500 transition-all bg-white" required />
                            </div>
                        </div>
                    )}

                    <div className="pt-4 flex justify-end">
                        <button type="button" onClick={closeModal} className="bg-gray-200 text-gray-700 px-5 py-2 rounded-xl font-medium hover:bg-gray-300 transition-all mr-3">
                            Batal
                        </button>
                        <button type="submit" disabled={isLoading} className="bg-teal-600 text-white px-5 py-2 rounded-xl font-medium shadow-md hover:bg-teal-700 transition-all disabled:bg-gray-400 disabled:cursor-not-allowed">
                            Simpan Barang
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddModal;