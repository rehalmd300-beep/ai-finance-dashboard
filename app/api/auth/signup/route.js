import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import jwt from 'jsonwebtoken';
import { sendAuthEmail } from '@/lib/email';

export async function POST(req) {
  try {
    await dbConnect();
    const { name, email, password } = await req.json();

    const userExists = await User.findOne({ email });
    if (userExists) {
      return Response.json({ success: false, error: 'User already exists', details: 'An account with this email is already registered.' }, {
        status: 400,
      });
    }

    // Role will be defaulted by schema to 'Other' initially
    const user = await User.create({ name, email, password });

    // Create user token
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'fallback_secret', {
      expiresIn: process.env.JWT_EXPIRE || '30d',
    });

    // Send signup welcome email
    try {
      await sendAuthEmail({
        to: user.email,
        subject: 'Welcome to Smart Finance AI!',
        html: `
        <div style="font-family: 'Inter', Arial, sans-serif; background-color: #fdf2f8; padding: 40px 20px; text-align: center; border-radius: 12px; max-width: 500px; margin: auto;">
          <h1 style="color: #be185d; font-size: 28px; margin-bottom: 10px;">Welcome to Smart Finance AI 🚀</h1>
          <p style="color: #9d174d; font-size: 16px; margin-bottom: 25px; line-height: 1.5;">Hello <b>${user.name}</b>, we are thrilled to have you onboard! Get ready to take complete control over your personal finances.</p>
          <div style="background-color: white; padding: 25px; border-radius: 8px; text-align: left; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
            <h3 style="color: #831843; font-size: 16px; margin-top: 0;">Next Steps:</h3>
            <ul style="color: #9d174d; font-size: 15px; padding-left: 20px; margin-bottom: 0;">
              <li style="margin-bottom: 10px;">Select your <b>Custom Profile</b> (Employee, Student, etc.)</li>
              <li style="margin-bottom: 10px;">Add your first <b>Income & Expenses</b></li>
              <li>Let our <b>AI</b> predict your upcoming trends</li>
            </ul>
          </div>
          <br>
          <a href="http://localhost:3000/login" style="display: inline-block; background-color: #db2777; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; margin-top: 10px; box-shadow: 0 4px 6px -1px rgba(219, 39, 119, 0.4);">Go to Dashboard</a>
        </div>
        `
      });
    } catch (emailError) {
      console.error('Failed to send signup email, continuing anyway.', emailError);
    }

    return Response.json({ success: true, token, user: { id: user._id, name: user.name, role: user.role } }, {
      status: 201,
    });
  } catch (error) {
    console.error("FULL ERROR:", error);
    return Response.json({ success: false, error: 'Signup failed', details: error.message }, {
      status: 500,
    });
  }
}
