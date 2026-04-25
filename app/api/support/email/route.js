import { sendSupportEmail } from '@/lib/email';

export async function POST(req) {
  try {
    const { name, email, subject, message } = await req.json();

    if (!name || !email || !subject || !message) {
      return Response.json({ success: false, error: 'All fields are required' }, { status: 400 });
    }

    await sendSupportEmail({ name, email, subject, message });

    return Response.json({ success: true, message: 'Message sent successfully' }, { status: 200 });
  } catch (error) {
    console.error('Support API Error:', error);
    return Response.json({ success: false, error: 'Failed to send message', details: error.message }, { status: 500 });
  }
}
