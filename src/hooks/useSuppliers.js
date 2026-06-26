import { useState, useEffect } from 'react';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { db } from '@/utils/firebase';

export const useSuppliers = () => {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const q = query(collection(db, "suppliers"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const suppliersData = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
            setSuppliers(suppliersData.filter(supplier => !supplier.deletedAt)); // Filter soft-deleted
            setLoading(false);
        }, (err) => {
            setError(err.message);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    return { suppliers, loading, error };
};