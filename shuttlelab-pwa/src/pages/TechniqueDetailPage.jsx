import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  AlertCircle,
  Pencil,
  Trash2,
  PlayCircle,
  ExternalLink,
} from 'lucide-react';
import { fetchTechniqueById, deleteTechnique } from '../api/apiClient';
import { TechniqueFormModal } from '../components/TechniqueFormModal';
import { parseImageList, getYouTubeEmbedUrl } from '../utils/mediaHelper';

export const TechniqueDetailPage = () => {
  // Ambil parameter :id dari URL untuk memuat detail materi
  const { id } = useParams();
  const navigate = useNavigate();

  const [technique, setTechnique] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDetail = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTechniqueById(id);
      setTechnique(data);
      setActiveImageIndex(0);
    } catch (err) {
      setError(err.message || 'Gagal memuat materi teknik.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  // Hapus materi drill dari database lalu arahkan ke daftar teknik
  const handleDeleteTechnique = async () => {
    if (!technique) return;
    setDeleting(true);
    try {
      await deleteTechnique(technique.id);
      navigate('/techniques', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Gagal menghapus drill.');
      setConfirmDelete(false);
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3.5 animate-pulse">
        <div className="h-44 bg-slate-200 rounded-2xl"></div>
        <div className="h-5 w-24 bg-slate-200 rounded"></div>
        <div className="h-6 w-3/4 bg-slate-200 rounded"></div>
        <div className="space-y-2">
          <div className="h-12 bg-slate-200 rounded-xl"></div>
          <div className="h-12 bg-slate-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (error || !technique) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-center my-4">
        <AlertCircle size={28} className="text-rose-600 mx-auto mb-1.5" />
        <h3 className="text-sm font-bold text-rose-900">Materi Tidak Ditemukan</h3>
        <p className="text-xs text-rose-700 mt-0.5">{error || 'Panduan tidak tersedia di database.'}</p>
        <Link
          to="/techniques"
          className="mt-3 inline-flex items-center gap-1 bg-rose-600 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold hover:bg-rose-700 active:scale-95 transition-all"
        >
          <ChevronLeft size={14} />
          Kembali ke Drill
        </Link>
      </div>
    );
  }

  // Normalisasi kolom steps agar aman dibaca baik berupa array atau JSON string
  const stepsArray = Array.isArray(technique.steps)
    ? technique.steps
    : typeof technique.steps === 'string'
    ? JSON.parse(technique.steps || '[]')
    : [];

  // Konversi label tingkat kesulitan ke bahasa Indonesia
  const getDifficultyLabel = (diff) => {
    switch (diff?.toLowerCase()) {
      case 'beginner':
        return 'Dasar';
      case 'intermediate':
        return 'Menengah';
      case 'advanced':
        return 'Mahir';
      default:
        return diff || 'Umum';
    }
  };

  const imageList = parseImageList(technique, '/images/placeholder-technique.svg');
  const currentImage = imageList[activeImageIndex] || imageList[0];
  const embedUrl = getYouTubeEmbedUrl(technique.video_url);

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev === 0 ? imageList.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev === imageList.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="space-y-4 pb-4">
      {/* Baris tombol kembali serta kontrol Edit dan Hapus drill */}
      <div className="flex items-center justify-between gap-2">
        <Link
          to="/techniques"
          className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-2xs hover:bg-slate-50 active:scale-95 transition-all"
        >
          <ChevronLeft size={15} strokeWidth={2.5} />
          Daftar Drill
        </Link>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsEditOpen(true)}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 bg-white border border-slate-200 px-2.5 py-1.5 rounded-xl shadow-2xs hover:bg-slate-50 active:scale-95 transition-all"
            aria-label="Edit drill"
          >
            <Pencil size={13} />
            <span>Edit</span>
          </button>
          <button
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 bg-white border border-rose-200 px-2.5 py-1.5 rounded-xl shadow-2xs hover:bg-rose-50 active:scale-95 transition-all"
            aria-label="Hapus drill"
          >
            <Trash2 size={13} />
            <span>Hapus</span>
          </button>
        </div>
      </div>

      {confirmDelete && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3.5 space-y-2.5">
          <p className="text-xs font-bold text-rose-900">
            Hapus materi "{technique.name}" secara permanen?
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
              onClick={handleDeleteTechnique}
              disabled={deleting}
              className="flex-1 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 disabled:opacity-60"
            >
              {deleting ? 'Menghapus...' : 'Ya, Hapus'}
            </button>
          </div>
        </div>
      )}

      {/* Galeri multi-gambar ilustrasi teknik dengan thumbnail klik */}
      <div className="space-y-2">
        <div className="relative w-full aspect-[16/9] bg-slate-900 rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
          <img
            src={currentImage}
            alt={technique.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = '/images/placeholder-technique.svg';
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
              <span className="absolute bottom-2 right-2.5 bg-slate-900/75 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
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
                className={`w-16 h-11 rounded-xl bg-slate-900 border overflow-hidden shrink-0 transition-all ${
                  activeImageIndex === idx
                    ? 'border-emerald-600 ring-2 ring-emerald-500/30'
                    : 'border-slate-200 opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={imgUrl}
                  alt={`${technique.name} ${idx + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = '/images/placeholder-technique.svg';
                  }}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Kartu judul, kategori, tingkat kesulitan, dan deskripsi */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-2">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
            {technique.category}
          </span>
          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
            Level {getDifficultyLabel(technique.difficulty)}
          </span>
        </div>

        <h2 className="text-base font-extrabold text-slate-900 tracking-tight leading-snug">
          {technique.name}
        </h2>

        <p className="text-xs text-slate-600 leading-relaxed pt-0.5">
          {technique.description}
        </p>
      </div>

      {/* Section Video Tutorial dengan embed YouTube responsif atau tautan eksternal */}
      {technique.video_url && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wider">
              <PlayCircle size={15} className="text-emerald-700" />
              <span>Video Tutorial</span>
            </h3>
          </div>

          {embedUrl ? (
            <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
              <iframe
                src={embedUrl}
                title={`Video Tutorial ${technique.name}`}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : null}

          <a
            href={technique.video_url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-3 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-slate-800 active:scale-[0.98] transition-all"
          >
            <ExternalLink size={14} />
            <span>Buka Video di Tab Baru</span>
          </a>
        </div>
      )}

      {/* Daftar langkah pelaksanaan teknik berurutan secara vertikal */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Urutan Gerakan ({stepsArray.length} Langkah)
        </h3>

        <div className="relative pl-5 space-y-3.5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
          {stepsArray.map((step, index) => (
            <div key={index} className="relative">
              <span className="absolute -left-5 top-0 w-4 h-4 rounded-full bg-slate-900 text-white font-extrabold text-[10px] flex items-center justify-center ring-3 ring-white">
                {index + 1}
              </span>
              <p className="text-xs text-slate-800 leading-relaxed font-medium pl-1">
                {step}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Kotak catatan kunci dari pelatih jika tersedia */}
      {technique.key_tips && (
        <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-3.5 shadow-2xs">
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 bg-amber-500 text-white rounded-xl shrink-0 mt-0.5">
              <Lightbulb size={16} />
            </div>
            <div>
              <h4 className="text-[11px] font-bold text-amber-950 uppercase tracking-wider mb-0.5">
                Catatan Pelatih
              </h4>
              <p className="text-xs text-amber-900 leading-relaxed font-medium">
                {technique.key_tips}
              </p>
            </div>
          </div>
        </div>
      )}

      <TechniqueFormModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSuccess={loadDetail}
        initialData={technique}
      />
    </div>
  );
};
