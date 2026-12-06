import express from "express";
import { Signup, Login, verification, logout, } from "../Controller/userController.js";
import { extractPDFText } from "../Controller/pdfController.js";
import upload from "../Middlewire/multter.js";
import { getVocalLabVoices, generateVocalLabSpeech, } from "../Controller/voicecontrolller.js";
import EvaluateInterview from "../Controller/evaluateInterview_controller.js";
const Routers = express.Router();
Routers.route("/signup").post(Signup);
Routers.route("/Login").post(Login);
Routers.route("/extractPDFText").post(upload.single("pdf"), extractPDFText);
Routers.get("/voices", getVocalLabVoices);
Routers.post("/tts", generateVocalLabSpeech);
Routers.route("/EvaluateInterview").post(EvaluateInterview);
Routers.get("/checkAuth", verification);
Routers.route("/logout").post(logout);
export default Routers;
//# sourceMappingURL=userRouter.js.map