import { useState, useEffect } from 'react';

const STORAGE_KEY = 'shuttlelab_wishlist';

export const useWishlist = () => {
  // Muat daftar gear tersimpan dari localStorage saat hook pertama kali aktif
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Sinkronisasi wishlist ke localStorage dan broadcast event antar tab
  const saveWishlist = (items) => {
    setWishlist(items);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      window.dispatchEvent(new Event('wishlist-updated'));
    } catch (e) {
      console.error('Gagal menyimpan wishlist ke localStorage', e);
    }
  };

  // Dengarkan perubahan wishlist dari tab browser atau komponen lain
  useEffect(() => {
    const handleStorageChange = () => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        setWishlist(saved ? JSON.parse(saved) : []);
      } catch {
        setWishlist([]);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('wishlist-updated', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('wishlist-updated', handleStorageChange);
    };
  }, []);

  // Cek apakah gear tertentu sudah tersimpan di wishlist
  const isWishlisted = (id) => {
    return wishlist.some((item) => Number(item.id) === Number(id));
  };

  // Tambah atau hapus gear dari daftar simpanan wishlist
  const toggleWishlist = (gear) => {
    if (!gear || !gear.id) return;
    const exists = isWishlisted(gear.id);
    if (exists) {
      const updated = wishlist.filter((item) => Number(item.id) !== Number(gear.id));
      saveWishlist(updated);
    } else {
      const updated = [gear, ...wishlist];
      saveWishlist(updated);
    }
  };

  // Hapus satu produk dari daftar wishlist berdasarkan ID
  const removeFromWishlist = (id) => {
    const updated = wishlist.filter((item) => Number(item.id) !== Number(id));
    saveWishlist(updated);
  };

  // Kosongkan seluruh isi wishlist lokal
  const clearWishlist = () => {
    saveWishlist([]);
  };

  return {
    wishlist,
    isWishlisted,
    toggleWishlist,
    removeFromWishlist,
    clearWishlist,
  };
};
