import { useState, useEffect } from 'react';
import { Sparkles, Sliders, Zap, Shield, Target, AlertCircle, RefreshCw } from 'lucide-react';
import { fetchGears } from '../api/apiClient';
import { GearCard } from '../components/GearCard';

export const AdvisorPage = () => {
  const [playstyle, setPlaystyle] = useState('Serang');
  const [level, setLevel] = useState('Menengah');
  const [gears, setGears] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const playstyleOptions = [
    { key: 'Serang', label: 'Serang', desc: 'Smash & Power', icon: Zap },
    { key: 'Kontrol', label: 'Kontrol', desc: 'Placing & Akurasi', icon: Target },
    { key: 'Kecepatan', label: 'Kecepatan', desc: 'Drive & Intercept', icon: Shield },
  ];

  const levelOptions = ['Pemula', 'Menengah', 'Mahir'];

  // Aturan pakem rekomendasi tarikan dan karakter senar per level
  const stringGuide = {
    Pemula: {
      tension: '22 – 24 lbs',
      reason: 'Sweet spot luas dan pantulan raket mudah keluar tanpa membebani bahu atau pergelangan tangan.',
      char: 'Senar elastis (high repulsion) dengan ketebalan standar 0.68 – 0.70 mm agar awet dan tidak cepat putus.',
    },
    Menengah: {
      tension: '25 – 27 lbs',
      reason: 'Keseimbangan akurasi placing bola dan tenaga smash solid bagi pemain yang sudah menguasai rotasi lengan.',
      char: 'Senar bertekstur kasar (rough spin) atau hybrid 0.65 – 0.68 mm untuk gigitan bola netting dan slice smash.',
    },
    Mahir: {
      tension: '28 – 30 lbs',
      reason: 'Sweet spot rapat dan kendali shuttlecock maksimal. Membutuhkan teknik pergelangan tangan yang presisi.',
      char: 'Senar tipis berteknologi ultra-thin (0.61 – 0.63 mm) dengan solid feeling untuk kecepatan pantul instan.',
    },
  };

  // Ambil daftar gear dari API untuk disaring berdasarkan gaya main
  const loadGears = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchGears();
      setGears(data || []);
    } catch (err) {
      setError(err.message || 'Gagal memuat rekomendasi gear.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGears();
  }, []);

  // Filter gear cocok gaya main dengan fallback ke seluruh raket jika kosong
  const getRecommendedGears = () => {
    if (!gears.length) return [];

    let filtered = [];
    if (playstyle === 'Serang') {
      filtered = gears.filter(
        (g) =>
          g.balance_point?.toLowerCase().includes('head-heavy') ||
          g.balance_point?.toLowerCase().includes('head heavy') ||
          g.name?.toLowerCase().includes('astrox') ||
          g.name?.toLowerCase().includes('ryuga')
      );
    } else if (playstyle === 'Kontrol') {
      filtered = gears.filter(
        (g) =>
          g.balance_point?.toLowerCase().includes('even') ||
          g.name?.toLowerCase().includes('aeronaut')
      );
    } else if (playstyle === 'Kecepatan') {
      filtered = gears.filter(
        (g) =>
          g.balance_point?.toLowerCase().includes('head-light') ||
          g.balance_point?.toLowerCase().includes('head light') ||
          g.name?.toLowerCase().includes('nanoflare') ||
          g.name?.toLowerCase().includes('turbo')
      );
    }

    if (!filtered.length) {
      filtered = gears.filter(
        (g) =>
          g.categories?.slug?.toLowerCase().includes('racket') ||
          g.categories?.name?.toLowerCase().includes('racket') ||
          g.categories?.name?.toLowerCase().includes('raket') ||
          !g.category_id
      );
    }
    return filtered.length ? filtered : gears;
  };

  const currentString = stringGuide[level] || stringGuide.Menengah;
  const recommendedGears = getRecommendedGears();

  return (
    <div className="space-y-4 pb-4">
      {/* Kuesioner pilihan gaya main dan level bermain */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3.5">
        <div>
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
            1. Tipe Gaya Main
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {playstyleOptions.map(({ key, label, desc, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setPlaystyle(key)}
                className={`py-2 px-1.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center active:scale-95 ${
                  playstyle === key
                    ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                    : 'bg-slate-50 border-slate-200/80 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon size={16} className={playstyle === key ? 'text-emerald-400' : 'text-slate-500'} />
                <span className="text-xs font-extrabold mt-1 leading-tight">{label}</span>
                <span
                  className={`text-[9px] mt-0.5 leading-tight ${
                    playstyle === key ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  {desc}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-100 pt-3">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
            2. Level Pengalaman Bermain
          </label>
          <div className="grid grid-cols-3 gap-1.5 bg-slate-200/70 p-1 rounded-xl">
            {levelOptions.map((lvl) => (
              <button
                key={lvl}
                onClick={() => setLevel(lvl)}
                className={`py-1.5 text-xs font-bold rounded-lg transition-all ${
                  level === lvl
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Kartu hasil rekomendasi tension dan jenis senar */}
      <div className="bg-gradient-to-br from-emerald-800 to-teal-900 text-white rounded-2xl p-4 shadow-sm space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-emerald-300 text-[11px] font-extrabold uppercase tracking-wider">
            <Sparkles size={14} />
            <span>Rekomendasi Tarikan Senar</span>
          </div>
          <span className="text-xs font-extrabold bg-emerald-700/80 text-emerald-100 px-2 py-0.5 rounded-full border border-emerald-500/30">
            Level {level}
          </span>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black tracking-tight text-white">
            {currentString.tension}
          </span>
          <span className="text-xs text-emerald-200 font-medium">Tension Ideal</span>
        </div>

        <div className="space-y-1.5 text-xs text-emerald-50/95 leading-relaxed pt-1 border-t border-emerald-700/60 font-normal">
          <p>
            <strong className="font-extrabold text-white">Karakter: </strong>
            {currentString.char}
          </p>
          <p className="text-[11px] text-emerald-200/90 leading-normal">
            {currentString.reason}
          </p>
        </div>
      </div>

      {/* Daftar rekomendasi gear hasil penyaringan dari database */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-1.5">
            <Sliders size={14} className="text-emerald-700" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Gear Cocok Gaya {playstyle} ({recommendedGears.length})
            </h3>
          </div>
        </div>

        {error ? (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-center">
            <AlertCircle size={22} className="text-rose-600 mx-auto mb-1" />
            <p className="text-xs font-bold text-rose-900">Gagal Memuat Database Gear</p>
            <button
              onClick={loadGears}
              className="mt-2 inline-flex items-center gap-1 bg-rose-600 text-white px-3 py-1 rounded-lg text-xs font-bold"
            >
              <RefreshCw size={12} />
              Coba Lagi
            </button>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-2 gap-2.5 animate-pulse">
            <div className="h-44 bg-slate-200 rounded-2xl"></div>
            <div className="h-44 bg-slate-200 rounded-2xl"></div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {recommendedGears.map((gear) => (
              <GearCard key={gear.id} gear={gear} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
