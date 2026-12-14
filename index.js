// import App from "./App.js";
// import { DataBase } from "./DB/database.js";
// import { Userdata } from "./Models/usermodel.js";
// DataBase()
//   .then(() => {
//     Userdata();
//     App.listen(process.env.PORT, () => {
//       console.log(`listen successfully at port :${process.env.PORT}`);
//     });
//   })
//   .catch((error) => {
//     console.log(error);
//   });
import dotenv from "dotenv";
dotenv.config();
import App from "./App.js";
import { DataBase } from "./DB/database.js";
import { Userdata } from "./Models/usermodel.js";
import { user_result } from "./Models/Result_user.js";
const PORT = Number(process.env.PORT) || 8000;
const startServer = async () => {
    try {
        await DataBase();
        await Userdata();
        await user_result();
        App.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });
    }
    catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};
startServer();
//# sourceMappingURL=index.js.map