
import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Share2,
  AlertCircle,
  Tag,
  Dumbbell,
  Compass,
  Activity,
  Check,
  Pencil,
  Trash2,
} from 'lucide-react';
import { fetchGearById, fetchCategories, deleteGear } from '../api/apiClient';
import { useWishlist } from '../hooks/useWishlist';
import { GearFormModal } from '../components/GearFormModal';
import { parseImageList } from '../utils/mediaHelper';

export const GearDetailPage = () => {
  // Ambil parameter :id dari URL untuk fetch detail produk
  const { id } = useParams();
  const navigate = useNavigate();

  const [gear, setGear] = useState(null);
  const [categories, setCategories] = useState([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const { isWishlisted, toggleWishlist, removeFromWishlist } = useWishlist();
  const wishlisted = gear ? isWishlisted(gear.id) : false;

  // Muat ulang detail produk dan daftar kategori untuk form edit
  const loadGearDetail = async () => {
    setLoading(true);
    setError(null);
    try {
      const [gearData, catsData] = await Promise.all([
        fetchGearById(id),
        fetchCategories().catch(() => []),
      ]);
      setGear(gearData);
      setCategories(catsData || []);
      setActiveImageIndex(0);
    } catch (err) {
      setError(err.message || 'Gagal memuat detail gear.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGearDetail();
  }, [id]);

  // Bagikan tautan halaman via Web Share API atau salin ke clipboard
  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: gear?.name || 'ShuttleLab Gear',
          text: `Cek spesifikasi ${gear?.name} di ShuttleLab`,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Hapus produk dari API lalu arahkan kembali ke halaman katalog
  const handleDeleteGear = async () => {
    if (!gear) return;
    setDeleting(true);
    try {
      await deleteGear(gear.id);
      removeFromWishlist(gear.id);
      navigate('/gears', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Gagal menghapus gear.');
      setConfirmDelete(false);
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3.5 animate-pulse">
        <div className="h-60 bg-slate-200 rounded-2xl"></div>
        <div className="h-5 w-24 bg-slate-200 rounded"></div>
        <div className="h-7 w-3/4 bg-slate-200 rounded"></div>
        <div className="grid grid-cols-2 gap-2">
          <div className="h-16 bg-slate-200 rounded-xl"></div>
          <div className="h-16 bg-slate-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (error || !gear) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-center my-4">
        <AlertCircle size={28} className="text-rose-600 mx-auto mb-1.5" />
        <h3 className="text-sm font-bold text-rose-900">Gear Tidak Ditemukan</h3>
        <p className="text-xs text-rose-700 mt-0.5">{error || 'Data produk tidak tersedia di sistem.'}</p>
        <Link
          to="/gears"
          className="mt-3 inline-flex items-center gap-1 bg-rose-600 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold hover:bg-rose-700 active:scale-95 transition-all"
        >
          <ChevronLeft size={14} />
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const imageList = parseImageList(gear, '/images/placeholder-gear.svg');
  const currentImage = imageList[activeImageIndex] || imageList[0];

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev === 0 ? imageList.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev === imageList.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="space-y-4 pb-4">
      {/* Baris navigasi kembali dan tombol aksi Edit, Hapus, Bagikan */}
      <div className="flex items-center justify-between gap-2">
        <Link
          to="/gears"
          className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-2xs hover:bg-slate-50 active:scale-95 transition-all"
        >
          <ChevronLeft size={15} strokeWidth={2.5} />
          Katalog
        </Link>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsEditOpen(true)}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 bg-white border border-slate-200 px-2.5 py-1.5 rounded-xl shadow-2xs hover:bg-slate-50 active:scale-95 transition-all"
            aria-label="Edit gear"
          >
            <Pencil size={13} />
            <span>Edit</span>
          </button>
          <button
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 bg-white border border-rose-200 px-2.5 py-1.5 rounded-xl shadow-2xs hover:bg-rose-50 active:scale-95 transition-all"
            aria-label="Hapus gear"
          >
            <Trash2 size={13} />
            <span>Hapus</span>
          </button>
          <button
            onClick={handleShare}
            className="p-1.5 text-slate-600 bg-white border border-slate-200 rounded-xl shadow-2xs hover:text-slate-900 active:scale-95 transition-all"
            aria-label="Bagikan spek"
          >
            {copied ? <Check size={15} className="text-emerald-600" /> : <Share2 size={15} />}
          </button>
        </div>
      </div>

      {confirmDelete && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3.5 space-y-2.5">
          <p className="text-xs font-bold text-rose-900">
            Hapus "{gear.name}" secara permanen dari katalog?
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setConfirmDelete(false)}
              disabled={deleting}
              className="flex-1 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700"
            >
              Batal
            </button>
            <button
              onClick={handleDeleteGear}
              disabled={deleting}
              className="flex-1 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 disabled:opacity-60"
            >
              {deleting ? 'Menghapus...' : 'Ya, Hapus'}
            </button>
          </div>
        </div>
      )}

      {copied && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold px-3 py-1.5 rounded-xl text-center">
          Tautan gear berhasil disalin
        </div>
      )}

      {/* Galeri multi-gambar produk dengan navigasi geser dan thumbnail */}
      <div className="space-y-2">
        <div className="relative w-full aspect-[4/3] bg-white rounded-2xl border border-slate-200 p-2 shadow-2xs overflow-hidden flex items-center justify-center">
          <img
            src={currentImage}
            alt={gear.name}
            className="w-full h-full bg-white object-contain p-2 rounded-xl"
            onError={(e) => {
              e.target.src = '/images/placeholder-gear.svg';
            }}
          />
          {imageList.length > 1 && (
            <>
              <button
                onClick={handlePrevImage}
                className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 bg-slate-900/70 text-white rounded-full hover:bg-slate-900 active:scale-90 transition-all"
                aria-label="Foto sebelumnya"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={handleNextImage}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-slate-900/70 text-white rounded-full hover:bg-slate-900 active:scale-90 transition-all"
                aria-label="Foto berikutnya"
              >
                <ChevronRight size={16} />
              </button>
              <span className="absolute bottom-2.5 right-3 bg-slate-900/75 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                {activeImageIndex + 1} / {imageList.length}
              </span>
            </>
          )}
        </div>

        {imageList.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {imageList.map((imgUrl, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImageIndex(idx)}
                className={`w-14 h-14 rounded-xl bg-white border overflow-hidden shrink-0 p-1 transition-all ${
                  activeImageIndex === idx
                    ? 'border-emerald-600 ring-2 ring-emerald-500/30'
                    : 'border-slate-200 opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={imgUrl}
                  alt={`${gear.name} ${idx + 1}`}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.target.src = '/images/placeholder-gear.svg';
                  }}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Kartu identitas produk, grid spek teknis, dan tombol wishlist */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-4">
        <div>
          <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
            <span className="text-[10px] uppercase font-extrabold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded tracking-wide">
              {gear.brand}
            </span>
            {gear.categories?.name && (
              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                {gear.categories.name}
              </span>
            )}
          </div>
          <h2 className="text-base font-extrabold text-slate-900 tracking-tight leading-snug">
            {gear.name}
          </h2>
          <p className="text-base font-black text-emerald-700 mt-1">
            {gear.price_range || '-'}
          </p>
        </div>

        {/* Grid 4 kolom spesifikasi teknis produk */}
        <div className="border-t border-slate-100 pt-3.5">
          <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Spesifikasi Lapangan
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
              <div className="flex items-center gap-1 text-slate-400 text-[10px] font-bold mb-0.5">
                <Dumbbell size={12} className="text-emerald-700" />
                <span>Berat & Grip</span>
              </div>
              <p className="text-xs font-bold text-slate-900">{gear.weight_grip || '-'}</p>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
              <div className="flex items-center gap-1 text-slate-400 text-[10px] font-bold mb-0.5">
                <Compass size={12} className="text-emerald-700" />
                <span>Keseimbangan</span>
              </div>
              <p className="text-xs font-bold text-slate-900">{gear.balance_point || '-'}</p>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
              <div className="flex items-center gap-1 text-slate-400 text-[10px] font-bold mb-0.5">
                <Activity size={12} className="text-emerald-700" />
                <span>Flex Shaft</span>
              </div>
              <p className="text-xs font-bold text-slate-900">{gear.shaft_flexibility || '-'}</p>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
              <div className="flex items-center gap-1 text-slate-400 text-[10px] font-bold mb-0.5">
                <Tag size={12} className="text-emerald-700" />
                <span>Seri</span>
              </div>
              <p className="text-xs font-bold text-slate-900">{gear.model || '-'}</p>
            </div>
          </div>
        </div>

        {/* Deskripsi karakter pemakaian di lapangan */}
        <div className="border-t border-slate-100 pt-3.5">
          <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
            Karakter di Lapangan
          </h3>
          <p className="text-xs text-slate-700 leading-relaxed font-normal">
            {gear.description || 'Tidak ada catatan karakter untuk seri ini.'}
          </p>
        </div>

        {/* Tombol toggle simpan atau hapus gear dari localStorage */}
        <button
          onClick={() => toggleWishlist(gear)}
          className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
            wishlisted
              ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
              : 'bg-emerald-700 text-white shadow-xs hover:bg-emerald-800'
          }`}
        >
          <Bookmark size={15} fill={wishlisted ? 'currentColor' : 'none'} strokeWidth={2.3} />
          {wishlisted ? 'Hapus dari Wishlist' : 'Simpan ke Wishlist'}
        </button>
      </div>

      <GearFormModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSuccess={loadGearDetail}
        categories={categories}
        initialData={gear}
      />
    </div>
  );
};
