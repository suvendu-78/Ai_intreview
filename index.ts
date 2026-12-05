import App from "./App.js";
import { DataBase } from "./DB/database.js";
import { Userdata } from "./Models/usermodel.js";
DataBase()
  .then(() => {
    Userdata();
    App.listen(process.env.PORT, () => {
      console.log(`listen successfully at port :${process.env.PORT}`);
    });
  })
  .catch((error) => {
    console.log(error);
  });
