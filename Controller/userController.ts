import Async from "../Utils/Async.js";
import ApiError from "../Utils/ApiError.js";
import ApiResponse from "../Utils/Apiresponse.js";
import jwt from "jsonwebtoken";
import {
  Userdata,
  Hashpassword,
  comapir_password,
  AccessToken,
  Refresh_token,
} from "../Models/usermodel.js";
import { pool } from "../DB/database.js";
import redis from "../Redis_config/Redis.js";
import { OTP_KEY } from "../Utils/redis_const.js";
import SendEmail from "../Utils/sendmail.js";
const Signup = Async(async (req: any, res: any) => {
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

  const user = await pool.query(
    `
  SELECT * FROM userdata WHERE email=$1 `,
    [email],
  );

  const info = user.rows;

  if (info.length != 0) {
    throw new ApiError(400, "user is already present ");
  }

  const userhashpassword = await Hashpassword(password);
  const user_info = await pool.query(
    `
    INSERT INTO userdata(
    fullname,
    email,
    password
  )
    VALUES($1,$2,$3)
     RETURNING *
    `,
    [fullName, email, userhashpassword],
  );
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

const Login = Async(async (req: any, res: any) => {
  const { email, password } = req.body;
  console.log(req.body);
  if (!email) {
    throw new ApiError(400, "email is required!");
  }
  if (!password) {
    throw new ApiError(400, "password is required!");
  }

  const userdata = await pool.query(
    `
  SELECT * FROM userdata WHERE email=$1`,
    [email],
  );
  const info = userdata.rows.length;
  if (info == 0) {
    throw new ApiError(400, "user is not present");
  }

  const isPasswordCorrect = await comapir_password(
    password,
    userdata.rows[0].password,
  );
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

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        user: {
          id: userdata.rows[0].id,
          email: userdata.rows[0].email,
        },
        accessToken,
      },
      "Login successful",
    ),
  );
});

const verification = Async(async (req: any, res: any) => {
  try {
    const token = req.cookies?.accessToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Please login first",
      });
    }

    const decoded = jwt.verify(token, process.env.Access_token as string);

    return res.status(200).json({
      success: true,
      message: "User logged in",
      user: decoded,
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "User not logged in",
    });
  }
});

const logout = Async(async (req: any, res: any) => {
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

const OTPsend = Async(async (req: any, res: any) => {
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

const OTP_Verification = Async(async (req: any, res: any) => {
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

const OTP_ttl = async (req: any, res: any) => {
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

export {
  Signup,
  Login,
  verification,
  logout,
  OTPsend,
  OTP_Verification,
  OTP_ttl,
};
