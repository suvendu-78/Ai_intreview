declare class ApiError extends Error {
    statusCode: number;
    data: null;
    success: boolean;
    errors: unknown[];
    constructor(statusCode: number, message?: string, error?: never[], stack?: string);
}
export default ApiError;
//# sourceMappingURL=ApiError.d.ts.map