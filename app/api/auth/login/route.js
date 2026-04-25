import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import jwt from 'jsonwebtoken';
import { sendEmail } from '@/lib/email';

export async function POST(req) {
  try {
    await dbConnect();
    const { email, password } = await req.json();

    if (!email || !password) {
      return Response.json({ success: false, error: 'Incomplete information', details: 'Please provide both email and password.' }, {
        status: 400,
      });
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return Response.json({ success: false, error: 'Authentication failed', details: 'Invalid email or password.' }, {
        status: 401,
      });
    }

    if (user.faceRecognitionEnabled) {
      // Security check: If enabled but data missing, force disable and log warning
      if (!user.faceEmbeddings || !Array.isArray(user.faceEmbeddings) || user.faceEmbeddings.length === 0) {
        console.warn(`[SECURITY] User ${user.email} has faceRecognitionEnabled but NO embeddings. Force disabling.`);
        user.faceRecognitionEnabled = false;
        await user.save();
        // Continue to regular login below if we just disabled it
      } else {
        return Response.json({
          success: true,
          requiresFaceScan: true,
          tempId: user._id,
          faceEmbeddings: user.faceEmbeddings,
        }, {
          status: 200,
        });
      }
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'fallback_secret', {
      expiresIn: process.env.JWT_EXPIRE || '30d',
    });

    // Send login notification email
    try {
      await sendEmail({
        to: user.email,
        subject: 'Login Alert - Finco App',
        html: `
        <div style="font-family: 'Inter', Arial, sans-serif; background-color: #d8b4fe; padding: 40px 20px; text-align: left; border-radius: 12px; max-width: 500px; margin: auto;">
          <div style="background-color: white; padding: 30px; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
            <h2 style="color: #4c1d95; font-size: 20px; margin-bottom: 15px; border-bottom: 2px solid #f3e8ff; padding-bottom: 10px;">New Login Detected ✨</h2>
            <p style="color: #5b21b6; font-size: 16px; margin-bottom: 15px;">Hello <b>${user.name}</b>,</p>
            <p style="color: #6b21a8; font-size: 15px; margin-bottom: 20px; line-height: 1.5;">You have successfully logged into your Smart Finance AI account.</p>
            <div style="background-color: #f3e8ff; padding: 15px; border-radius: 6px; font-size: 13px; color: #7e22ce; margin-bottom: 20px;">
              <i>If this wasn't you, please reset your password immediately to secure your account.</i>
            </div>
            <a href="http://localhost:3000/reset-password" style="display: inline-block; background-color: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px;">Reset Password</a>
          </div>
        </div>
        `
      });
    } catch (emailError) {
      console.error('Failed to send login email, continuing anyway.', emailError);
    }

    return Response.json({ success: true, token, user: { id: user._id, name: user.name, role: user.role } }, {
      status: 200,
    });
  } catch (error) {
    console.error("FULL ERROR:", error);
    return Response.json({ success: false, error: 'Login engine error', details: error.message }, {
      status: 500,
    });
  }
}
