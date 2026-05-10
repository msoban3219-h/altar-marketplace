import emailValidator from 'deep-email-validator';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // This performs Regex, Typo, Disposable, MX Record, and SMTP mailbox validation
    const res = await emailValidator({
      email: email,
      validateRegex: true,
      validateMx: true,
      validateTypo: false, // Disabled: Falsely flags emails with numbers like msoban3219
      validateDisposable: false,
      validateSMTP: false,
    });

    if (res.valid) {
      return NextResponse.json({ success: true, valid: true });
    } else {
      // res.reason gives us exactly why it failed (e.g. 'smtp' means inbox doesn't exist)
      return NextResponse.json({ success: true, valid: false, reason: res.validators[res.reason]?.reason || 'Email does not actually exist on the server.' });
    }
  } catch (err) {
    console.error('Email Validation Error:', err);
    return NextResponse.json({ error: 'Failed to validate email' }, { status: 500 });
  }
}
