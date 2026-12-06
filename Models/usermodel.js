import { pool } from "../DB/database.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
const Userdata = async () => {
    try {
        const userdata = await pool.query(`
    CREATE TABLE IF NOT EXISTS userdata(
   id VARCHAR(100) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    fullname VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
)`);
        return userdata;
    }
    catch (error) {
        console.log(error);
    }
};
const Hashpassword = async (password) => {
    const hashpass = await bcrypt.hash(password, 10);
    return hashpass;
};
const comapir_password = async (password, haspassword) => {
    const compairpass = await bcrypt.compare(password, haspassword);
    return compairpass;
};
const AccessToken = (id, email) => {
    const secret = process.env.Access_token;
    const expiry = process.env.Access_token_expiry;
    if (!secret || !expiry) {
        throw new Error("Access Token environment variables are missing");
    }
    const options = {
        expiresIn: expiry,
        algorithm: "HS256",
    };
    return jwt.sign({
        id: id,
        email: email,
    }, secret, options);
};
const Refresh_token = async (id, email, fullname) => {
    const Refres = process.env.Refresh_Token;
    const expiry = process.env.Refresh_Token_expiry;
    if (!Refres || !expiry) {
        throw new Error("Refresh Token environment variables are missing");
    }
    const options = {
        expiresIn: expiry,
        algorithm: "HS256",
    };
    return jwt.sign({
        _id: id,
        emsil: email,
        fullname: fullname,
    }, Refres, options);
};
export { Userdata, Hashpassword, comapir_password, AccessToken, Refresh_token };
//# sourceMappingURL=usermodel.js.map