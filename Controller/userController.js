import Async from "../Utils/Async.js";
import ApiError from "../Utils/ApiError.js";
import ApiResponse from "../Utils/Apiresponse.js";
import jwt from "jsonwebtoken";
import { Userdata, Hashpassword, comapir_password, AccessToken, Refresh_token, } from "../Models/usermodel.js";
import { pool } from "../DB/database.js";
import redis from "../Redis_config/Redis.js";
import { OTP_KEY } from "../Utils/redis_const.js";
import { SendEmail, transporter } from "../Utils/sendmail.js";
import crypto from "crypto";
const Signup = Async(async (req, res) => {
    console.log(req.body);
    const { fullName, email, password } = req.body;
    if (!fullName) {
        throw new ApiError(400, "fullname is required");
    }
    if (!email) {
        throw new ApiError(400, "email is required");
    }
    if (!password) {
        throw new ApiError(400, "password is required");
    }
    const user = await pool.query(`
  SELECT * FROM userdata WHERE email=$1 `, [email]);
    const info = user.rows;
    if (info.length != 0) {
        throw new ApiError(400, "user is already present ");
    }
    const userhashpassword = await Hashpassword(password);
    const user_info = await pool.query(`
    INSERT INTO userdata(
    fullname,
    email,
    password
  )
    VALUES($1,$2,$3)
     RETURNING *
    `, [fullName, email, userhashpassword]);
    if (!user_info) {
        throw new ApiError(400, "userdatabase not created");
    }
    const id = user_info.rows[0].id;
    const Access_token = await AccessToken(id, email);
    const Refresf_token = await Refresh_token(id, email, fullName);
    res.status(200).json({
        message: "successfully user created",
        data: user_info,
    });
});
const Login = Async(async (req, res) => {
    const { email, password } = req.body;
    console.log(req.body);
    if (!email) {
        throw new ApiError(400, "email is required!");
    }
    if (!password) {
        throw new ApiError(400, "password is required!");
    }
    const userdata = await pool.query(`
  SELECT * FROM userdata WHERE email=$1`, [email]);
    const info = userdata.rows.length;
    if (info == 0) {
        throw new ApiError(400, "user is not present");
    }
    const isPasswordCorrect = await comapir_password(password, userdata.rows[0].password);
    if (!isPasswordCorrect) {
        throw new ApiError(400, "password is not match");
    }
    const accessToken = AccessToken(userdata.rows[0].id, userdata.rows[0].email);
    res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000,
    });
    return res.status(200).json(new ApiResponse(200, {
        user: {
            id: userdata.rows[0].id,
            email: userdata.rows[0].email,
        },
        accessToken,
    }, "Login successful"));
});
const verification = Async(async (req, res) => {
    try {
        const token = req.cookies?.accessToken;
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Please login first",
            });
        }
        const decoded = jwt.verify(token, process.env.Access_token);
        return res.status(200).json({
            success: true,
            message: "User logged in",
            user: decoded,
        });
    }
    catch (error) {
        return res.status(401).json({
            success: false,
            message: "User not logged in",
        });
    }
});
const logout = Async(async (req, res) => {
    res.clearCookie("accessToken", {
        httponly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
    });
    res.status(200).json({
        success: true,
        message: "succesfully logout",
    });
});
const OTPsend = Async(async (req, res) => {
    const { email } = req.body;
    const otp = Math.floor(100000 + Math.random() * 900000);
    const otpdata = await redis.set(OTP_KEY(email), otp, "EX", 300);
    // Send OTP to email
    await SendEmail({
        email,
        otp,
    });
    return res.status(200).json({
        success: true,
        message: "OTP sent successfully",
    });
});
const OTP_Verification = Async(async (req, res) => {
    const { email, otp } = req.body;
    const saveotp = await redis.get(OTP_KEY(email));
    if (!saveotp) {
        throw new ApiError(400, "OTP expiry");
    }
    if (saveotp != otp) {
        throw new ApiError(400, "Invalid OTP");
    }
    if (otp == saveotp) {
        return res.status(200).json({
            success: true,
            message: "successfully otp verirification",
        });
    }
});
const OTP_ttl = async (req, res) => {
    const { email } = req.body;
    const OTP_TTL = await redis.ttl(OTP_KEY(email));
    if (!OTP_TTL) {
        throw new ApiError(400, "OTP does not geenrate");
    }
    res.status(200).json({
        message: "successfully get TTL",
        data: OTP_TTL,
    });
};
const Forget_Password = Async(async (req, res) => {
    const { email } = req.body;
    if (!email) {
        throw new ApiError(400, "Email is required");
    }
    const user = await pool.query(`
SELECT * FROM userdata WHERE email=$1`, [email]);
    const info = user.rows.length;
    if (info == 0) {
        throw new ApiError(400, "user cloudnot found");
    }
    const resetToken = crypto.randomBytes(32).toString("hex");
    // Hash token before storing in database
    const hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");
    // Token expires after 15 minutes
    const expiry = new Date(Date.now() + 15 * 60 * 1000);
    // Store token in database
    await pool.query(`UPDATE userdata
     SET reset_token = $1,
         reset_token_expiry = $2
     WHERE email = $3`, [hashedToken, expiry, email]);
    // Reset password URL
    const resetUrl = `${process.env.FRONTEND_URL}/ResetPassword/${resetToken}?email=${encodeURIComponent(email)}`;
    await transporter.sendMail({
        from: `Ai_Intreview${process.env.ADMIN_EMAIL}`,
        to: email,
        subject: "Reset Password email",
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; border: 1px solid #eee; border-radius: 12px;">

        <h2 style="color: #155dfc;">Reset Your Password</h2>

        <p>Hello,</p>

        <p>
          We received a request to reset your MockInterview account password.
          Click the button below to create a new password.
        </p>

        <div style="text-align: center; margin: 35px 0;">
          <a
            href="${resetUrl}"
            style="background: #155dfc; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold;"
          >
            Reset Password
          </a>
        </div>

        <p>
          This link will expire in <strong>15 minutes</strong>.
        </p>

        <p>
          If you did not request a password reset, please ignore this email.
        </p>

        <hr style="border: none; border-top: 1px solid #eee; margin-top: 30px;" />

        <p style="color: #888; font-size: 13px;">
          © 2026 MockInterview. All rights reserved.
        </p>

      </div>
    `,
    });
    res.status(200).json({
        message: "successfully reset link send ",
    });
});
const ResetPassword = Async(async (req, res) => {
    const { email, newPassword, token } = req.body;
    if (!email && !newPassword) {
        throw new ApiError(400, "data are missing ");
    }
    const resetPassword = await Hashpassword(newPassword);
    const user = await pool.query(`UPDATE userdata SET password=$1 WHERE email=$2 `, [resetPassword, email]);
    res.status(200).json({
        message: "successfully reset Password",
        data: user,
    });
});
export { Signup, Login, verification, logout, OTPsend, OTP_Verification, OTP_ttl, Forget_Password, };
//# sourceMappingURL=userController.js.map