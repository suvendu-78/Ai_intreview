// import App from "./App.js";
// import { DataBase } from "./DB/database.js";
// import { Userdata } from "./Models/usermodel.js";
// <<<<<<< HEAD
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
// // import App from "./App.js";
// // import { DataBase } from "./DB/database.js";
// // import { Userdata } from "./Models/usermodel.js";
// // const PORT = Number(process.env.PORT) || 5000;
// // const startServer = async () => {
// //     try {
// //         // Connect to the database
// //         await DataBase();
// //         // Initialize user data
// //         await Userdata();
// //         // Start the server
// //         App.listen(PORT, "0.0.0.0", () => {
// //             console.log(`Server running on port ${PORT}`);
// //         });
// //     }
// //     catch (error) {
// //         console.error("Server startup failed:", error);
// //         process.exit(1);
// //     }
// // };
// // startServer();
// =======
// const PORT = Number(process.env.PORT) || 5000;
// const startServer = async () => {
//   try {
//     // Connect to the database
//     await DataBase();
//     // Initialize user data
//     await Userdata();
//     // Start the server
//     App.listen(PORT, "0.0.0.0", () => {
//       console.log(`Server running on port ${PORT}`);
//     });
//   } catch (error) {
//     console.error("Server startup failed:", error);
//     process.exit(1);
//   }
// };
// startServer();
// >>>>>>> c0e1529 (update)
// //# sourceMappingURL=index.js.map

import App from "./App.js";
import { DataBase } from "./DB/database.js";
import { Userdata } from "./Models/usermodel.js";

const PORT = Number(process.env.PORT) || 5000;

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
