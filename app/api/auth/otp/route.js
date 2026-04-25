import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { sendAuthEmail } from '@/lib/email';
import crypto from 'crypto';

export async function POST(req) {
  try {
    await dbConnect();
    const { tempId } = await req.json();

    if (!tempId) {
      return Response.json({ success: false, error: 'User ID is required' }, { status: 400 });
    }

    const user = await User.findById(tempId);
    if (!user) {
      return Response.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Set OTP and expiry (10 minutes)
    user.loginOtp = otp;
    user.loginOtpExpire = Date.now() + 10 * 60 * 1000;
    await user.save();

    // Send Email
    try {
      await sendAuthEmail({
        to: user.email,
        subject: 'Your Finco Login OTP',
        html: `
        <div style="font-family: 'Inter', Arial, sans-serif; background-color: #f3f4f6; padding: 40px 20px; border-radius: 12px; max-width: 500px; margin: auto;">
          <div style="background-color: white; padding: 30px; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); text-align: center;">
            <h2 style="color: #4f46e5; margin-bottom: 20px;">Verification Code</h2>
            <p style="color: #4b5563; font-size: 16px; margin-bottom: 30px;">Use the code below to complete your login. It expires in 10 minutes.</p>
            <div style="background-color: #f8fafc; border: 2px dashed #e2e8f0; padding: 15px; font-size: 32px; font-weight: bold; color: #1e293b; letter-spacing: 5px; border-radius: 8px; margin-bottom: 30px;">
              ${otp}
            </div>
            <p style="color: #9ca3af; font-size: 14px;">If you didn't request this code, please ignore this email.</p>
          </div>
        </div>
        `
      });
    } catch (emailError) {
      console.error('OTP Email error:', emailError);
      return Response.json({ success: false, error: 'Failed to send OTP email' }, { status: 500 });
    }

    return Response.json({ success: true, message: 'OTP sent successfully' });
  } catch (error) {
    console.error('OTP Route error:', error);
    return Response.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
