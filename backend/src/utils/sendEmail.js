const nodemailer = require('nodemailer');

/**
 * Sends an email if SMTP credentials are configured in the environment.
 * If not configured, logs the email to the console instead - this keeps
 * the app fully functional in local/dev environments without a mail server.
 */
const sendEmail = async ({ to, subject, html, text }) => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    console.log('--- [Email Not Sent - SMTP Not Configured] ---');
    console.log(`To: ${to}\nSubject: ${subject}\n${text || html}`);
    console.log('-----------------------------------------------');
    return { simulated: true };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'Plated House <no-reply@platedhouse.com>',
    to,
    subject,
    html,
    text,
  });

  return info;
};

module.exports = sendEmail;
