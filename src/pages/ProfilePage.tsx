import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Layers, LogOut, Package, RotateCcw, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { EmptyState } from '../components/EmptyState';

export function ProfilePage() {
  const { user, signOut } = useAuth();
  const { orders, wishlist, wardrobe, returns } = useStore();
  const navigate = useNavigate();

  if (!user) {
    return (
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-24">
        <EmptyState
          title="Sign in to view your profile"
          description="Access your saved wardrobe pieces, order history, returns, and coordinated occasion rooms."
          actionLabel="Sign In"
          actionTo="/login"
        />
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-[#1A1918]/10 dark:border-[#F3F2EE]/10 pb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.12em] text-[#5F5C56] dark:text-[#A9A59E]">
            Member since {user.memberSince} · via {user.authProvider}
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-medium text-[#1A1918] dark:text-[#F3F2EE]">
            {user.name}
          </h1>
          <p className="mt-1 text-sm text-[#5F5C56] dark:text-[#A9A59E]">
            {user.email || user.phone}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            signOut();
            navigate('/');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#1A1918]/25 dark:border-[#F3F2EE]/25 hover:border-[#A62639] hover:text-[#A62639] transition-colors self-start cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign out
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Orders', value: orders.length, to: '/orders' },
          { label: 'Wardrobe Items', value: wardrobe.length, to: '/wardrobe' },
          { label: 'Wishlist Saved', value: wishlist.length, to: '/wishlist' },
          { label: 'Returns / Exchanges', value: returns.length, to: '/returns' },
        ].map((stat) => (
          <Link
            key={stat.label}
            to={stat.to}
            className="border border-[#1A1918]/12 dark:border-[#F3F2EE]/12 p-5 bg-[#FFFFFF] dark:bg-[#1A1A18] hover:border-[#A62639] dark:hover:border-[#D94F62] transition-colors"
          >
            <p className="font-mono text-3xl tabular-nums text-[#1A1918] dark:text-[#F3F2EE]">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-[#5F5C56] dark:text-[#A9A59E]">{stat.label}</p>
          </Link>
        ))}
      </div>

      {/* Quick Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { title: 'Wardrobe Match', desc: 'Upload clothes you own for outfit pairings and duplicate warnings.', to: '/wardrobe', icon: Layers },
          { title: 'Occasion Room (3D)', desc: 'Coordinate palettes and vote on festive looks with friends.', to: '/occasion-room', icon: Users },
          { title: 'Orders & Tracking', desc: 'Review receipts and live shipment milestones.', to: '/orders', icon: Package },
          { title: 'Returns & Exchanges', desc: 'Schedule a doorstep pickup or swap sizes effortlessly.', to: '/returns', icon: RotateCcw },
        ].map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.title}
              to={link.to}
              className="flex items-start gap-4 p-5 border border-[#1A1918]/10 dark:border-[#F3F2EE]/10 hover:border-[#A62639] transition-colors"
            >
              <Icon className="w-5 h-5 shrink-0 text-[#A62639] dark:text-[#D94F62] mt-0.5" />
              <div>
                <h2 className="font-medium text-sm text-[#1A1918] dark:text-[#F3F2EE]">{link.title}</h2>
                <p className="mt-1 text-xs text-[#5F5C56] dark:text-[#A9A59E]">{link.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
