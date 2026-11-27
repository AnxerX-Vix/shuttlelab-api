import { useState, useEffect } from 'react';
import { X, Plus, Trash2, AlertCircle } from 'lucide-react';
import { createTechnique, updateTechnique } from '../api/apiClient';
import { parseImageList } from '../utils/mediaHelper';

export const TechniqueFormModal = ({ isOpen, onClose, onSuccess, initialData = null }) => {
  const isEdit = Boolean(initialData?.id);

  const [form, setForm] = useState({
    name: '',
    category: 'Footwork',
    difficulty: 'Beginner',
    description: '',
    video_url: '',
    key_tips: '',
  });
  const [images, setImages] = useState(['']);
  const [steps, setSteps] = useState(['']);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Isi form saat modal dibuka untuk mode tambah atau edit
  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (initialData) {
      setForm({
        name: initialData.name || '',
        category: initialData.category || 'Footwork',
        difficulty: initialData.difficulty || 'Beginner',
        description: initialData.description || '',
        video_url: initialData.video_url || '',
        key_tips: initialData.key_tips || '',
      });
      const existingImages = parseImageList(initialData, '');
      setImages(existingImages.length > 0 ? existingImages : ['']);

      let existingSteps = [];
      if (Array.isArray(initialData.steps)) {
        existingSteps = initialData.steps.filter(Boolean);
      } else if (typeof initialData.steps === 'string') {
        try {
          const parsed = JSON.parse(initialData.steps || '[]');
          if (Array.isArray(parsed)) existingSteps = parsed.filter(Boolean);
        } catch {
          existingSteps = [];
        }
      }
      setSteps(existingSteps.length > 0 ? existingSteps : ['']);
    } else {
      setForm({
        name: '',
        category: 'Footwork',
        difficulty: 'Beginner',
        description: '',
        video_url: '',
        key_tips: '',
      });
      setImages(['']);
      setSteps(['']);
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // Kelola daftar URL multi-gambar drill teknik
  const handleImageChange = (index, value) => {
    setImages((prev) => prev.map((img, i) => (i === index ? value : img)));
  };

  const addImageInput = () => setImages((prev) => [...prev, '']);
  const removeImageInput = (index) => {
    setImages((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : ['']));
  };

  // Kelola daftar urutan langkah gerakan drill
  const handleStepChange = (index, value) => {
    setSteps((prev) => prev.map((step, i) => (i === index ? value : step)));
  };

  const addStepInput = () => setSteps((prev) => [...prev, '']);
  const removeStepInput = (index) => {
    setSteps((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : ['']));
  };

  // Validasi dan simpan materi drill ke API backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.category.trim() || !form.description.trim()) {
      setError('Nama, kategori, dan deskripsi drill wajib diisi.');
      return;
    }

    const cleanImages = images.map((url) => url.trim()).filter(Boolean);
    const cleanSteps = steps.map((s) => s.trim()).filter(Boolean);

    const payload = {
      name: form.name.trim(),
      category: form.category.trim(),
      difficulty: form.difficulty,
      description: form.description.trim(),
      video_url: form.video_url.trim() || null,
      key_tips: form.key_tips.trim() || null,
      images: cleanImages,
      image_url: cleanImages[0] || null,
      steps: cleanSteps,
    };

    setSubmitting(true);
    setError(null);
    try {
      if (isEdit) {
        await updateTechnique(initialData.id, payload);
      } else {
        await createTechnique(payload);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Gagal menyimpan data drill.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] max-w-md mx-auto bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center">
      <div className="bg-white w-full max-h-[90vh] rounded-t-3xl sm:rounded-2xl border border-slate-200 flex flex-col shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
          <h3 className="text-sm font-extrabold text-slate-900">
            {isEdit ? 'Edit Drill Teknik' : 'Tambah Drill Baru'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
            aria-label="Tutup"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3 overflow-y-auto flex-1">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-3 py-2 rounded-xl flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">
              Nama Teknik / Drill *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => handleFieldChange('name', e.target.value)}
              placeholder="Split Step & Footwork Siap"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Kategori *
              </label>
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => handleFieldChange('category', e.target.value)}
                placeholder="Footwork / Stroke"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Tingkat Kesulitan *
              </label>
              <select
                value={form.difficulty}
                onChange={(e) => handleFieldChange('difficulty', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-medium focus:outline-none focus:border-emerald-600"
              >
                <option value="Beginner">Beginner (Dasar)</option>
                <option value="Intermediate">Intermediate (Menengah)</option>
                <option value="Advanced">Advanced (Mahir)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">
              Deskripsi Singkat *
            </label>
            <textarea
              rows={2}
              required
              value={form.description}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              placeholder="Jelaskan fungsi gerakan ini saat reli berlangsung..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">
              Link Video Tutorial (YouTube / URL)
            </label>
            <input
              type="url"
              value={form.video_url}
              onChange={(e) => handleFieldChange('video_url', e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-emerald-600"
            />
          </div>

          {/* Input dinamis multi-gambar untuk ilustrasi gerakan */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-600">
                URL Gambar Ilustrasi (bisa lebih dari 1)
              </label>
              <button
                type="button"
                onClick={addImageInput}
                className="text-[11px] font-bold text-emerald-700 inline-flex items-center gap-0.5 hover:underline"
              >
                <Plus size={12} />
                Tambah URL
              </button>
            </div>
            <div className="space-y-1.5">
              {images.map((url, index) => (
                <div key={index} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => handleImageChange(index, e.target.value)}
                    placeholder={index === 0 ? '/images/split-step.png atau https://...' : `URL gambar ${index + 1}`}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-medium focus:outline-none focus:border-emerald-600"
                  />
                  <button
                    type="button"
                    onClick={() => removeImageInput(index)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                    aria-label="Hapus URL gambar"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Input dinamis daftar langkah gerakan berurutan */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-600">
                Urutan Langkah Gerakan
              </label>
              <button
                type="button"
                onClick={addStepInput}
                className="text-[11px] font-bold text-emerald-700 inline-flex items-center gap-0.5 hover:underline"
              >
                <Plus size={12} />
                Tambah Langkah
              </button>
            </div>
            <div className="space-y-1.5">
              {steps.map((step, index) => (
                <div key={index} className="flex items-center gap-1.5">
                  <span className="text-[10px] font-extrabold text-slate-400 w-4 text-center">
                    {index + 1}.
                  </span>
                  <input
                    type="text"
                    value={step}
                    onChange={(e) => handleStepChange(index, e.target.value)}
                    placeholder={`Langkah ${index + 1}`}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-medium focus:outline-none focus:border-emerald-600"
                  />
                  <button
                    type="button"
                    onClick={() => removeStepInput(index)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                    aria-label="Hapus langkah"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">
              Catatan Pelatih
            </label>
            <textarea
              rows={2}
              value={form.key_tips}
              onChange={(e) => handleFieldChange('key_tips', e.target.value)}
              placeholder="Tips penting agar gerakan tepat dan aman dari cedera..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div className="pt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 disabled:opacity-60"
            >
              {submitting ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Drill'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
