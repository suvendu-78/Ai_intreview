declare const Signup: (req: any, res: any, next: any) => Promise<any>;
declare const Login: (req: any, res: any, next: any) => Promise<any>;
declare const verification: (req: any, res: any, next: any) => Promise<any>;
declare const logout: (req: any, res: any, next: any) => Promise<any>;
declare const OTPsend: (req: any, res: any, next: any) => Promise<any>;
declare const OTP_Verification: (req: any, res: any, next: any) => Promise<any>;
declare const OTP_ttl: (req: any, res: any, next: any) => Promise<any>;
declare const Forget_Password: (req: any, res: any, next: any) => Promise<any>;
declare const ResetPassword: (req: any, res: any, next: any) => Promise<any>;
declare const userdata: (req: any, res: any, next: any) => Promise<any>;
export { Signup, Login, verification, logout, OTPsend, OTP_Verification, OTP_ttl, Forget_Password, ResetPassword, userdata, };
//# sourceMappingURL=userController.d.ts.map