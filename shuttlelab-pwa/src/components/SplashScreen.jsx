// Tampilan pembuka saat aplikasi pertama kali dimuat
export const SplashScreen = () => {
  return (
    <div className="fixed inset-0 z-[100] max-w-md mx-auto bg-[#0F172A] text-white flex flex-col items-center justify-center px-6 select-none">
      {/* Emblem logo kok badminton dengan aksen hijau lapangan */}
      <div className="w-20 h-20 rounded-3xl bg-[#059669] flex items-center justify-center shadow-[0_0_32px_rgba(5,150,105,0.4)] mb-4">
        <svg viewBox="0 0 100 100" className="w-12 h-12">
          <path
            d="M50 18 L28 56 L72 56 Z"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <line x1="40" y1="35" x2="60" y2="35" stroke="#FFFFFF" strokeWidth="3.5" />
          <line x1="34" y1="46" x2="66" y2="46" stroke="#FFFFFF" strokeWidth="3.5" />
          <path d="M28 56 C28 78 72 78 72 56 Z" fill="#FACC15" />
        </svg>
      </div>

      <h1 className="text-2xl font-black tracking-tight text-white">ShuttleLab</h1>
      <p className="text-xs text-slate-400 font-medium mt-1">
        Direktori Gear & Drill Badminton
      </p>

      {/* Animasi loading bar halus selama splash aktif */}
      <div className="w-40 h-1.5 bg-slate-800 rounded-full overflow-hidden mt-6">
        <div className="h-full bg-[#059669] rounded-full animate-[splash-bar_1.4s_ease-in-out_forwards]" />
      </div>

      <style>{`
        @keyframes splash-bar {
          0% { width: 10%; }
          60% { width: 75%; }
          100% { width: 100%; }
        }
      `}</style>
    </div>
  );
};
