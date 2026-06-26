export const parsePrice = (price) => {
    if (typeof price === 'number') return price;
    if (typeof price !== 'string') return 0;
    return Number(price.replace(/[^0-9]/g, ''));
};

export const formatToRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(number);
};

export const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'N/A';
    // Firebase Timestamps have a toDate() method.
    if (typeof timestamp.toDate === 'function') {
        return timestamp.toDate().toLocaleString('id-ID');
    }
    return new Date(timestamp).toLocaleString('id-ID');
};