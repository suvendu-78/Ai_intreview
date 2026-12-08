import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.ADMIN_EMAIL,
    pass: process.env.ADMIN_EMAIL_PASSWORD,
  },
});

interface SendEmailProps {
  email: string;
  otp: number;
}

const SendEmail = async ({ email, otp }: SendEmailProps) => {
  return await transporter.sendMail({
    from: `"MockInterview" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Your OTP Verification Code",
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>Email Verification</h2>
        <p>Your OTP verification code is:</p>
        <h1 style="letter-spacing: 8px; color: #2563eb;">
          ${otp}
        </h1>
        <p>This OTP is valid for 5 minutes.</p>
        <p>Do not share this OTP with anyone.</p>
      </div>
    `,
  });
};

export { SendEmail, transporter };
