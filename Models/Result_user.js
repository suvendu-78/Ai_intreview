import { pool } from "../DB/database.js";
const user_result = async () => {
    try {
        // Create table if it does not exist
        await pool.query(`
      CREATE TABLE IF NOT EXISTS public.user_result (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(100) NOT NULL,
        name VARCHAR(100) NOT NULL,
        result NUMERIC(10, 2) NOT NULL DEFAULT 0,
        total_obtained NUMERIC(10, 2) DEFAULT 0,
        total_marks NUMERIC(10, 2) DEFAULT 0,
        total_questions INTEGER DEFAULT 0,
        answered_questions INTEGER DEFAULT 0,
        duration VARCHAR(50),
        evaluation JSONB,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);
        // Add missing columns to an already existing table
        await pool.query(`
      ALTER TABLE public.user_result
      ADD COLUMN IF NOT EXISTS total_obtained NUMERIC(10, 2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS total_marks NUMERIC(10, 2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS total_questions INTEGER DEFAULT 0,
      ADD COLUMN IF NOT EXISTS answered_questions INTEGER DEFAULT 0,
      ADD COLUMN IF NOT EXISTS duration VARCHAR(50),
      ADD COLUMN IF NOT EXISTS evaluation JSONB
    `);
        console.log("user_result table is ready.");
        return true;
    }
    catch (error) {
        console.error("Error creating/updating user_result table:", error);
        throw error;
    }
};
export { user_result };
//# sourceMappingURL=Result_user.js.map