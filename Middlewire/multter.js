// import multer from "multer";
// import path from "path";
// import fs from "fs";
// // Create uploads folder if it doesn't exist
// const uploadPath = "uploads";
// if (!fs.existsSync(uploadPath)) {
//   fs.mkdirSync(uploadPath, { recursive: true });
// }
// // Storage configuration
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, uploadPath);
//   },
//   filename: (req, file, cb) => {
//     const uniqueName = `${Date.now()}-${Math.round(
//       Math.random() * 1e9,
//     )}${path.extname(file.originalname)}`;
//     cb(null, uniqueName);
//   },
// });
// // Only allow PDF files
// const fileFilter = (req: any, file: Express.Multer.File, cb: any) => {
//   if (file.mimetype === "application/pdf") {
//     cb(null, true);
//   } else {
//     cb(new Error("Only PDF files are allowed!"), false);
//   }
// };
// // Multer configuration
// const upload = multer({
//   storage,
//   fileFilter,
//   limits: {
//     fileSize: 5 * 1024 * 1024, // 5 MB
//   },
// });
// export default upload;
import multer from "multer";
const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: {
        fileSize: 10 * 1024 * 1024,
    },
});
export default upload;
//# sourceMappingURL=multter.js.map