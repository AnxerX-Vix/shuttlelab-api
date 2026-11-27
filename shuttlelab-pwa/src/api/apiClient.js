import axios from 'axios';

// Ambil URL API backend dari env atau fallback ke localhost
const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

// Instance Axios terpusat mengarah ke URL backend
export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Ambil daftar kategori gear untuk chip filter
export const fetchCategories = async () => {
  const response = await apiClient.get('/categories');
  return response.data;
};

// Ambil katalog gear dengan opsi filter kategori dan pencarian
export const fetchGears = async (params = {}) => {
  const response = await apiClient.get('/gears', { params });
  return response.data;
};

// Ambil detail satu produk gear berdasarkan ID
export const fetchGearById = async (id) => {
  const response = await apiClient.get(`/gears/${id}`);
  return response.data;
};

// Tambah produk gear baru ke database melalui REST API
export const createGear = async (data) => {
  const response = await apiClient.post('/gears', data);
  return response.data;
};

// Perbarui data produk gear berdasarkan ID
export const updateGear = async (id, data) => {
  const response = await apiClient.put(`/gears/${id}`, data);
  return response.data;
};

// Hapus produk gear berdasarkan ID
export const deleteGear = async (id) => {
  const response = await apiClient.delete(`/gears/${id}`);
  return response.data;
};

// Ambil daftar panduan teknik dengan opsi filter level dan kategori
export const fetchTechniques = async (params = {}) => {
  const response = await apiClient.get('/techniques', { params });
  return response.data;
};

// Ambil detail panduan teknik beserta urutan langkahnya
export const fetchTechniqueById = async (id) => {
  const response = await apiClient.get(`/techniques/${id}`);
  return response.data;
};

// Tambah materi drill teknik baru ke database melalui REST API
export const createTechnique = async (data) => {
  const response = await apiClient.post('/techniques', data);
  return response.data;
};

// Perbarui materi drill teknik berdasarkan ID
export const updateTechnique = async (id, data) => {
  const response = await apiClient.put(`/techniques/${id}`, data);
  return response.data;
};

// Hapus materi drill teknik berdasarkan ID
export const deleteTechnique = async (id) => {
  const response = await apiClient.delete(`/techniques/${id}`);
  return response.data;
};
