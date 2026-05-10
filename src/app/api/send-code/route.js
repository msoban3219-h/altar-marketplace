import nodemailer from 'nodemailer';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { email, code } = await req.json();

    if (!email || !code) {
      return NextResponse.json({ error: 'Email and code are required' }, { status: 400 });
    }

    // Ensure the user has configured their SMTP credentials
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return NextResponse.json({ 
        error: 'SMTP Not Configured', 
        message: 'You must add EMAIL_USER and EMAIL_PASS to .env.local to send emails.' 
      }, { status: 500 });
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"Altar Marketplace" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Altar Marketplace - Verification Code',
      text: `Your Altar Marketplace verification code is: ${code}\n\nPlease enter this code to complete your registration.`,
      html: `
        <div style="font-family: sans-serif; max-w-md; margin: auto; padding: 20px; border: 1px solid #333; border-radius: 10px; background-color: #000; color: #fff;">
          <h2 style="color: #4ade80;">Altar Marketplace Registration</h2>
          <p>Thank you for joining. To verify your email address, please use the following code:</p>
          <div style="font-size: 24px; font-weight: bold; letter-spacing: 5px; background: #111; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0; border: 1px solid #4ade8055;">
            ${code}
          </div>
          <p style="font-size: 12px; color: #888;">If you did not request this, please ignore this email.</p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    
    let previewUrl = null;
    if (!process.env.EMAIL_USER) {
      previewUrl = nodemailer.getTestMessageUrl(info);
      console.log('📧 TEST EMAIL SENT! View it here: %s', previewUrl);
    }

    return NextResponse.json({ success: true, previewUrl });
  } catch (err) {
    console.error('Email Send Error:', err);
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 });
  }
}
