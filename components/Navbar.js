"use client";

import Link from 'next/link';
import { useCartStore } from '@/store/cartStore';

export default function Navbar() {
  const items = useCartStore((state) => state.items);
  const cartItemCount = items.reduce((total, item) => total + item.quantity, 0);

  return (
    <nav className="sticky top-0 z-50 bg-[var(--bg-cream)] border-b-[var(--border-thick)] shadow-[var(--shadow-hard)] py-4 px-8 flex justify-between items-center">
      <div className="flex items-center space-x-8">
        <Link href="/" className="text-3xl tracking-wider text-[var(--ink-black)] hover:text-[var(--action-red)] transition-colors" style={{ fontFamily: 'var(--font-bangers)' }}>
          PANEL PRESS
        </Link>
        <div className="hidden md:flex space-x-6 text-xl" style={{ fontFamily: 'var(--font-permanent-marker)' }}>
          <Link href="/products" className="hover:text-[var(--sky-blue)] transition-colors">
            COMICS
          </Link>
          <Link href="/#about" className="hover:text-[var(--panel-yellow)] transition-colors">
            HQ
          </Link>
        </div>
      </div>

      <div className="flex items-center space-x-6" style={{ fontFamily: 'var(--font-permanent-marker)' }}>
        <Link href="/login" className="text-lg hover:text-[var(--action-red)] transition-colors hidden sm:block">
          LOGIN
        </Link>
        <Link href="/checkout" className="relative flex items-center bg-[var(--panel-yellow)] border-[var(--border-med)] px-4 py-2 hover:-translate-y-1 hover:shadow-[4px_4px_0px_var(--ink-black)] transition-all">
          <span className="text-xl">CART</span>
          {cartItemCount > 0 && (
            <span className="absolute -top-3 -right-3 bg-[var(--action-red)] text-white text-sm w-7 h-7 flex items-center justify-center rounded-full border-2 border-[var(--ink-black)] font-bold" style={{ fontFamily: 'var(--font-comic-neue)' }}>
              {cartItemCount}
            </span>
          )}
        </Link>
      </div>
    </nav>
  );
}
