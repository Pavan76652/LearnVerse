import { env, isSmtpEnabled } from '../config/env.js';
import { logger } from './logger.js';

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export async function sendEmail(options: SendEmailOptions): Promise<void> {
  if (isSmtpEnabled()) {
    const nodemailer = await import('nodemailer');
    const transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: env.SMTP_USER && env.SMTP_PASS ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    });
    await transporter.sendMail({
      from: env.EMAIL_FROM,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });
    return;
  }

  logger.info(
    { to: options.to, subject: options.subject, preview: options.text.slice(0, 200) },
    'Email sent (dev mode — logged to console)',
  );
}

export async function sendVerificationEmail(email: string, token: string): Promise<void> {
  const link = `${env.WEB_APP_URL}/verify-email?token=${encodeURIComponent(token)}`;
  await sendEmail({
    to: email,
    subject: 'Verify your Learnverse email',
    text: `Verify your email: ${link}`,
    html: `<p>Welcome to Learnverse!</p><p><a href="${link}">Verify your email address</a></p><p>This link expires in 24 hours.</p>`,
  });
}

export async function sendPasswordResetEmail(email: string, token: string): Promise<void> {
  const link = `${env.WEB_APP_URL}/reset-password?token=${encodeURIComponent(token)}`;
  await sendEmail({
    to: email,
    subject: 'Reset your Learnverse password',
    text: `Reset your password: ${link}`,
    html: `<p>Reset your password:</p><p><a href="${link}">Reset password</a></p><p>This link expires in 1 hour. If you did not request this, ignore this email.</p>`,
  });
}
