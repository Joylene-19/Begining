import nodemailer from 'nodemailer';

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    // Initialize with default config, will be updated in sendEmail
    this.transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: 'temp',
        pass: 'temp'
      }
    });
  }

  async sendEmail(to: string, subject: string, html: string): Promise<boolean> {
    try {
      // Get fresh SMTP config to ensure environment variables are loaded
      const SMTP_CONFIG = {
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
          user: process.env.EMAIL_USER || 'your-email@gmail.com',
          pass: process.env.EMAIL_PASS || 'your-app-password'
        }
      };
      
      // Create fresh transporter with current config
      this.transporter = nodemailer.createTransport(SMTP_CONFIG);
      
      // Validate email configuration
      if (!SMTP_CONFIG.auth.user || SMTP_CONFIG.auth.user === 'your-email@gmail.com') {
        console.error('❌ Email not configured. Please set EMAIL_USER in .env file');
        return false;
      }
      
      if (!SMTP_CONFIG.auth.pass || SMTP_CONFIG.auth.pass === 'your-app-password') {
        console.error('❌ Email password not configured. Please set EMAIL_PASS in .env file');
        return false;
      }

      // Validate recipient email
      if (!to || !to.includes('@')) {
        console.error('❌ Invalid recipient email:', to);
        return false;
      }

      console.log(`📧 Sending email to: ${to}`);
      console.log(`📋 Subject: ${subject}`);
      console.log(`🔐 From: ${SMTP_CONFIG.auth.user}`);

      const info = await this.transporter.sendMail({
        from: `NGOConnect Platform <${SMTP_CONFIG.auth.user}>`,
        to,
        subject,
        html
      });

      console.log('✅ Email sent successfully!');
      console.log('📬 Message ID:', info.messageId);
      console.log('🎯 Recipient should receive email in their inbox');
      return true;
    } catch (error) {
      console.error('❌ Email sending failed:');
      console.error('Error details:', error);
      
      // Provide helpful error messages
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (errorMessage.includes('Invalid login')) {
        console.error('💡 Fix: Check your Gmail app password is correct');
        console.error('💡 Generate new app password: https://myaccount.google.com/apppasswords');
      } else if (errorMessage.includes('authentication')) {
        console.error('💡 Fix: Enable 2FA first: https://myaccount.google.com/security');
      }
      
      return false;
    }
  }

  // Volunteer application notification to NGO
  async sendApplicationNotification(
    ngoEmail: string,
    ngoName: string,
    volunteerName: string,
    taskTitle: string,
    motivation: string
  ): Promise<boolean> {
    const subject = `New Volunteer Application for "${taskTitle}"`;
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #0ea5e9, #0284c7); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #0ea5e9; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .motivation { background: white; padding: 20px; border-left: 4px solid #0ea5e9; margin: 20px 0; border-radius: 4px; }
          .footer { text-align: center; margin-top: 30px; color: #64748b; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>New Volunteer Application!</h1>
            <p>Someone wants to help with your task</p>
          </div>
          <div class="content">
            <h2>Hello ${ngoName},</h2>
            <p><strong>${volunteerName}</strong> has applied to volunteer for your task:</p>
            <h3>"${taskTitle}"</h3>
            
            <div class="motivation">
              <h4>Volunteer's Message:</h4>
              <p>${motivation || 'No message provided.'}</p>
            </div>
            
            <p>Please log in to your NGOConnect dashboard to review and approve this application.</p>
            
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/ngo-dashboard" class="button">
              Review Application
            </a>
          </div>
          <div class="footer">
            <p>This email was sent by NGOConnect Platform</p>
            <p>Connecting hearts, creating impact</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(ngoEmail, subject, html);
  }

  // Application status notification to volunteer
  async sendApplicationStatusNotification(
    volunteerEmail: string,
    volunteerName: string,
    taskTitle: string,
    ngoName: string,
    status: 'approved' | 'rejected'
  ): Promise<boolean> {
    const isApproved = status === 'approved';
    const subject = `Your Application ${isApproved ? 'Approved' : 'Not Selected'} - "${taskTitle}"`;
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, ${isApproved ? '#10b981, #059669' : '#ef4444, #dc2626'}); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: ${isApproved ? '#10b981' : '#64748b'}; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .status-badge { display: inline-block; padding: 8px 16px; border-radius: 20px; font-weight: bold; background: ${isApproved ? '#dcfce7; color: #166534' : '#fee2e2; color: #991b1b'}; }
          .footer { text-align: center; margin-top: 30px; color: #64748b; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>${isApproved ? '🎉 Congratulations!' : '📋 Application Update'}</h1>
            <p>Your volunteer application has been ${isApproved ? 'approved' : 'reviewed'}</p>
          </div>
          <div class="content">
            <h2>Hello ${volunteerName},</h2>
            
            <p>Your application for the volunteer task <strong>"${taskTitle}"</strong> with ${ngoName} has been:</p>
            
            <div style="text-align: center; margin: 20px 0;">
              <span class="status-badge">${isApproved ? 'APPROVED' : 'NOT SELECTED'}</span>
            </div>
            
            ${isApproved ? `
              <p>Great news! You've been selected to participate in this volunteer opportunity. Please log in to your dashboard for more details and next steps.</p>
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/volunteer-dashboard" class="button">
                View Dashboard
              </a>
            ` : `
              <p>Thank you for your interest in volunteering. While you weren't selected for this particular opportunity, we encourage you to apply for other volunteer tasks that match your skills and interests.</p>
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/volunteer-dashboard" class="button">
                Find Other Opportunities
              </a>
            `}
          </div>
          <div class="footer">
            <p>This email was sent by NGOConnect Platform</p>
            <p>Connecting hearts, creating impact</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(volunteerEmail, subject, html);
  }

  // Certificate ready notification
  async sendCertificateNotification(
    volunteerEmail: string,
    volunteerName: string,
    taskTitle: string,
    ngoName: string,
    certificateUrl: string
  ): Promise<boolean> {
    const subject = `🏆 Your Volunteer Certificate is Ready - "${taskTitle}"`;
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #f59e0b, #d97706); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #f59e0b; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; font-weight: bold; }
          .certificate-info { background: white; padding: 20px; border: 2px solid #f59e0b; border-radius: 8px; margin: 20px 0; text-align: center; }
          .footer { text-align: center; margin-top: 30px; color: #64748b; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🏆 Certificate Ready!</h1>
            <p>Your volunteer service certificate has been generated</p>
          </div>
          <div class="content">
            <h2>Congratulations ${volunteerName}!</h2>
            
            <p>Your certificate of appreciation for completing the volunteer task <strong>"${taskTitle}"</strong> with ${ngoName} is now ready for download.</p>
            
            <div class="certificate-info">
              <h3>Certificate Details</h3>
              <p><strong>Task:</strong> ${taskTitle}</p>
              <p><strong>Organization:</strong> ${ngoName}</p>
              <p><strong>Completion Date:</strong> ${new Date().toLocaleDateString()}</p>
            </div>
            
            <p>You can download your certificate by clicking the button below:</p>
            
            <a href="${process.env.BACKEND_URL || 'http://localhost:3001'}${certificateUrl}" class="button">
              📄 Download Certificate
            </a>
            
            <p><small>You can also access your certificates anytime from your volunteer dashboard.</small></p>
          </div>
          <div class="footer">
            <p>This email was sent by NGOConnect Platform</p>
            <p>Connecting hearts, creating impact</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(volunteerEmail, subject, html);
  }

  // Task status update notification
  async sendTaskStatusNotification(
    recipientEmail: string,
    recipientName: string,
    taskTitle: string,
    status: string,
    updatedBy: string,
    remarks?: string
  ): Promise<boolean> {
    const subject = `Task Status Update - "${taskTitle}"`;
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #8b5cf6, #7c3aed); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px; }
          .status-update { background: white; padding: 20px; border-left: 4px solid #8b5cf6; margin: 20px 0; border-radius: 4px; }
          .remarks { background: #ede9fe; padding: 15px; border-radius: 6px; margin: 15px 0; }
          .footer { text-align: center; margin-top: 30px; color: #64748b; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📋 Task Update</h1>
            <p>There's been an update to your task</p>
          </div>
          <div class="content">
            <h2>Hello ${recipientName},</h2>
            
            <p>The status of the task <strong>"${taskTitle}"</strong> has been updated.</p>
            
            <div class="status-update">
              <h4>Status Update</h4>
              <p><strong>New Status:</strong> ${status}</p>
              <p><strong>Updated by:</strong> ${updatedBy}</p>
              <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
            </div>
            
            ${remarks ? `
              <div class="remarks">
                <h4>Notes:</h4>
                <p>${remarks}</p>
              </div>
            ` : ''}
            
            <p>You can view the full task details and progress in your dashboard.</p>
          </div>
          <div class="footer">
            <p>This email was sent by NGOConnect Platform</p>
            <p>Connecting hearts, creating impact</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(recipientEmail, subject, html);
  }

  // Contact form notification to admin
  async sendContactNotification(contactData: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<boolean> {
    const subject = `New Contact Form Submission: ${contactData.subject}`;
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@ngoconnect.org';
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Contact Form Submission</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #0d9488 0%, #10b981 100%); color: white; padding: 30px; text-align: center; }
          .content { padding: 30px; line-height: 1.6; color: #374151; }
          .contact-info { background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #0d9488; }
          .message-box { background: #f1f5f9; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .footer { background: #f8fafc; padding: 20px; text-align: center; color: #6b7280; font-size: 14px; }
          .btn { display: inline-block; background: #0d9488; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📧 New Contact Form Submission</h1>
            <p>Someone has reached out through the NGOConnect website</p>
          </div>
          <div class="content">
            <h2>Contact Details</h2>
            
            <div class="contact-info">
              <p><strong>Name:</strong> ${contactData.name}</p>
              <p><strong>Email:</strong> ${contactData.email}</p>
              <p><strong>Subject:</strong> ${contactData.subject}</p>
              <p><strong>Submitted:</strong> ${new Date().toLocaleString()}</p>
            </div>
            
            <h3>Message</h3>
            <div class="message-box">
              <p>${contactData.message.replace(/\n/g, '<br>')}</p>
            </div>
            
            <p>Please respond to this inquiry as soon as possible.</p>
            
            <a href="mailto:${contactData.email}?subject=Re: ${contactData.subject}" class="btn">
              Reply to ${contactData.name}
            </a>
          </div>
          <div class="footer">
            <p>This notification was sent by NGOConnect Platform</p>
            <p>Connecting hearts, creating impact</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(adminEmail, subject, html);
  }

  // Send password reset email
  async sendPasswordReset(email: string, resetToken: string, resetLink: string): Promise<boolean> {
    const subject = 'Reset Your NGOConnect Password';
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset Your Password - NGOConnect</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f9fafb;
          }
          .container {
            background: white;
            border-radius: 8px;
            padding: 40px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 2px solid #e5e7eb;
          }
          .logo {
            width: 60px;
            height: 60px;
            background: linear-gradient(135deg, #14b8a6, #10b981);
            border-radius: 12px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 16px;
            color: white;
            font-size: 24px;
            font-weight: bold;
          }
          .title {
            color: #1f2937;
            font-size: 28px;
            font-weight: bold;
            margin-bottom: 8px;
          }
          .subtitle {
            color: #6b7280;
            font-size: 16px;
          }
          .content {
            margin: 30px 0;
            line-height: 1.8;
          }
          .reset-section {
            background: #f0fdfa;
            border: 1px solid #14b8a6;
            border-radius: 8px;
            padding: 24px;
            margin: 24px 0;
            text-align: center;
          }
          .reset-button {
            display: inline-block;
            background: linear-gradient(135deg, #14b8a6, #10b981);
            color: white;
            text-decoration: none;
            padding: 14px 32px;
            border-radius: 8px;
            font-weight: 600;
            font-size: 16px;
            margin: 16px 0;
            transition: transform 0.2s;
          }
          .reset-button:hover {
            transform: translateY(-1px);
          }
          .reset-link {
            word-break: break-all;
            color: #14b8a6;
            font-family: monospace;
            font-size: 14px;
            background: #f3f4f6;
            padding: 8px;
            border-radius: 4px;
            margin-top: 12px;
          }
          .warning {
            background: #fef3cd;
            border: 1px solid #f59e0b;
            border-radius: 6px;
            padding: 16px;
            margin: 20px 0;
          }
          .warning-icon {
            color: #f59e0b;
            font-weight: bold;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            text-align: center;
            color: #6b7280;
            font-size: 14px;
          }
          .security-note {
            background: #f3f4f6;
            border-radius: 6px;
            padding: 16px;
            margin: 20px 0;
            font-size: 14px;
            color: #4b5563;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">♥</div>
            <h1 class="title">Reset Your Password</h1>
            <p class="subtitle">NGOConnect Platform</p>
          </div>

          <div class="content">
            <p>Hello,</p>
            
            <p>We received a request to reset the password for your NGOConnect account associated with this email address.</p>
            
            <div class="reset-section">
              <h3 style="margin-top: 0; color: #1f2937;">Reset Your Password</h3>
              <p style="margin-bottom: 20px;">Click the button below to create a new password:</p>
              
              <a href="${resetLink}" class="reset-button">Reset Password</a>
              
              <p style="font-size: 14px; color: #6b7280; margin-top: 16px;">
                Button not working? Copy and paste this link into your browser:
              </p>
              <div class="reset-link">${resetLink}</div>
            </div>

            <div class="warning">
              <span class="warning-icon">⚠️</span>
              <strong>Important:</strong> This password reset link will expire in <strong>10 minutes</strong> for security reasons.
            </div>

            <div class="security-note">
              <h4 style="margin-top: 0;">Security Information:</h4>
              <ul style="margin: 8px 0; padding-left: 20px;">
                <li>This link can only be used once</li>
                <li>If you didn't request this reset, please ignore this email</li>
                <li>Your current password remains unchanged until you complete the reset</li>
                <li>Always ensure you're on the official NGOConnect website</li>
              </ul>
            </div>

            <p>If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.</p>
            
            <p>If you have any questions or need assistance, please contact our support team.</p>
            
            <p>Best regards,<br>
            <strong>The NGOConnect Team</strong></p>
          </div>

          <div class="footer">
            <p><strong>NGOConnect Platform</strong></p>
            <p>Connecting hearts, creating impact</p>
            <p style="font-size: 12px; margin-top: 16px;">
              This email was sent to ${email}. This is an automated message, please do not reply to this email.
            </p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail(email, subject, html);
  }
}

export const emailService = new EmailService();
