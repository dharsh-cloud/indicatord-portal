import nodemailer from 'nodemailer';
import Settings from '../models/Settings.js';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendEmail = async (to, subject, text, html) => {
  try {
    const settings = await Settings.findOne();
    if (settings && !settings.emailNotifications) {
      console.log('Email notifications are disabled in settings.');
      return;
    }

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"Innovation Portal" <noreply@innovationportal.com>',
      to,
      subject,
      text,
      html,
    });

    console.log('Message sent: %s', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

export const sendSubmissionNotification = async (adminEmail, studentName, projectTitle) => {
  const subject = `New Submission: ${projectTitle}`;
  const text = `A new project "${projectTitle}" has been submitted by ${studentName}. Please review it in the admin dashboard.`;
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
      <h2 style="color: #6366f1;">New Project Submission</h2>
      <p>A new project has been submitted for review.</p>
      <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Project Title:</strong> ${projectTitle}</p>
        <p><strong>Submitted by:</strong> ${studentName}</p>
      </div>
      <p>Please log in to the admin dashboard to review this submission.</p>
      <a href="${process.env.APP_URL}/admin" style="display: inline-block; background-color: #6366f1; color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none; font-weight: bold;">Go to Dashboard</a>
    </div>
  `;

  return sendEmail(adminEmail, subject, text, html);
};
