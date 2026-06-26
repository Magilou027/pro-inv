import React, { useState } from 'react';
import { Users, PlusCircle, Loader, ServerCrash, PackageSearch, X, Edit, Trash2, Phone, Mail } from 'lucide-react';
import { useSuppliers } from '@/hooks/useSuppliers';
import { db } from '@/utils/firebase';
import ConfirmationDialog from '@/components/molecules/ConfirmationDialog'; 
import { doc, addDoc, updateDoc, deleteDoc, collection, serverTimestamp } from 'firebase/firestore';

const SupplierModal = ({ supplier, closeModal, onSave }) => {
    const [formData, setFormData] = useState(
        supplier || { name: '', contactPerson: '', phone: '', email: '' }
    );
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        await onSave(formData);
        setIsLoading(false);
        closeModal();
    };

    return (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg p-8 shadow-2xl border dark:border-gray-700">
                <div className="flex justify-between items-center pb-4 border-b dark:border-gray-700">
                    <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{supplier ? 'Edit Pemasok' : 'Tambah Pemasok Baru'}</h3>
                    <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="mt-6 space-y-6">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nama Pemasok</label>
                        <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Contoh: PT Sinar Jaya" className="mt-1 block w-full px-4 py-2 border dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 dark:text-gray-200" required />
                    </div>
                    <div>
                        <label htmlFor="contactPerson" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Narahubung</label>
                        <input type="text" name="contactPerson" value={formData.contactPerson} onChange={handleChange} placeholder="Budi Santoso" className="mt-1 block w-full px-4 py-2 border dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 dark:text-gray-200" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Telepon</label>
                            <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="08123456789" className="mt-1 block w-full px-4 py-2 border dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 dark:text-gray-200" />
                        </div>
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                            <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="info@sinarjaya.com" className="mt-1 block w-full px-4 py-2 border dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 dark:text-gray-200" />
                        </div>
                    </div>
                    <div className="pt-4 flex justify-end gap-3">
                        <button type="button" onClick={closeModal} className="bg-gray-200 text-gray-700 px-5 py-2 rounded-xl font-medium hover:bg-gray-300">Batal</button>
                        <button type="submit" disabled={isLoading} className="bg-teal-600 text-white px-5 py-2 rounded-xl font-medium shadow-md hover:bg-teal-700 disabled:bg-gray-400">
                            {isLoading ? 'Menyimpan...' : 'Simpan'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const SuppliersPage = () => {
    const { suppliers, loading, error } = useSuppliers();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState(null);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [supplierToDelete, setSupplierToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const openModal = (supplier = null) => {
        setEditingSupplier(supplier);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setEditingSupplier(null);
        setIsModalOpen(false);
    };

    const handleSaveSupplier = async (supplierData) => {
        if (supplierData.id) {
            // Update existing supplier
            const supplierDoc = doc(db, "suppliers", supplierData.id);
            const { _id, ...dataToUpdate } = supplierData;
            await updateDoc(supplierDoc, { ...dataToUpdate, updatedAt: serverTimestamp() });
        } else {
            // Add new supplier
            await addDoc(collection(db, "suppliers"), {
                ...supplierData,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });
        }
    };

    const requestDeleteSupplier = (supplierId) => {
        setSupplierToDelete(supplierId);
        setIsConfirmOpen(true);
    };

    const confirmDeleteSupplier = async () => {
        if (!supplierToDelete) return;
        setIsDeleting(true);
        const supplierDoc = doc(db, "suppliers", supplierToDelete);
        await deleteDoc(supplierDoc);
        setIsDeleting(false);
        setIsConfirmOpen(false);
        setSupplierToDelete(null);
    };

    if (error) {
        return <div className="flex flex-col justify-center items-center h-64 bg-red-50 text-red-700 rounded-2xl"><ServerCrash className="w-12 h-12 mb-4" /> <h3 className="text-xl font-semibold">Terjadi Kesalahan</h3><p>{error}</p></div>;
    }

    return (
        <section>
            <ConfirmationDialog
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={confirmDeleteSupplier}
                title="Konfirmasi Hapus Pemasok"
                message="Apakah Anda yakin ingin menghapus pemasok ini secara permanen? Tindakan ini tidak dapat dibatalkan."
                confirmText="Ya, Hapus"
                isLoading={isDeleting}
            />
            {isModalOpen && <SupplierModal supplier={editingSupplier} closeModal={closeModal} onSave={handleSaveSupplier} />}
            <header className="flex flex-wrap justify-between items-center mb-8 gap-4">
                <div className="dark:text-gray-100">
                    <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Data Pemasok</h2>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Kelola daftar kontak dan informasi Pemasok.</p>
                </div>
                <button onClick={() => openModal()} className="flex items-center space-x-2 bg-teal-600 text-white px-5 py-2.5 rounded-xl font-medium shadow-md hover:bg-teal-700 transition-all">
                    <PlusCircle className="w-5 h-5" />
                    <span>Tambah Pemasok</span>
                </button>
            </header>

            {loading ? (
                <div className="flex justify-center items-center h-64"><Loader className="animate-spin text-teal-500" size={48} /></div>
            ) : suppliers.length === 0 ? (
                <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
                    <Users className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                    <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-200">Belum Ada Pemasok</h3>
                    <p className="text-gray-500 dark:text-gray-400 mt-2">Klik "Tambah Pemasok" untuk menambahkan data pemasok pertama Anda.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {suppliers.map(supplier => (
                        <div key={supplier.id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6 flex flex-col justify-between transition-all hover:shadow-xl hover:-translate-y-1">
                            <div>
                                <div className="flex items-start justify-between">
                                    <div className="flex-grow">
                                        <h4 className="text-lg font-bold text-gray-800 dark:text-gray-100">{supplier.name}</h4>
                                        {supplier.contactPerson && <p className="text-sm text-gray-600 dark:text-gray-300">{supplier.contactPerson}</p>}
                                    </div>
                                    <div className="flex-shrink-0 p-3 bg-teal-50 dark:bg-teal-900/50 rounded-full">
                                        <Users className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                                    </div>
                                </div>
                                <div className="mt-4 space-y-2 text-sm">
                                    {supplier.phone && (
                                        <div className="flex items-center text-gray-600 dark:text-gray-400">
                                            <Phone className="w-4 h-4 mr-3 flex-shrink-0" />
                                            <span>{supplier.phone}</span>
                                        </div>
                                    )}
                                    {supplier.email && (
                                        <div className="flex items-center text-gray-600 dark:text-gray-400">
                                            <Mail className="w-4 h-4 mr-3 flex-shrink-0" />
                                            <span>{supplier.email}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="mt-6 pt-4 border-t dark:border-gray-700 flex justify-end space-x-2">
                                <button onClick={() => openModal(supplier)} className="p-2 text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors" title="Edit">
                                    <Edit className="w-5 h-5" />
                                </button>
                                <button onClick={() => requestDeleteSupplier(supplier.id)} className="p-2 text-gray-500 hover:text-red-600 dark:hover:text-red-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors" title="Hapus">
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
};

export default SuppliersPage;