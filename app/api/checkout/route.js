import { NextResponse } from 'next/server';
import { generatePayFastSignature } from '@/lib/payfast';

// Use PayFast sandbox URL for development
const PAYFAST_URL = process.env.NODE_ENV === 'production' 
  ? 'https://www.payfast.co.za/eng/process' 
  : 'https://sandbox.payfast.co.za/eng/process';

export async function POST(req) {
  try {
    const body = await req.json();
    const { items, total } = body;

    // Validate the cart items and total (placeholder for server-side verification)
    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    // In a real app, you should re-calculate 'total' by looking up each item's price in your database.
    const calculatedTotal = total; // This is a placeholder.

    // 1. Prepare PayFast Payload
    const paymentData = {
      merchant_id: process.env.PAYFAST_MERCHANT_ID || '10000100', // Default sandbox ID
      merchant_key: process.env.PAYFAST_MERCHANT_KEY || '46f0cd694581a', // Default sandbox key
      return_url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/checkout/success`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/checkout/cancel`,
      notify_url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/payfast-webhook`,
      name_first: 'Test', // Usually from user session
      name_last: 'User',
      email_address: 'test@example.com',
      m_payment_id: `ORDER_${Date.now()}`,
      amount: calculatedTotal.toFixed(2),
      item_name: `Comic Book Order - ${items.length} item(s)`,
    };

    // 2. Generate Signature
    const passphrase = process.env.PAYFAST_PASSPHRASE || 'jt7NOE43FZPn';
    paymentData.signature = generatePayFastSignature(paymentData, passphrase);

    // 3. Return the payload so the frontend can build and submit the form
    return NextResponse.json({
      url: PAYFAST_URL,
      paymentData,
    });
  } catch (error) {
    console.error('Checkout API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
