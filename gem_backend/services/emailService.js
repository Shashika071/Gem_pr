// services/emailService.js

import dotenv from 'dotenv';
import nodemailer from 'nodemailer';

dotenv.config();

// Create transporter with proper configuration
const createTransporter = () => {
  // Gmail with App Password
  if (process.env.EMAIL_SERVICE === 'gmail') {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
      console.warn('Gmail credentials are missing. Email sending disabled.');
      return null;
    }
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD  
      }
    });
  }

  // Generic SMTP
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD
      }
    });
  }

  console.warn('No email configuration found. Emails will not be sent.');
  return null;
};

const transporter = createTransporter();

if (transporter) {
  transporter.verify((error, success) => {
    if (error) {
      console.error('Email transporter verification failed:', error);
    } else {
      console.log('Email transporter is ready to send messages');
    }
  });
}

// Helper function to safely send email
const sendMailSafe = async (mailOptions) => {
  if (!transporter) {
    console.warn('Transporter not configured. Skipping email sending.');
    return null;
  }
  return transporter.sendMail(mailOptions);
};

// Send order confirmation email to customer
export const sendOrderConfirmationEmail = async (customerEmail, order) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || `"${process.env.STORE_NAME || 'Store'}" <${process.env.EMAIL_USER}>`,
      to: customerEmail,
      subject: `Order Confirmation - ${order.orderNumber}`,
      html: `<h2>Thank you for your order!</h2>
             <p>Your order <strong>${order.orderNumber}</strong> has been received.</p>
             <p>Total: $${order.total.toFixed(2)}</p>`
    };
    const info = await sendMailSafe(mailOptions);
    console.log('Order confirmation email sent:', info?.messageId);
    return info;
  } catch (error) {
    console.error('Error sending confirmation email:', error);
  }
};

// Send order notification email to admin
export const sendOrderNotificationEmail = async (order) => {
  try {
    if (!process.env.ADMIN_EMAIL) return;
    const mailOptions = {
      from: process.env.EMAIL_FROM || `"${process.env.STORE_NAME || 'Store'}" <${process.env.EMAIL_USER}>`,
      to: process.env.ADMIN_EMAIL,
      subject: `New Order Received - ${order.orderNumber}`,
      html: `<h2>New Order Notification</h2>
             <p>Order Number: ${order.orderNumber}</p>
             <p>Total: $${order.total.toFixed(2)}</p>`
    };
    const info = await sendMailSafe(mailOptions);
    console.log('Admin notification email sent:', info?.messageId);
    return info;
  } catch (error) {
    console.error('Error sending notification email:', error);
  }
};

// Test email
export const testEmail = async () => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: process.env.ADMIN_EMAIL || process.env.EMAIL_USER,
      subject: 'Test Email',
      text: 'This is a test email to verify your email configuration.'
    };
    const info = await sendMailSafe(mailOptions);
    console.log('Test email sent:', info?.messageId);
    return { success: true, messageId: info?.messageId };
  } catch (error) {
    console.error('Test email failed:', error);
    return { success: false, error: error.message };
  }
};
