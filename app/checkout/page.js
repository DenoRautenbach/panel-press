"use client";

import { useCartStore } from '@/store/cartStore';
import { useState } from 'react';

export default function CheckoutPage() {
  const { items, total } = useCartStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleCheckout = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Request PayFast payload from our API
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, total }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Checkout failed');
      }

      // Dynamically create a form and submit it to PayFast
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = data.url;

      for (const key in data.paymentData) {
        if (data.paymentData.hasOwnProperty(key)) {
          const hiddenField = document.createElement('input');
          hiddenField.type = 'hidden';
          hiddenField.name = key;
          hiddenField.value = data.paymentData[key];
          form.appendChild(hiddenField);
        }
      }

      document.body.appendChild(form);
      form.submit();
      
    } catch (err) {
      console.error(err);
      setError(err.message);
      setIsLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto p-8 text-center">
        <h1 className="text-3xl font-bold mb-4">Checkout</h1>
        <p className="text-gray-600">Your cart is empty. Add some comics before checking out.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>
      
      <div className="grid md:grid-cols-2 gap-8">
        {/* Cart Summary */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item._id} className="flex justify-between border-b pb-2">
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                </div>
                <p className="font-medium">R {(item.price * item.quantity).toFixed(2)}</p>
              </div>
            ))}
            <div className="flex justify-between pt-4 font-bold text-lg">
              <p>Total</p>
              <p>R {total.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Payment Action */}
        <div className="bg-gray-50 p-6 rounded-lg shadow flex flex-col justify-center items-center text-center">
          <h2 className="text-xl font-semibold mb-4">Payment</h2>
          <p className="text-gray-600 mb-6 text-sm">
            You will be redirected securely to PayFast to complete your payment in ZAR.
          </p>
          
          {error && <div className="text-red-500 mb-4">{error}</div>}
          
          <button
            onClick={handleCheckout}
            disabled={isLoading}
            className={`w-full py-3 px-4 rounded-md text-white font-bold transition-colors ${
              isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            {isLoading ? 'Processing...' : 'Pay with PayFast'}
          </button>
          
          <div className="mt-4 flex gap-2 justify-center opacity-70">
            {/* Placeholder for payment method icons */}
            <span className="text-xs bg-gray-200 px-2 py-1 rounded">Visa</span>
            <span className="text-xs bg-gray-200 px-2 py-1 rounded">Mastercard</span>
            <span className="text-xs bg-gray-200 px-2 py-1 rounded">Instant EFT</span>
          </div>
        </div>
      </div>
    </div>
  );
}
