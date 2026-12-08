const OTP_KEY = (email: any) => {
  return `otp_key_:${email}`;
};

export { OTP_KEY };
