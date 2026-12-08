declare const transporter: import("nodemailer").Mail<import("nodemailer").SMTPSentMessageInfo, import("nodemailer").SMTPTransportOptions>;
interface SendEmailProps {
    email: string;
    otp: number;
}
declare const SendEmail: ({ email, otp }: SendEmailProps) => Promise<import("nodemailer").SMTPSentMessageInfo>;
export { SendEmail, transporter };
//# sourceMappingURL=sendmail.d.ts.map