const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
    // Create a transporter (using generic SMTP or Ethereal for dev)
    // Ideally these values come from process.env
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.ethereal.email',
        port: process.env.SMTP_PORT || 587,
        auth: {
            user: process.env.SMTP_EMAIL || 'demo@example.com',
            pass: process.env.SMTP_PASSWORD || 'password'
        }
    });

    const message = {
        from: `${process.env.FROM_NAME || 'FuelSync'} <${process.env.FROM_EMAIL || 'noreply@fuelsync.com'}>`,
        to: options.email,
        subject: options.subject,
        text: options.message,
        // html: options.html // can add html later
    };

    const info = await transporter.sendMail(message);

    console.log('Message sent: %s', info.messageId);
};

module.exports = sendEmail;
