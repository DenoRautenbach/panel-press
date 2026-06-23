import { NextResponse } from 'next/server';
import { generatePayFastSignature } from '@/lib/payfast';

export async function POST(req) {
  try {
    // PayFast ITN sends data as application/x-www-form-urlencoded
    const formData = await req.formData();
    const data = Object.fromEntries(formData.entries());

    // 1. Validate signature
    const signature = data.signature;
    const passphrase = process.env.PAYFAST_PASSPHRASE || 'jt7NOE43FZPn';
    const expectedSignature = generatePayFastSignature(data, passphrase);

    if (signature !== expectedSignature) {
      console.error('Invalid PayFast ITN signature');
      return new NextResponse('Invalid signature', { status: 400 });
    }

    // 2. Verify payment status
    if (data.payment_status === 'COMPLETE') {
      // Payment is successful! 
      // Update order status in your database using data.m_payment_id
      console.log('Payment successful for order:', data.m_payment_id);
    } else {
      console.log('Payment status:', data.payment_status);
    }

    // PayFast requires a 200 OK response, otherwise it will retry
    return new NextResponse('OK', { status: 200 });
  } catch (error) {
    console.error('PayFast Webhook Error:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
