import { useState, useEffect } from 'react';
import { X, Plus, Trash2, AlertCircle } from 'lucide-react';
import { createGear, updateGear } from '../api/apiClient';
import { parseImageList } from '../utils/mediaHelper';

export const GearFormModal = ({ isOpen, onClose, onSuccess, categories = [], initialData = null }) => {
  const isEdit = Boolean(initialData?.id);

  const [form, setForm] = useState({
    name: '',
    brand: '',
    category_id: '',
    model: '',
    price_range: '',
    weight_grip: '',
    balance_point: '',
    shaft_flexibility: '',
    description: '',
  });
  const [images, setImages] = useState(['']);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Isi form otomatis saat modal dibuka dalam mode tambah atau edit
  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (initialData) {
      setForm({
        name: initialData.name || '',
        brand: initialData.brand || '',
        category_id: initialData.category_id ? String(initialData.category_id) : '',
        model: initialData.model || '',
        price_range: initialData.price_range || '',
        weight_grip: initialData.weight_grip || '',
        balance_point: initialData.balance_point || '',
        shaft_flexibility: initialData.shaft_flexibility || '',
        description: initialData.description || '',
      });
      const existingImages = parseImageList(initialData, '');
      setImages(existingImages.length > 0 ? existingImages : ['']);
    } else {
      setForm({
        name: '',
        brand: '',
        category_id: categories[0]?.id ? String(categories[0].id) : '',
        model: '',
        price_range: '',
        weight_grip: '',
        balance_point: '',
        shaft_flexibility: '',
        description: '',
      });
      setImages(['']);
    }
  }, [isOpen, initialData, categories]);

  if (!isOpen) return null;

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // Kelola daftar dinamis URL multi-gambar produk
  const handleImageChange = (index, value) => {
    setImages((prev) => prev.map((img, i) => (i === index ? value : img)));
  };

  const addImageInput = () => {
    setImages((prev) => [...prev, '']);
  };

  const removeImageInput = (index) => {
    setImages((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : ['']));
  };

  // Validasi input lalu kirim payload ke endpoint POST atau PUT
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.brand.trim()) {
      setError('Nama dan brand gear wajib diisi.');
      return;
    }

    const cleanImages = images.map((url) => url.trim()).filter(Boolean);
    const payload = {
      name: form.name.trim(),
      brand: form.brand.trim(),
      category_id: form.category_id ? Number(form.category_id) : null,
      model: form.model.trim() || null,
      price_range: form.price_range.trim() || null,
      weight_grip: form.weight_grip.trim() || null,
      balance_point: form.balance_point.trim() || null,
      shaft_flexibility: form.shaft_flexibility.trim() || null,
      description: form.description.trim() || null,
      images: cleanImages,
      image_url: cleanImages[0] || null,
    };

    setSubmitting(true);
    setError(null);
    try {
      if (isEdit) {
        await updateGear(initialData.id, payload);
      } else {
        await createGear(payload);
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Gagal menyimpan data gear.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] max-w-md mx-auto bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center">
      <div className="bg-white w-full max-h-[90vh] rounded-t-3xl sm:rounded-2xl border border-slate-200 flex flex-col shadow-xl overflow-hidden">
        {/* Header modal dengan tombol tutup */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
          <h3 className="text-sm font-extrabold text-slate-900">
            {isEdit ? 'Edit Gear' : 'Tambah Gear Baru'}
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

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Nama Gear *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                placeholder="Astrox 99 Pro"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Brand *
              </label>
              <input
                type="text"
                required
                value={form.brand}
                onChange={(e) => handleFieldChange('brand', e.target.value)}
                placeholder="Yonex"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Kategori
              </label>
              <select
                value={form.category_id}
                onChange={(e) => handleFieldChange('category_id', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-medium focus:outline-none focus:border-emerald-600"
              >
                <option value="">Pilih kategori</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Seri / Model
              </label>
              <input
                type="text"
                value={form.model}
                onChange={(e) => handleFieldChange('model', e.target.value)}
                placeholder="AX99-P"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Kisaran Harga
              </label>
              <input
                type="text"
                value={form.price_range}
                onChange={(e) => handleFieldChange('price_range', e.target.value)}
                placeholder="Rp 2.750.000"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Berat & Grip
              </label>
              <input
                type="text"
                value={form.weight_grip}
                onChange={(e) => handleFieldChange('weight_grip', e.target.value)}
                placeholder="4U/G5"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Balance Point
              </label>
              <input
                type="text"
                value={form.balance_point}
                onChange={(e) => handleFieldChange('balance_point', e.target.value)}
                placeholder="Head-Heavy (305mm)"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Flex Shaft
              </label>
              <input
                type="text"
                value={form.shaft_flexibility}
                onChange={(e) => handleFieldChange('shaft_flexibility', e.target.value)}
                placeholder="Stiff"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          {/* Input dinamis multi-gambar dengan gambar pertama sebagai cover */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-600">
                URL Gambar Produk (bisa lebih dari 1)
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
                    placeholder={index === 0 ? '/images/astrox-88d.png atau https://...' : `URL gambar ${index + 1}`}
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

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">
              Deskripsi & Karakter
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              placeholder="Jelaskan karakter ayunan dan keunggulan di lapangan..."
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
              {submitting ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Gear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
