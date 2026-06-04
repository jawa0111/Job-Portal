import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config({ path: '../../.env' });

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.ethereal.email',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export const sendEmail = async (options: EmailOptions): Promise<void> => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'noreply@jobportal.com',
      to: options.to,
      subject: options.subject,
      html: options.html,
    });
    console.log(`📧 Email sent to ${options.to}`);
  } catch (error) {
    console.error('Failed to send email:', error);
    // Don't throw - email failure shouldn't break the flow
  }
};

export const emailTemplates = {
  applicationSubmitted: (jobTitle: string, companyName: string) => ({
    subject: `Application Submitted - ${jobTitle}`,
    html: `
      <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
        <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 30px; border-radius: 16px; text-align: center; margin-bottom: 30px;">
          <h1 style="color: white; margin: 0; font-size: 24px;">Application Submitted! 🎉</h1>
        </div>
        <p style="color: #374151; font-size: 16px; line-height: 1.6;">
          Your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been submitted successfully.
        </p>
        <p style="color: #6b7280; font-size: 14px;">We'll notify you when the recruiter reviews your application.</p>
        <div style="border-top: 1px solid #e5e7eb; margin-top: 30px; padding-top: 20px; color: #9ca3af; font-size: 12px; text-align: center;">
          JobPortal — Your career, simplified.
        </div>
      </div>
    `,
  }),

  applicationStatusChanged: (jobTitle: string, status: string) => ({
    subject: `Application Update - ${jobTitle}`,
    html: `
      <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
        <div style="background: linear-gradient(135deg, ${status === 'ACCEPTED' ? '#10b981, #059669' : status === 'REJECTED' ? '#ef4444, #dc2626' : '#f59e0b, #d97706'}); padding: 30px; border-radius: 16px; text-align: center; margin-bottom: 30px;">
          <h1 style="color: white; margin: 0; font-size: 24px;">Application ${status === 'ACCEPTED' ? 'Accepted! 🎉' : status === 'REJECTED' ? 'Update' : 'Update'}</h1>
        </div>
        <p style="color: #374151; font-size: 16px; line-height: 1.6;">
          Your application for <strong>${jobTitle}</strong> has been updated to: <strong>${status}</strong>
        </p>
        ${status === 'ACCEPTED' ? '<p style="color: #10b981; font-size: 16px;">Congratulations! The recruiter would like to move forward with your application.</p>' : ''}
        <div style="border-top: 1px solid #e5e7eb; margin-top: 30px; padding-top: 20px; color: #9ca3af; font-size: 12px; text-align: center;">
          JobPortal — Your career, simplified.
        </div>
      </div>
    `,
  }),

  newApplicant: (jobTitle: string, candidateName: string) => ({
    subject: `New Applicant for ${jobTitle}`,
    html: `
      <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
        <div style="background: linear-gradient(135deg, #3b82f6, #2563eb); padding: 30px; border-radius: 16px; text-align: center; margin-bottom: 30px;">
          <h1 style="color: white; margin: 0; font-size: 24px;">New Applicant! 📋</h1>
        </div>
        <p style="color: #374151; font-size: 16px; line-height: 1.6;">
          <strong>${candidateName}</strong> has applied for <strong>${jobTitle}</strong>.
        </p>
        <p style="color: #6b7280; font-size: 14px;">Log in to your dashboard to review their application.</p>
        <div style="border-top: 1px solid #e5e7eb; margin-top: 30px; padding-top: 20px; color: #9ca3af; font-size: 12px; text-align: center;">
          JobPortal — Your career, simplified.
        </div>
      </div>
    `,
  }),
};
