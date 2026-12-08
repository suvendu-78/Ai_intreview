import App from "../App.js";
import { DataBase } from "../DB/database.js";
import { Userdata } from "../Models/usermodel.js";
let dbConnection = null;
export default async function handler(req, res) {
    try {
        if (!dbConnection) {
            dbConnection = (async () => {
                await DataBase();
                await Userdata();
            })();
        }
        await dbConnection;
        return App(req, res);
    }
    catch (error) {
        console.error("Server error:", error);
        dbConnection = null;
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
}
//# sourceMappingURL=index.js.map