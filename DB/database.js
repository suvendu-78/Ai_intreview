import { Pool } from "pg";
const pool = new Pool({
    connectionString: `${process.env.DB_URL}`,
});
const DataBase = async () => {
    try {
        const data = await pool.query(`SELECT NOW()`);
        return data;
    }
    catch (error) {
        console.log(error);
    }
};
export { pool, DataBase };
//# sourceMappingURL=database.js.map