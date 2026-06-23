"use client";

import { useCartStore } from '@/store/cartStore';

export default function AddToCartButton({ product }) {
  const addItem = useCartStore((state) => state.addItem);

  const handleAdd = () => {
    addItem(product);
    // Optional: Could trigger a toast notification or sound effect here!
  };

  return (
    <button
      onClick={handleAdd}
      className="mt-4 w-full bg-[var(--action-red)] text-[var(--bg-cream)] border-[var(--border-med)] py-3 px-4 text-2xl hover:-translate-y-1 hover:shadow-[6px_6px_0px_var(--ink-black)] transition-all"
      style={{ fontFamily: 'var(--font-bangers)' }}
    >
      SNAG IT!
    </button>
  );
}
