import React, { useState } from 'react';
import { format, formatDistanceToNow } from 'date-fns';
import { id } from 'date-fns/locale';
import { Edit3, Trash2, X, Check, Plus, Minus } from 'lucide-react';
import { parsePrice } from '@/utils/formatters';

const ItemRow = ({ item, onUpdate, onDelete }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editedItem, setEditedItem] = useState({ 
        ...item, 
        price: parsePrice(item.price), 
        stock: Number(item.stock),
        // Format date for <input type="date"> which expects 'YYYY-MM-DD'
        exp: item.exp?.toDate ? format(item.exp.toDate(), 'yyyy-MM-dd') : '',
        prodDate: item.prodDate?.toDate ? format(item.prodDate.toDate(), 'yyyy-MM-dd') : ''
    });

    const getStatus = (stock) => {
        if (stock === 0) return { text: "Habis", className: "bg-red-100 text-red-800" };
        if (stock < 20) return { text: "Stok Rendah", className: "bg-yellow-100 text-yellow-800" };
        return { text: "Tersedia", className: "bg-green-100 text-green-800" };
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        const isNumericField = name === 'stock' || name === 'price';
        let finalValue = value;
        if (isNumericField) {
            finalValue = value === '' ? '' : Number(value);
        }

        setEditedItem(prev => ({ ...prev, [name]: finalValue }));
    };

    const handleStockChange = (amount) => {
        setEditedItem(prev => ({ ...prev, stock: Math.max(0, prev.stock + amount) }));
    };

    const handleSave = () => {
        const dataToUpdate = { ...editedItem };
        if (['Makanan', 'Minuman'].includes(dataToUpdate.category) && dataToUpdate.exp) {
            // Convert date string back to Date object for Firestore
            dataToUpdate.exp = new Date(dataToUpdate.exp);
            dataToUpdate.prodDate = new Date(dataToUpdate.prodDate);
        } else {
            delete dataToUpdate.exp; // Remove exp if not applicable
            delete dataToUpdate.prodDate; // Remove prodDate if not applicable
        }
        onUpdate(item.id, dataToUpdate);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditedItem({ 
            ...item, 
            price: parsePrice(item.price), 
            stock: Number(item.stock),
            exp: item.exp?.toDate ? format(item.exp.toDate(), 'yyyy-MM-dd') : '',
            prodDate: item.prodDate?.toDate ? format(item.prodDate.toDate(), 'yyyy-MM-dd') : ''
        });
        setIsEditing(false);
    };

    const timestamp = item.updatedAt || item.createdAt;
    // Defensive check: Ensure timestamp exists and has a toDate method before using it.
    const date = (timestamp && typeof timestamp.toDate === 'function') ? timestamp.toDate() : new Date();
    
    const formattedDate = formatDistanceToNow(date, { addSuffix: true, locale: id });
    const fullDate = format(date, "d MMMM yyyy, HH:mm", { locale: id });

    let rowHighlightClass = '';
    const prodDate = item.prodDate?.toDate ? item.prodDate.toDate() : null;
    const expDate = item.exp?.toDate ? item.exp.toDate() : null;
    let expStatus = { text: '-', className: '' };
    if (expDate) {
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Normalize today to start of day
        const sevenDaysFromNow = new Date();
        sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
        sevenDaysFromNow.setHours(23, 59, 59, 999); // Normalize to end of day

        // Check if expired
        if (expDate < today) {
            rowHighlightClass = 'bg-red-50 dark:bg-red-900/20'; // Already expired
        }
        // Check if expiring within 7 days (inclusive of today)
        else if (expDate >= today && expDate <= sevenDaysFromNow) {
            rowHighlightClass = 'bg-yellow-50 dark:bg-yellow-900/20'; // Expiring soon
        }
        const daysUntilExp = (expDate.getTime() - new Date().getTime()) / (1000 * 3600 * 24);
        if (daysUntilExp < 0) expStatus = { text: `Kedaluwarsa`, className: 'text-red-600 font-bold' };
        else if (daysUntilExp < 30) expStatus = { text: `Exp: ${format(expDate, 'd MMM yyyy', { locale: id })}`, className: 'text-yellow-600' };
        else expStatus = { text: format(expDate, 'd MMM yyyy', { locale: id }), className: 'text-gray-500 dark:text-gray-400' };
    }

    if (isEditing) {
        return (
            <tr className="bg-teal-50 dark:bg-teal-900/50">
                <td className="px-6 py-4"><input type="text" name="name" value={editedItem.name} onChange={handleInputChange} className="w-full p-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600" /></td>
                <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                        <button type="button" onClick={() => handleStockChange(-1)} className="p-1 rounded-full bg-red-100 text-red-600 hover:bg-red-200">
                            <Minus className="w-4 h-4" />
                        </button>
                        <input 
                            type="number" 
                            name="stock" 
                            value={editedItem.stock} 
                            onChange={handleInputChange} className="w-16 p-1 border rounded text-center bg-white dark:bg-gray-700 dark:border-gray-600" />
                        <button type="button" onClick={() => handleStockChange(1)} className="p-1 rounded-full bg-green-100 text-green-600 hover:bg-green-200">
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>
                </td>
                <td className="px-6 py-4"><input type="number" name="price" value={editedItem.price} onChange={handleInputChange} className="w-28 p-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600" /></td>
                <td className="px-6 py-4">
                    {['Makanan', 'Minuman'].includes(item.category) ? (
                        <input type="date" name="exp" value={editedItem.exp} onChange={handleInputChange} className="w-full p-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600" />
                    ) : '-'}
                </td>
                <td className="px-6 py-4 text-gray-500 dark:text-gray-400">-</td>
                <td className="px-6 py-4">
                    {['Makanan', 'Minuman'].includes(item.category) ? (
                        <input type="date" name="prodDate" value={editedItem.prodDate} onChange={handleInputChange} className="w-full p-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600" />
                    ) : '-'}
                </td>
                <td className="px-6 py-4 text-gray-500 dark:text-gray-400">-</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button onClick={handleSave} className="text-green-600 hover:text-green-900" title="Simpan"><Check className="w-5 h-5" /></button>
                    <button onClick={handleCancel} className="text-gray-600 hover:text-gray-900" title="Batal"><X className="w-5 h-5" /></button>
                </td>
            </tr>
        );
    }

    return (
        <tr key={item.id} className={`${rowHighlightClass} hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors`}>
            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">{item.name}</td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{item.stock}</td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{item.price}</td>
            <td className={`px-6 py-4 whitespace-nowrap text-sm ${expStatus.className}`}>
                {expStatus.text}
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                {prodDate ? format(prodDate, 'd MMM yyyy', { locale: id }) : '-'}
            </td>
            <td className="px-6 py-4 whitespace-nowrap">
                <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatus(item.stock).className}`}>
                    {getStatus(item.stock).text}
                </span>
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400" title={fullDate}>
                {formattedDate}
            </td>
            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                <button onClick={() => setIsEditing(true)} className="text-indigo-600 hover:text-indigo-900" title="Edit"><Edit3 className="w-5 h-5 inline" /></button>
                <button onClick={() => onDelete(item.id)} className="text-red-600 hover:text-red-900" title="Hapus"><Trash2 className="w-5 h-5 inline" /></button>
            </td>
        </tr>
    );
};

export default ItemRow;