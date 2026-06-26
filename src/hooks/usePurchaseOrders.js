import { db } from '@/utils/firebase';
import { collection, addDoc, serverTimestamp, onSnapshot, query, orderBy, doc, updateDoc, runTransaction } from 'firebase/firestore';
import { useState, useEffect } from 'react';

/**
 * Adds a new purchase order document to Firestore.
 * @param {object} orderData - The purchase order data from the form.
 * @returns {Promise<void>}
 */
export const addPurchaseOrder = async (orderData) => {
  try {
    const purchaseOrdersCollection = collection(db, 'purchase_orders');
    await addDoc(purchaseOrdersCollection, {
      ...orderData,
      status: 'pending', // Set an initial status for the order
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error creating purchase order:', error);
    // Re-throw the error to be handled by the calling component
    throw new Error('Gagal menyimpan pesanan pembelian.');
  }
};

/**
 * Updates the status of a purchase order document in Firestore.
 * @param {string} orderId - The ID of the purchase order to update.
 * @param {'completed' | 'cancelled'} status - The new status.
 * @returns {Promise<void>}
 */
export const updatePurchaseOrderStatus = async (orderId, status) => {
  try {
    const orderRef = doc(db, 'purchase_orders', orderId);
    await updateDoc(orderRef, { status });
  } catch (error) {
    console.error('Error updating purchase order status:', error);
    // Re-throw the error to be handled by the calling component
    throw new Error('Gagal memperbarui status pesanan pembelian.');
  }
};

/**
 * Processes the receipt of a purchase order, updating item stocks and order status in a transaction.
 * @param {object} order - The full purchase order object.
 * @returns {Promise<void>}
 */
export const receivePurchaseOrderItems = async (order) => {
  try {
    await runTransaction(db, async (transaction) => {
      const orderRef = doc(db, 'purchase_orders', order.id);

      // 1. Update stock for each item in the order
      for (const orderItem of order.items) {
        const itemRef = doc(db, 'items', orderItem.itemId);
        const itemDoc = await transaction.get(itemRef);

        if (!itemDoc.exists()) {
          throw new Error(`Barang dengan ID ${orderItem.itemId} tidak ditemukan.`);
        }

        const currentStock = Number(itemDoc.data().stock) || 0;
        const newStock = currentStock + Number(orderItem.quantity);
        transaction.update(itemRef, { stock: newStock });
      }

      // 2. Update the purchase order status to 'completed'
      transaction.update(orderRef, { status: 'completed' });
    });
  } catch (error) {
    console.error('Error receiving purchase order items:', error);
    throw new Error(error.message || 'Gagal memproses penerimaan barang.');
  }
};

/**
 * A hook to fetch and manage purchase orders from Firestore.
 * @returns {{purchaseOrders: object[], loading: boolean, error: string|null}}
 */
export const usePurchaseOrders = () => {
    const [purchaseOrders, setPurchaseOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const q = query(collection(db, 'purchase_orders'), orderBy('createdAt', 'desc'));
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const orders = [];
            querySnapshot.forEach((doc) => {
                orders.push({ id: doc.id, ...doc.data() });
            });
            setPurchaseOrders(orders);
            setLoading(false);
        }, (err) => {
            console.error("Error fetching purchase orders:", err);
            setError('Gagal memuat data pesanan pembelian.');
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    return { purchaseOrders, loading, error };
};