import { NavLink } from 'react-router-dom';
import { Layers, ArrowLeftRight, Sparkles, Activity, User } from 'lucide-react';
import { useWishlist } from '../hooks/useWishlist';

export const BottomNav = () => {
  // Baca jumlah wishlist untuk ditampilkan di badge tab Profil
  const { wishlist } = useWishlist();

  // Daftar 5 tab navigasi utama aplikasi
  const navItems = [
    { to: '/gears', label: 'Katalog', icon: Layers },
    { to: '/compare', label: 'Bandingkan', icon: ArrowLeftRight },
    { to: '/advisor', label: 'Rekomendasi', icon: Sparkles },
    { to: '/techniques', label: 'Drill', icon: Activity },
    {
      to: '/profile',
      label: 'Profil',
      icon: User,
      badge: wishlist.length > 0 ? wishlist.length : null,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 max-w-md mx-auto bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 shadow-[0_-4px_12px_rgba(0,0,0,0.03)]">
      <div className="grid grid-cols-5 gap-0.5">
        {navItems.map(({ to, label, icon: Icon, badge }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all duration-150 active:scale-95 ${
                isActive
                  ? 'text-emerald-700 font-bold bg-emerald-50/80'
                  : 'text-slate-400 font-medium hover:text-slate-700'
              }`
            }
          >
            <div className="relative">
              <Icon size={18} strokeWidth={2.3} />
              {/* Tampilkan badge angka hanya pada tab yang memiliki nilai numerik */}
              {typeof badge === 'number' && badge > 0 && (
                <span className="absolute -top-1 -right-2 bg-emerald-600 text-white text-[8px] font-extrabold rounded-full h-3.5 min-w-[14px] px-1 flex items-center justify-center shadow-xs">
                  {badge}
                </span>
              )}
            </div>
            <span className="text-[10px] tracking-tight mt-1 leading-none truncate max-w-full">
              {label}
            </span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
