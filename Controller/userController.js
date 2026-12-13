import Async from "../Utils/Async.js";
import ApiError from "../Utils/ApiError.js";
import ApiResponse from "../Utils/Apiresponse.js";
import jwt from "jsonwebtoken";
import { Hashpassword, comapir_password, AccessToken, } from "../Models/usermodel.js";
import { pool } from "../DB/database.js";
import redis from "../Redis_config/Redis.js";
import { OTP_KEY } from "../Utils/redis_const.js";
import { SendEmail, transporter } from "../Utils/sendmail.js";
import crypto from "crypto";
const Signup = Async(async (req, res) => {
    const { fullName, email, password } = req.body;
    if (!fullName || !email || !password) {
        throw new ApiError(400, "All fields are required");
    }
    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await pool.query(`SELECT id FROM userdata WHERE email = $1`, [normalizedEmail]);
    if (existingUser.rows.length > 0) {
        throw new ApiError(400, "User already exists");
    }
    const hashedPassword = await Hashpassword(password);
    const user = await pool.query(`INSERT INTO userdata(fullname, email, password)
     VALUES($1, $2, $3)
     RETURNING id, fullname, email`, [fullName.trim(), normalizedEmail, hashedPassword]);
    return res.status(201).json({
        success: true,
        message: "User created successfully",
        data: user.rows[0],
    });
});
const Login = Async(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        throw new ApiError(400, "Email and password are required");
    }
    const normalizedEmail = email.trim().toLowerCase();
    const userdata = await pool.query(`SELECT id, fullname, email, password
     FROM userdata
     WHERE email = $1`, [normalizedEmail]);
    if (userdata.rows.length === 0) {
        throw new ApiError(404, "User is not present");
    }
    const user = userdata.rows[0];
    const isPasswordCorrect = await comapir_password(password, user.password);
    if (!isPasswordCorrect) {
        throw new ApiError(400, "Password does not match");
    }
    return res.status(200).json({
        success: true,
        message: "Login successful. Please verify OTP.",
        data: {
            id: user.id,
            fullname: user.fullname,
            email: user.email,
        },
    });
});
const verification = Async(async (req, res) => {
    const token = req.cookies?.accessToken;
    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Access token cookie not received",
        });
    }
    try {
        const decoded = jwt.verify(token, process.env.Access_token, {
            algorithms: ["HS256"],
        });
        return res.status(200).json({
            success: true,
            message: "User authenticated successfully",
            user: decoded,
        });
    }
    catch (error) {
        return res.status(401).json({
            success: false,
            message: error.name === "TokenExpiredError"
                ? "Access token expired. Please login again."
                : "Invalid access token. Please login again.",
        });
    }
});
const logout = Async(async (req, res) => {
    res.clearCookie("accessToken", {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        path: "/",
    });
    return res.status(200).json({
        success: true,
        message: "Successfully logged out",
    });
});
const OTPsend = Async(async (req, res) => {
    const { email } = req.body;
    if (!email) {
        throw new ApiError(400, "Email is required");
    }
    const normalizedEmail = email.trim().toLowerCase();
    const user = await pool.query(`SELECT id FROM userdata WHERE email = $1`, [
        normalizedEmail,
    ]);
    if (user.rows.length === 0) {
        throw new ApiError(404, "User not found");
    }
    const otp = Math.floor(100000 + Math.random() * 900000);
    console.log(otp);
    await redis.set(OTP_KEY(normalizedEmail), String(otp), "EX", 300);
    await SendEmail({
        email: normalizedEmail,
        otp,
    });
    return res.status(200).json({
        success: true,
        message: "OTP sent successfully",
    });
});
const OTP_Verification = Async(async (req, res) => {
    const { email, otp } = req.body;
    if (!email || !otp) {
        throw new ApiError(400, "Email and OTP are required");
    }
    const normalizedEmail = email.trim().toLowerCase();
    const savedOtp = await redis.get(OTP_KEY(normalizedEmail));
    if (!savedOtp) {
        throw new ApiError(400, "OTP expired. Please request a new OTP.");
    }
    if (String(savedOtp) !== String(otp).trim()) {
        throw new ApiError(400, "Invalid OTP");
    }
    const result = await pool.query(`SELECT id, fullname, email
     FROM userdata
     WHERE email = $1`, [normalizedEmail]);
    if (result.rows.length === 0) {
        throw new ApiError(404, "User not found");
    }
    const user = result.rows[0];
    const accessToken = AccessToken(user.id, user.email);
    res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        path: "/",
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    await redis.del(OTP_KEY(normalizedEmail));
    return res.status(200).json({
        success: true,
        message: "OTP verified successfully",
        data: {
            id: user.id,
            fullname: user.fullname,
            email: user.email,
        },
    });
});
const OTP_ttl = Async(async (req, res) => {
    const { email } = req.body;
    if (!email) {
        throw new ApiError(400, "Email is required");
    }
    const normalizedEmail = email.trim().toLowerCase();
    const otpTTL = await redis.ttl(OTP_KEY(normalizedEmail));
    if (otpTTL <= 0) {
        throw new ApiError(400, "OTP expired or not generated");
    }
    return res.status(200).json({
        success: true,
        message: "Successfully fetched OTP TTL",
        data: otpTTL,
    });
});
const Forget_Password = Async(async (req, res) => {
    const { email } = req.body;
    if (!email) {
        throw new ApiError(400, "Email is required");
    }
    const normalizedEmail = email.trim().toLowerCase();
    const user = await pool.query(`SELECT id FROM userdata WHERE email = $1`, [
        normalizedEmail,
    ]);
    if (user.rows.length === 0) {
        throw new ApiError(404, "User not found");
    }
    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");
    const expiry = new Date(Date.now() + 15 * 60 * 1000);
    await pool.query(`UPDATE userdata
     SET reset_token = $1,
         reset_token_expiry = $2
     WHERE email = $3`, [hashedToken, expiry, normalizedEmail]);
    const resetUrl = `${process.env.FRONTEND_URL}/ResetPassword/${resetToken}?email=${encodeURIComponent(normalizedEmail)}`;
    await transporter.sendMail({
        from: `Ai_Interview ${process.env.ADMIN_EMAIL}`,
        to: normalizedEmail,
        subject: "Reset Password",
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; border: 1px solid #eee; border-radius: 12px;">
        <h2 style="color: #155dfc;">Reset Your Password</h2>
        <p>Hello,</p>
        <p>We received a request to reset your MockInterview account password.</p>
        <div style="text-align: center; margin: 35px 0;">
          <a href="${resetUrl}" style="background: #155dfc; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold;">
            Reset Password
          </a>
        </div>
        <p>This link will expire in <strong>15 minutes</strong>.</p>
        <p>If you did not request a password reset, please ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin-top: 30px;" />
        <p style="color: #888; font-size: 13px;">© 2026 MockInterview. All rights reserved.</p>
      </div>
    `,
    });
    return res.status(200).json({
        success: true,
        message: "Password reset link sent successfully",
    });
});
const ResetPassword = Async(async (req, res) => {
    const { email, newPassword, token } = req.body;
    if (!email || !newPassword || !token) {
        throw new ApiError(400, "Email, new password and token are required");
    }
    const normalizedEmail = email.trim().toLowerCase();
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const user = await pool.query(`SELECT id
     FROM userdata
     WHERE email = $1
       AND reset_token = $2
       AND reset_token_expiry > NOW()`, [normalizedEmail, hashedToken]);
    if (user.rows.length === 0) {
        throw new ApiError(400, "Invalid or expired reset link");
    }
    const hashedPassword = await Hashpassword(newPassword);
    await pool.query(`UPDATE userdata
     SET password = $1,
         reset_token = NULL,
         reset_token_expiry = NULL
     WHERE email = $2`, [hashedPassword, normalizedEmail]);
    return res.status(200).json({
        success: true,
        message: "Password reset successfully",
    });
});
const userdata = Async(async (req, res) => {
    const { email } = req.body;
    console.log(email);
    if (!email) {
        throw new ApiError(400, "Email is required");
    }
    const normalizedEmail = email.trim().toLowerCase();
    const user = await pool.query(`SELECT id, fullname, email
     FROM userdata
     WHERE email = $1`, [normalizedEmail]);
    if (user.rows.length === 0) {
        throw new ApiError(404, "User not found");
    }
    console.log(user.rows[0]);
    return res.status(200).json({
        success: true,
        message: "Successfully fetched user data",
        data: user.rows[0],
    });
});
export { Signup, Login, verification, logout, OTPsend, OTP_Verification, OTP_ttl, Forget_Password, ResetPassword, userdata, };
//# sourceMappingURL=userController.js.map