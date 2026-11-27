import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, AlertCircle, RefreshCw, ChevronRight, Lock } from 'lucide-react';
import { fetchGears } from '../api/apiClient';
import { parseImageList } from '../utils/mediaHelper';

export const ComparePage = () => {
  const [gears, setGears] = useState([]);
  const [gear1Id, setGear1Id] = useState('');
  const [gear2Id, setGear2Id] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Muat katalog gear dan pilih dua produk awal dari kategori yang sama
  const loadGears = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchGears();
      const list = data || [];
      setGears(list);
      if (list.length > 0) {
        const firstGear = list[0];
        const sameCatList = list.filter(
          (g) => String(g.category_id ?? '') === String(firstGear.category_id ?? '')
        );
        const secondGear = sameCatList.find((g) => g.id !== firstGear.id) || firstGear;
        setGear1Id(String(firstGear.id));
        setGear2Id(String(secondGear.id));
      }
    } catch (err) {
      setError(err.message || 'Gagal memuat data gear dari backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGears();
  }, []);

  // Cari objek lengkap untuk kedua gear berdasarkan ID dropdown aktif
  const gear1 = gears.find((g) => String(g.id) === String(gear1Id));

  // Kunci opsi Gear 2 agar hanya menampilkan kategori yang sama dengan Gear 1
  const sameCategoryGears = gear1
    ? gears.filter((g) => String(g.category_id ?? '') === String(gear1.category_id ?? ''))
    : gears;

  const gear2 =
    sameCategoryGears.find((g) => String(g.id) === String(gear2Id)) ||
    sameCategoryGears[0];

  // Otomatis pindah Gear 2 saat user mengganti Gear 1 ke kategori lain
  const handleGear1Change = (newId) => {
    setGear1Id(newId);
    const nextGear1 = gears.find((g) => String(g.id) === String(newId));
    if (!nextGear1) return;

    const matchingList = gears.filter(
      (g) => String(g.category_id ?? '') === String(nextGear1.category_id ?? '')
    );
    const isGear2Valid = matchingList.some((g) => String(g.id) === String(gear2Id));
    if (!isGear2Valid) {
      const fallbackGear2 = matchingList.find((g) => String(g.id) !== String(newId)) || matchingList[0];
      if (fallbackGear2) {
        setGear2Id(String(fallbackGear2.id));
      }
    }
  };

  // Tukar posisi perbandingan antara Gear 1 dan Gear 2 dalam kategori yang sama
  const handleSwap = () => {
    if (!gear2) return;
    const temp = gear1Id;
    setGear1Id(String(gear2.id));
    setGear2Id(temp);
  };

  // Pemetaan baris atribut spesifikasi untuk tabel komparasi
  const specsList = [
    { label: 'Kategori', key: (g) => g?.categories?.name || 'Gear' },
    { label: 'Harga', key: (g) => g?.price_range || '-' },
    { label: 'Berat / Grip', key: (g) => g?.weight_grip || '-' },
    { label: 'Keseimbangan', key: (g) => g?.balance_point || '-' },
    { label: 'Flex Shaft', key: (g) => g?.shaft_flexibility || '-' },
    { label: 'Seri Model', key: (g) => g?.model || '-' },
  ];

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-10 bg-slate-200 rounded-xl"></div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="h-44 bg-slate-200 rounded-2xl"></div>
          <div className="h-44 bg-slate-200 rounded-2xl"></div>
        </div>
        <div className="h-48 bg-slate-200 rounded-2xl"></div>
      </div>
    );
  }

  if (error || gears.length === 0) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-center my-4">
        <AlertCircle size={24} className="text-rose-600 mx-auto mb-1.5" />
        <p className="text-xs font-bold text-rose-900">Gagal Memuat Komparasi</p>
        <p className="text-[11px] text-rose-700 mt-0.5">{error || 'Belum ada data gear yang tersedia.'}</p>
        <button
          onClick={loadGears}
          className="mt-3 inline-flex items-center gap-1.5 bg-rose-600 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold hover:bg-rose-700 active:scale-95 transition-all"
        >
          <RefreshCw size={12} />
          Coba Lagi
        </button>
      </div>
    );
  }

  const gear1Cover = parseImageList(gear1, '/images/placeholder-gear.svg')[0];
  const gear2Cover = parseImageList(gear2, '/images/placeholder-gear.svg')[0];

  return (
    <div className="space-y-4 pb-4">
      {/* Dropdown pemilih dua gear dengan kategori yang dikunci sama */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-2xs space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold text-slate-800">
          <span>Pilih 2 Gear untuk Dibandingkan</span>
          <button
            onClick={handleSwap}
            className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700 hover:text-emerald-800 active:scale-95 transition-all"
            title="Tukar posisi"
          >
            <ArrowLeftRight size={13} />
            Tukar
          </button>
        </div>

        <p className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1.5 rounded-xl font-semibold inline-flex items-center gap-1.5 w-full">
          <Lock size={12} className="shrink-0" />
          <span>Perbandingan dikunci pada kategori yang sama ({gear1?.categories?.name || 'Umum'}).</span>
        </p>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[10px] font-bold text-slate-400 block mb-1 uppercase">
              Gear 1
            </label>
            <select
              value={gear1Id}
              onChange={(e) => handleGear1Change(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
            >
              {gears.map((g) => (
                <option key={`g1-${g.id}`} value={g.id}>
                  {g.brand} - {g.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 block mb-1 uppercase">
              Gear 2 (Sekategori)
            </label>
            <select
              value={String(gear2?.id || '')}
              onChange={(e) => setGear2Id(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
            >
              {sameCategoryGears.map((g) => (
                <option key={`g2-${g.id}`} value={g.id}>
                  {g.brand} - {g.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Kartu ringkas kedua gear secara berdampingan */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="w-full aspect-square bg-white border border-slate-100 rounded-xl overflow-hidden mb-2">
              <img
                src={gear1Cover}
                alt={gear1?.name || 'Gear 1'}
                className="w-full h-full bg-white object-contain p-2"
                onError={(e) => {
                  e.target.src = '/images/placeholder-gear.svg';
                }}
              />
            </div>
            <span className="text-[9px] uppercase font-extrabold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded">
              {gear1?.brand}
            </span>
            <h3 className="text-xs font-extrabold text-slate-900 mt-1 line-clamp-2">
              {gear1?.name}
            </h3>
            <p className="text-xs font-black text-slate-900 mt-1">
              {gear1?.price_range || '-'}
            </p>
          </div>
          {gear1 && (
            <Link
              to={`/gears/${gear1.id}`}
              className="mt-2.5 pt-2 border-t border-slate-100 text-[11px] font-bold text-emerald-700 inline-flex items-center justify-between w-full hover:underline"
            >
              <span>Detail Lengkap</span>
              <ChevronRight size={13} />
            </Link>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="w-full aspect-square bg-white border border-slate-100 rounded-xl overflow-hidden mb-2">
              <img
                src={gear2Cover}
                alt={gear2?.name || 'Gear 2'}
                className="w-full h-full bg-white object-contain p-2"
                onError={(e) => {
                  e.target.src = '/images/placeholder-gear.svg';
                }}
              />
            </div>
            <span className="text-[9px] uppercase font-extrabold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded">
              {gear2?.brand}
            </span>
            <h3 className="text-xs font-extrabold text-slate-900 mt-1 line-clamp-2">
              {gear2?.name}
            </h3>
            <p className="text-xs font-black text-slate-900 mt-1">
              {gear2?.price_range || '-'}
            </p>
          </div>
          {gear2 && (
            <Link
              to={`/gears/${gear2.id}`}
              className="mt-2.5 pt-2 border-t border-slate-100 text-[11px] font-bold text-emerald-700 inline-flex items-center justify-between w-full hover:underline"
            >
              <span>Detail Lengkap</span>
              <ChevronRight size={13} />
            </Link>
          )}
        </div>
      </div>

      {/* Tabel komparasi nilai spesifikasi teknis berbaris */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-2.5">
        <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
          Perbandingan Spesifikasi Teknis
        </h4>

        <div className="divide-y divide-slate-100">
          {specsList.map(({ label, key }) => (
            <div key={label} className="py-2.5">
              <span className="text-[10px] font-bold uppercase text-slate-400 block text-center mb-1">
                {label}
              </span>
              <div className="grid grid-cols-2 gap-2 text-center">
                <span className="text-xs font-bold text-slate-800 bg-slate-50 py-1.5 px-2 rounded-lg break-words">
                  {key(gear1)}
                </span>
                <span className="text-xs font-bold text-slate-800 bg-slate-50 py-1.5 px-2 rounded-lg break-words">
                  {key(gear2)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Ringkasan karakter bermain kedua gear */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-2">
        <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          Ringkasan Karakter di Lapangan
        </h4>
        <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 leading-relaxed font-normal">
          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/60">
            <p className="font-bold text-slate-900 text-[11px] mb-1">{gear1?.name}</p>
            <p className="text-[11px] text-slate-600 line-clamp-4">{gear1?.description || '-'}</p>
          </div>
          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/60">
            <p className="font-bold text-slate-900 text-[11px] mb-1">{gear2?.name}</p>
            <p className="text-[11px] text-slate-600 line-clamp-4">{gear2?.description || '-'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
