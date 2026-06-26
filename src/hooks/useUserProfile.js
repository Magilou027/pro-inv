import { useState, useCallback } from 'react';

const STORAGE_KEY = 'userProfiles';

const getAllProfiles = () => {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
        return {};
    }
};

/**
 * Hook untuk mengelola profil pengguna secara lokal di localStorage.
 * @param {string} firebaseEmail - Email Firebase yang sedang login (sebagai key unik).
 */
const useUserProfile = (firebaseEmail) => {
    const getProfile = useCallback(() => {
        const all = getAllProfiles();
        return all[firebaseEmail] || {
            name: firebaseEmail === 'admingudang@gmail.com' ? 'Admin' : 'Staff',
        };
    }, [firebaseEmail]);

    const [profile, setProfile] = useState(getProfile);

    const saveProfile = useCallback((updates) => {
        const all = getAllProfiles();
        const current = all[firebaseEmail] || getProfile();
        const updated = { ...current, ...updates };
        all[firebaseEmail] = updated;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
        setProfile(updated);
    }, [firebaseEmail, getProfile]);

    return { profile, saveProfile };
};

export default useUserProfile;
