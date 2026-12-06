import { Pool } from "pg";
declare const pool: Pool;
declare const DataBase: () => Promise<import("pg").QueryResult<any> | undefined>;
export { pool, DataBase };
//# sourceMappingURL=database.d.ts.map