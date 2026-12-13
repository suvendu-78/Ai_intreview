import { pool } from "../DB/database.js";
const user_result = async () => {
    try {
        const userresult = await pool.query(`
      CREATE TABLE IF NOT EXISTS user_result (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(100) NOT NULL,
        name VARCHAR(100) NOT NULL,
        result NUMERIC(10, 2) NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);
        return userresult;
    }
    catch (error) {
        console.error("Error creating user_result table:", error);
        throw error;
    }
};
export { user_result };
//# sourceMappingURL=Result_user.js.map