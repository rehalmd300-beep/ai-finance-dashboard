import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import jwt from 'jsonwebtoken';

const protect = (req) => {
  let token;
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer')) token = authHeader.split(' ')[1];
  if (!token) throw new Error('Not authorized');
  return jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
};

export async function POST(req) {
  try {
    await dbConnect();
    const decoded = protect(req);
    
    const { role } = await req.json();

    if (!['Employee', 'Homemaker', 'Student', 'Freelancer / Self-Employed', 'Other'].includes(role)) {
       return new Response(JSON.stringify({ success: false, error: 'Invalid role selected' }), { status: 400 });
    }

    const user = await User.findById(decoded.id);
    if (!user) return new Response(JSON.stringify({ success: false, error: 'User not found' }), { status: 404 });

    user.role = role;
    await user.save();

    // Create a new token with the updated role
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'fallback_secret', {
      expiresIn: process.env.JWT_EXPIRE || '30d',
    });

    return new Response(JSON.stringify({ success: true, token, user: { id: user._id, name: user.name, role: user.role } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
