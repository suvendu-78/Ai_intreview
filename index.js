import dotenv from "dotenv";
import App from "./App.js";
import { DataBase } from "./DB/database.js";
import { Userdata } from "./Models/usermodel.js";

dotenv.config();

const PORT = Number(process.env.PORT) || 8000;

const startServer = async () => {
  try {
    await DataBase();
    await Userdata();

    App.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
