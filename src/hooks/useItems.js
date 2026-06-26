import { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/utils/firebase';

export const useItems = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const unsubscribe = onSnapshot(collection(db, "items"), (snapshot) => {
            const itemsData = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
            setItems(itemsData.filter((item) => !item.deletedAt));
            setLoading(false);
        }, (err) => {
            console.error("Firebase snapshot error:", err);
            if (err.code === 'permission-denied') {
                setError("Anda tidak memiliki izin untuk mengakses data ini. Periksa aturan keamanan Firestore Anda.");
            } else {
                setError("Gagal memuat data barang. Silakan coba lagi nanti.");
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    return { items, loading, error };
};