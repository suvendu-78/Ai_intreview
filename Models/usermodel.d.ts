declare const Userdata: () => Promise<import("pg").QueryResult<any> | undefined>;
declare const Hashpassword: (password: any) => Promise<string>;
declare const comapir_password: (password: string, haspassword: string) => Promise<boolean>;
declare const AccessToken: (id: any, email: any) => string;
declare const Refresh_token: (id: any, email: any, fullname: any) => Promise<string>;
export { Userdata, Hashpassword, comapir_password, AccessToken, Refresh_token };
//# sourceMappingURL=usermodel.d.ts.map