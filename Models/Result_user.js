import { pool } from "../DB/database.js";
const user_result = async () => {
    try {
        const userresult = await pool.query(`
    CREATE TABLE IF NOT EXIST user_result(
    email VARCHAR(100) NOT NULL,
    name VARCHAR(100) NOT NULL,
    result NUMBER  NOT NULL
    RETURNING* 
    )`);
        return userresult;
    }
    catch (error) {
        console.log(error);
    }
};
export { user_result };
//# sourceMappingURL=Result_user.js.map