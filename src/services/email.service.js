const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: process.env.EMAIL_PORT === 465,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

const sendWelcomeEmail = async (user) => {
  try {
    const mailOptions = {
      from: `"CorpsLink" <${process.env.EMAIL_USER}>`,
      to: `${user.nyscStateCode}@corpslink.ng`,
      subject: 'Welcome to CorpsLink!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #0B6623; padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">CorpsLink</h1>
            <p style="color: white; margin: 5px 0 0 0;">Serving Together 🇳🇬</p>
          </div>
          <div style="padding: 30px; background-color: #F7F6F2;">
            <h2>Welcome, ${user.displayName}!</h2>
            <p>Your account has been successfully created.</p>
            <p><strong>NYSC State Code:</strong> ${user.nyscStateCode}</p>
            <p><strong>Batch:</strong> ${user.batch}</p>
            <br>
            <p>You can now:</p>
            <ul>
              <li>Chat with fellow corps members</li>
              <li>Make voice and video calls</li>
              <li>Join group conversations</li>
              <li>Share media and documents</li>
            </ul>
            <br>
            <div style="text-align: center; margin: 30px 0;">
              <a href="https://corpslink.ng" style="background-color: #0B6623; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Go to CorpsLink
              </a>
            </div>
            <hr style="border: none; border-top: 1px solid #C2B280; margin: 30px 0;">
            <p style="font-size: 12px; color: #6B6B6B;">
              <strong>Disclaimer:</strong> CorpsLink is not an official NYSC application.
              This is an independent platform created for corps members to connect and communicate.
            </p>
          </div>
        </div>
      `
    };
    
    await transporter.sendMail(mailOptions);
    console.log(`Welcome email sent to ${user.nyscStateCode}`);
  } catch (error) {
    console.error('Error sending welcome email:', error);
  }
};

const sendPasswordResetEmail = async (user, resetToken) => {
  try {
    const resetUrl = `https://corpslink.ng/reset-password?token=${resetToken}`;
    
    const mailOptions = {
      from: `"CorpsLink Support" <${process.env.EMAIL_USER}>`,
      to: `${user.nyscStateCode}@corpslink.ng`,
      subject: 'Reset Your CorpsLink Password',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #0B6623; padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">Password Reset</h1>
          </div>
          <div style="padding: 30px; background-color: #F7F6F2;">
            <p>Hello ${user.displayName},</p>
            <p>We received a request to reset your password for your CorpsLink account.</p>
            <p>Click the button below to reset your password:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background-color: #0B6623; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Reset Password
              </a>
            </div>
            <p>This link will expire in 1 hour.</p>
            <p>If you didn't request a password reset, you can safely ignore this email.</p>
            <hr style="border: none; border-top: 1px solid #C2B280; margin: 30px 0;">
            <p style="font-size: 12px; color: #6B6B6B;">
              <strong>Note:</strong> This is an automated email. Please do not reply.
            </p>
          </div>
        </div>
      `
    };
    
    await transporter.sendMail(mailOptions);
    console.log(`Password reset email sent to ${user.nyscStateCode}`);
  } catch (error) {
    console.error('Error sending password reset email:', error);
  }
};

module.exports = {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  transporter
};