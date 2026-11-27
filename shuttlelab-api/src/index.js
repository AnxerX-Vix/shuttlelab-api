import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import categoryRoutes from './routes/categoryRoutes.js';
import gearRoutes from './routes/gearRoutes.js';
import techniqueRoutes from './routes/techniqueRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Aktifkan CORS agar frontend Vercel bisa mengakses API
app.use(cors());
// Parse payload JSON dari body request masuk
app.use(express.json());

// Endpoint pengecekan status server API
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'ShuttleLab API is running' });
});

// Daftarkan rute utama resource katalog dan teknik
app.use('/api/categories', categoryRoutes);
app.use('/api/gears', gearRoutes);
app.use('/api/techniques', techniqueRoutes);

// Tangani rute yang tidak terdaftar dengan status 404
app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint tidak ditemukan' });
});

// Middleware penangkap error global agar server tetap stabil
app.use((err, req, res, next) => {
  res.status(500).json({ message: err.message || 'Terjadi kesalahan pada server' });
});

// Jalankan server lokal hanya jika tidak di lingkungan Vercel
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server ShuttleLab API berjalan di port ${PORT}`);
  });
}

export default app;
