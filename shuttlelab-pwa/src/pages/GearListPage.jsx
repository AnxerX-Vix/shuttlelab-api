import { useState, useEffect, useMemo } from 'react';
import { Search, AlertCircle, RefreshCw, SlidersHorizontal, Plus, ArrowUpDown } from 'lucide-react';
import { fetchCategories, fetchGears } from '../api/apiClient';
import { GearCard } from '../components/GearCard';
import { GearGridSkeleton } from '../components/SkeletonLoader';
import { GearFormModal } from '../components/GearFormModal';
import { parsePriceNumber } from '../utils/mediaHelper';

export const GearListPage = () => {
  const [categories, setCategories] = useState([]);
  const [gears, setGears] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Ambil daftar kategori sekali saat halaman pertama dibuka
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await fetchCategories();
        setCategories(data || []);
      } catch (err) {
        console.error('Gagal mengambil kategori:', err);
      }
    };
    loadCategories();
  }, []);

  // Ambil katalog gear sesuai filter kategori dan kata kunci aktif
  const loadGears = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (selectedCategory !== 'all') {
        params.category = selectedCategory;
      }
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }
      const data = await fetchGears(params);
      setGears(data || []);
    } catch (err) {
      setError(err.message || 'Koneksi ke backend API terputus.');
    } finally {
      setLoading(false);
    }
  };

  // Debounce 200ms agar pencarian tidak menembak API tiap ketikan
  useEffect(() => {
    const timeout = setTimeout(() => {
      loadGears();
    }, 200);
    return () => clearTimeout(timeout);
  }, [selectedCategory, searchQuery]);

  // Urutkan daftar gear di sisi klien sesuai pilihan user
  const sortedGears = useMemo(() => {
    const copy = [...gears];
    switch (sortBy) {
      case 'name-asc':
        return copy.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
      case 'name-desc':
        return copy.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
      case 'price-asc':
        return copy.sort((a, b) => parsePriceNumber(a.price_range) - parsePriceNumber(b.price_range));
      case 'price-desc':
        return copy.sort((a, b) => parsePriceNumber(b.price_range) - parsePriceNumber(a.price_range));
      default:
        return copy;
    }
  }, [gears, sortBy]);

  return (
    <div className="space-y-3.5">
      {/* Baris pencarian produk dan tombol tambah gear */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari raket, seri, atau sepatu..."
            className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-8 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition-all shadow-xs"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400 hover:text-slate-700"
            >
              ✕
            </button>
          )}
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1 bg-emerald-700 text-white px-3 py-2 rounded-xl text-xs font-bold hover:bg-emerald-800 active:scale-95 transition-all shadow-xs shrink-0"
        >
          <Plus size={14} strokeWidth={2.5} />
          <span>Tambah Gear</span>
        </button>
      </div>

      {/* Barisan chip filter kategori horizontal */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 -mx-4 px-4 scrollbar-none">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
            selectedCategory === 'all'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          Semua
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.slug)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
              selectedCategory === cat.slug
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Render state error, skeleton loading, empty state, atau grid katalog */}
      {error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-center">
          <AlertCircle size={24} className="text-rose-600 mx-auto mb-1.5" />
          <p className="text-xs font-bold text-rose-900">Gagal Mengambil Data Gear</p>
          <p className="text-[11px] text-rose-700 mt-0.5">{error}</p>
          <button
            onClick={loadGears}
            className="mt-2.5 inline-flex items-center gap-1.5 bg-rose-600 text-white px-3 py-1.5 rounded-xl text-xs font-bold hover:bg-rose-700 active:scale-95 transition-all"
          >
            <RefreshCw size={12} />
            Muat Ulang
          </button>
        </div>
      ) : loading ? (
        <GearGridSkeleton />
      ) : sortedGears.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-xs">
          <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-2 text-slate-400">
            <SlidersHorizontal size={18} />
          </div>
          <h3 className="text-sm font-bold text-slate-900">Gear Tidak Ditemukan</h3>
          <p className="text-xs text-slate-500 mt-1">
            Tidak ada produk yang cocok dengan kata kunci pencarian.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}
            className="mt-3 text-xs font-bold text-emerald-700 hover:underline"
          >
            Tampilkan semua gear
          </button>
        </div>
      ) : (
        <div>
          {/* Info jumlah produk dan dropdown pengurutan */}
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {sortedGears.length} Gear Tersedia
            </span>
            <div className="inline-flex items-center gap-1 bg-white border border-slate-200 rounded-lg px-2 py-1 shadow-2xs">
              <ArrowUpDown size={12} className="text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Urutkan gear"
                className="bg-transparent text-[11px] font-bold text-slate-700 focus:outline-none"
              >
                <option value="default">Urutkan: Default</option>
                <option value="name-asc">Nama: A - Z (Asc)</option>
                <option value="name-desc">Nama: Z - A (Desc)</option>
                <option value="price-asc">Harga: Termurah (Asc)</option>
                <option value="price-desc">Harga: Termahal (Desc)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {sortedGears.map((gear) => (
              <GearCard key={gear.id} gear={gear} />
            ))}
          </div>
        </div>
      )}

      <GearFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={loadGears}
        categories={categories}
      />
    </div>
  );
};
