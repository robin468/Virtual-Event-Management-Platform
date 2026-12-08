const nodemailer = require('nodemailer');
const config = require('../config/env');

/**
 * Create nodemailer transporter
 * Uses configuration from environment variables
 */
const createTransporter = () => {
  // If email credentials are not configured, return a test account transporter
  if (!config.email.user || !config.email.password) {
    console.warn('Email credentials not configured. Email sending will be simulated.');
    return null;
  }

  return nodemailer.createTransport({
    host: config.email.host,
    port: config.email.port,
    secure: false, // true for 465, false for other ports
    auth: {
      user: config.email.user,
      pass: config.email.password
    }
  });
};

/**
 * Send event registration confirmation email
 * @param {Object} user - User object containing email and name
 * @param {Object} event - Event object containing event details
 * @returns {Promise} Promise that resolves when email is sent
 */
const sendEventRegistrationEmail = async (user, event) => {
  try {
    const transporter = createTransporter();

    // If no transporter (email not configured), simulate sending
    if (!transporter) {
      console.log('\n📧 ===== SIMULATED EMAIL =====');
      console.log(`To: ${user.email}`);
      console.log(`Subject: Registration Confirmed: ${event.title}`);
      console.log('----------------------------');
      console.log(`Dear ${user.name},`);
      console.log(`\nYou have successfully registered for "${event.title}"`);
      console.log(`\nEvent Details:`);
      console.log(`- Date: ${event.date}`);
      console.log(`- Time: ${event.time}`);
      console.log(`- Description: ${event.description}`);
      console.log('\nWe look forward to seeing you there!');
      console.log('============================\n');
      return Promise.resolve({ simulated: true });
    }

    // Email content
    const mailOptions = {
      from: config.email.from,
      to: user.email,
      subject: `Registration Confirmed: ${event.title}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
            }
            .container {
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
              background-color: #f9f9f9;
              border-radius: 10px;
            }
            .header {
              background-color: #4CAF50;
              color: white;
              padding: 20px;
              text-align: center;
              border-radius: 10px 10px 0 0;
            }
            .content {
              background-color: white;
              padding: 30px;
              border-radius: 0 0 10px 10px;
            }
            .event-details {
              background-color: #f0f0f0;
              padding: 15px;
              border-left: 4px solid #4CAF50;
              margin: 20px 0;
            }
            .event-details h3 {
              margin-top: 0;
              color: #4CAF50;
            }
            .detail-row {
              margin: 10px 0;
            }
            .detail-label {
              font-weight: bold;
              color: #555;
            }
            .footer {
              text-align: center;
              margin-top: 20px;
              font-size: 12px;
              color: #777;
            }
            .success-icon {
              font-size: 48px;
              text-align: center;
              margin: 20px 0;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Registration Confirmed! ✓</h1>
            </div>
            <div class="content">
              <div class="success-icon">🎉</div>
              <p>Dear ${user.name},</p>
              <p>Congratulations! You have successfully registered for the following event:</p>
              
              <div class="event-details">
                <h3>${event.title}</h3>
                <div class="detail-row">
                  <span class="detail-label">📅 Date:</span> ${event.date}
                </div>
                <div class="detail-row">
                  <span class="detail-label">🕐 Time:</span> ${event.time}
                </div>
                ${event.duration ? `
                <div class="detail-row">
                  <span class="detail-label">⏱️ Duration:</span> ${event.duration} minutes
                </div>
                ` : ''}
                <div class="detail-row">
                  <span class="detail-label">📝 Description:</span>
                  <p>${event.description}</p>
                </div>
              </div>

              <p>We're excited to have you join us! Please mark your calendar and we look forward to seeing you at the event.</p>
              
              <p>If you need to cancel your registration, you can do so through your account dashboard.</p>
              
              <p>Best regards,<br/>
              <strong>Virtual Event Management Team</strong></p>
            </div>
            <div class="footer">
              <p>This is an automated email. Please do not reply to this message.</p>
              <p>&copy; ${new Date().getFullYear()} Virtual Event Management System. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
Dear ${user.name},

You have successfully registered for "${event.title}"

Event Details:
- Date: ${event.date}
- Time: ${event.time}
${event.duration ? `- Duration: ${event.duration} minutes\n` : ''}- Description: ${event.description}

We look forward to seeing you there!

Best regards,
Virtual Event Management Team

---
This is an automated email. Please do not reply to this message.
      `
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', info.messageId);
    return info;

  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    // Log error but don't throw - we don't want registration to fail if email fails
    throw error;
  }
};

/**
 * Send welcome email to new users
 * @param {Object} user - User object containing email and name
 * @returns {Promise} Promise that resolves when email is sent
 */
const sendWelcomeEmail = async (user) => {
  try {
    const transporter = createTransporter();

    if (!transporter) {
      console.log('\n📧 ===== SIMULATED WELCOME EMAIL =====');
      console.log(`To: ${user.email}`);
      console.log(`Subject: Welcome to Virtual Event Management!`);
      console.log('----------------------------');
      console.log(`Dear ${user.name},`);
      console.log(`\nWelcome to our Virtual Event Management System!`);
      console.log(`Your account has been created successfully.`);
      console.log('============================\n');
      return Promise.resolve({ simulated: true });
    }

    const mailOptions = {
      from: config.email.from,
      to: user.email,
      subject: 'Welcome to Virtual Event Management!',
      html: `
        <h2>Welcome ${user.name}!</h2>
        <p>Thank you for registering with our Virtual Event Management System.</p>
        <p>You can now browse and register for upcoming events.</p>
        ${user.role === 'organizer' ? '<p>As an organizer, you can also create and manage your own events.</p>' : ''}
        <p>Best regards,<br/>Virtual Event Management Team</p>
      `,
      text: `
Welcome ${user.name}!

Thank you for registering with our Virtual Event Management System.
You can now browse and register for upcoming events.
${user.role === 'organizer' ? 'As an organizer, you can also create and manage your own events.' : ''}

Best regards,
Virtual Event Management Team
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Welcome email sent:', info.messageId);
    return info;

  } catch (error) {
    console.error('❌ Error sending welcome email:', error.message);
    throw error;
  }
};

module.exports = {
  sendEventRegistrationEmail,
  sendWelcomeEmail
};
