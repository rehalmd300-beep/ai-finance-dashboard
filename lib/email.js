import nodemailer from 'nodemailer';

/**
 * AUTH MAILER — used for OTP, welcome emails, and password resets.
 * Reads from AUTH_EMAIL / AUTH_PASS environment variables.
 * Falls back to the legacy EMAIL_USER / EMAIL_PASS for backwards compatibility.
 */
const authTransporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.AUTH_EMAIL || process.env.EMAIL_USER,
    pass: process.env.AUTH_PASS  || process.env.EMAIL_PASS,
  },
});

/**
 * SUPPORT MAILER — used exclusively for customer support messages.
 * Reads from SUPPORT_EMAIL / SUPPORT_PASS environment variables.
 */
const supportTransporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SUPPORT_EMAIL,
    pass: process.env.SUPPORT_PASS,
  },
});

/**
 * sendAuthEmail — sends authentication-related emails (OTP, welcome, password reset).
 * @param {object} options – { to, subject, text?, html? }
 */
export const sendAuthEmail = async ({ to, subject, text, html }) => {
  const authUser = process.env.AUTH_EMAIL || process.env.EMAIL_USER;
  const authPass = process.env.AUTH_PASS  || process.env.EMAIL_PASS;

  if (!authUser || !authPass) {
    console.warn('[AUTH MAILER] Credentials not set. Simulating email to:', to);
    console.warn('[AUTH MAILER] Subject:', subject);
    return;
  }

  try {
    const info = await authTransporter.sendMail({
      from: `"Finco Auth" <${authUser}>`,
      to,
      subject,
      text,
      html,
    });
    console.log('[AUTH MAILER] Sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('[AUTH MAILER] Error:', error);
    throw error;
  }
};

/**
 * sendSupportEmail — sends customer support messages to the admin inbox.
 * Always uses the dedicated SUPPORT_EMAIL account.
 * Sets replyTo to the user's email so admins can reply directly.
 * @param {object} options – { name, email, subject, message }
 */
export const sendSupportEmail = async ({ name, email, subject, message }) => {
  if (!process.env.SUPPORT_EMAIL || !process.env.SUPPORT_PASS) {
    console.warn('[SUPPORT MAILER] Credentials not set. Simulating support email from:', email);
    return;
  }

  const adminEmail = process.env.ADMIN_EMAIL || process.env.SUPPORT_EMAIL;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
      <h2 style="color: #be185d;">New Support Request</h2>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Subject:</strong> ${subject}</p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
      <p><strong>Message:</strong></p>
      <p style="white-space: pre-wrap;">${message}</p>
    </div>
  `;

  try {
    const info = await supportTransporter.sendMail({
      from: `"Finco Support" <${process.env.SUPPORT_EMAIL}>`,
      to: adminEmail,
      replyTo: email,
      subject: `Support Request from ${name}: ${subject}`,
      html,
    });
    console.log('[SUPPORT MAILER] Sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('[SUPPORT MAILER] Error:', error);
    throw error;
  }
};

/**
 * sendEmail — legacy alias, routes through the auth transporter.
 * Kept for backwards compatibility with existing call sites.
 * @deprecated Use sendAuthEmail or sendSupportEmail directly.
 */
export const sendEmail = async ({ to, subject, text, html }) => {
  return sendAuthEmail({ to, subject, text, html });
};
