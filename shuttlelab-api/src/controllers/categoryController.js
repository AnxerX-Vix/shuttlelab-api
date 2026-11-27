import { findAllCategories, findCategoryById } from '../models/categoryModel.js';

export const getCategories = async (req, res) => {
  try {
    // Kirim seluruh daftar kategori untuk filter katalog frontend
    const categories = await findAllCategories();
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCategoryDetail = async (req, res) => {
  try {
    // Tangkap ID kategori dari URL dan kirim 404 jika kosong
    const { id } = req.params;
    const category = await findCategoryById(id);
    if (!category) {
      return res.status(404).json({ message: 'Kategori tidak ditemukan' });
    }
    res.status(200).json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
