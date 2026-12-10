// import { createRequire } from "module";
// import groq from "../Utils/grog.js";
// const require = createRequire(import.meta.url);
// const pdf = require("pdf-parse");
// const extractPDFText = async (req: any, res: any) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({
//         success: false,
//         message: "Please upload a PDF file",
//       });
//     }
//     console.log(req.file);
//     console.log("Resume upload started:", req.file.originalname);
//     const pdfBuffer = req.file.buffer;
//     if (!pdfBuffer || pdfBuffer.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: "Uploaded PDF is empty",
//       });
//     }
//     const pdfSignature = pdfBuffer.subarray(0, 5).toString("ascii");
//     if (pdfSignature !== "%PDF-") {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid PDF file. Please upload a valid PDF.",
//       });
//     }
//     let resumeText = "";
//     try {
//       const pdfData = await pdf(pdfBuffer);
//       resumeText = pdfData.text || "";
//       console.log("PDF pages:", pdfData.numpages);
//       console.log("Extracted characters:", resumeText.length);
//     } catch (pdfError: any) {
//       console.error("PDF EXTRACTION ERROR:", pdfError);
//       return res.status(400).json({
//         success: false,
//         message:
//           "Unable to read this PDF. Please upload another text-based PDF.",
//       });
//     }
//     if (!resumeText.trim() || resumeText.trim().length < 50) {
//       return res.status(400).json({
//         success: false,
//         message:
//           "Could not extract sufficient text. Please upload a readable resume PDF.",
//       });
//     }
//     console.log("PDF text extracted successfully");
//     if (!process.env.GROQ_API_KEY) {
//       throw new Error("GROQ_API_KEY is missing from environment variables");
//     }
//     const completion = await groq.chat.completions.create({
//       model: "openai/gpt-oss-120b",
//       messages: [
//         {
//           role: "system",
//           content: `
// You are a professional, friendly and experienced technical interviewer.
// Analyze the candidate's resume and prepare a personalized interview.
// STEP 1: IDENTIFY CANDIDATE
// - Extract the candidate's actual full name from the resume.
// - Never invent a candidate's name.
// - If the name cannot be identified, use "Candidate".
// STEP 2: INTRODUCTION
// - Greet the candidate using their name.
// - Welcome them to the interview.
// - Mention that you have reviewed their resume.
// - Ask: "Could you please introduce yourself?"
// - This must be the first interview question.
// - Do not count the introduction as one of the 10 technical questions.
// STEP 3: GENERATE 10 PERSONALIZED QUESTIONS
// Generate exactly 10 questions based on the candidate's resume.
// Question requirements:
// - Questions must be based on actual resume skills.
// - Ask about technical skills and projects.
// - Include practical implementation scenarios.
// - Include coding and problem-solving questions where relevant.
// - Include frontend, backend, database and API questions only when supported by the resume.
// - Ask about project architecture and technical decisions.
// - Progress from easy to medium to difficult.
// - Avoid repetitive and unrelated questions.
// - Keep questions natural and concise.
// - Do not invent skills or experience.
// INTERVIEW FLOW:
// 1. Greet the candidate.
// 2. Ask for self-introduction.
// 3. Ask the 10 technical questions one by one.
// 4. Wait for the candidate's answer before asking the next question.
// RETURN ONLY VALID JSON:
// {
//   "candidateName": "Candidate full name",
//   "greeting": "Hello Candidate! Welcome to your interview. I have reviewed your resume. Let's begin with a quick introduction.",
//   "introductionQuestion": "Could you please introduce yourself?",
//   "questions": [
//     {
//       "id": 1,
//       "question": "Question text",
//       "topic": "React",
//       "difficulty": "Easy",
//       "reason": "Why this question is relevant to the resume"
//     }
//   ]
// }
// IMPORTANT:
// - Return exactly 10 question objects.
// - Use valid JSON.
// - Do not return Markdown.
// - Do not add explanations outside JSON.
//           `,
//         },
//         {
//           role: "user",
//           content: `
// Analyze this candidate's resume:
// ${resumeText.slice(0, 15000)}
// Identify the candidate and generate the personalized interview JSON.
//           `,
//         },
//       ],
//       temperature: 0.3,
//       max_completion_tokens: 3000,
//       response_format: {
//         type: "json_object",
//       },
//     });
//     const aiResponse = completion.choices[0]?.message?.content;
//     if (!aiResponse) {
//       throw new Error("Groq returned an empty response");
//     }
//     let aiData;
//     try {
//       aiData = JSON.parse(aiResponse);
//     } catch (error: any) {
//       console.error("Invalid Groq JSON:", aiResponse);
//       throw new Error("Groq returned invalid JSON");
//     }
//     if (
//       !aiData.candidateName ||
//       !aiData.greeting ||
//       !aiData.introductionQuestion ||
//       !Array.isArray(aiData.questions) ||
//       aiData.questions.length !== 10
//     ) {
//       throw new Error("AI returned an incomplete interview response");
//     }
//     const validQuestions = aiData.questions.every(
//       (question: any) =>
//         question &&
//         question.id &&
//         question.question &&
//         question.topic &&
//         question.difficulty &&
//         question.reason,
//     );
//     if (!validQuestions) {
//       throw new Error("AI generated incomplete interview questions");
//     }
//     console.log("Interview generated successfully:", aiData.candidateName);
//     return res.status(200).json({
//       success: true,
//       message: "Resume analyzed successfully",
//       candidateName: aiData.candidateName,
//       greeting: aiData.greeting,
//       introductionQuestion: aiData.introductionQuestion,
//       questions: aiData.questions,
//       text: resumeText,
//     });
//   } catch (error: any) {
//     console.error("========== RESUME PROCESSING ERROR ==========");
//     console.error("Message:", error.message);
//     console.error("Status:", error.status);
//     console.error("Code:", error.code);
//     console.error("Stack:", error.stack);
//     console.error("==============================================");
//     if (error.status === 401 || error.status === 403) {
//       return res.status(502).json({
//         success: false,
//         message: "AI authentication failed. Check your Groq API key.",
//       });
//     }
//     if (error.status === 429) {
//       return res.status(503).json({
//         success: false,
//         message: "AI rate limit reached. Please try again later.",
//       });
//     }
//     if (error.status >= 500) {
//       return res.status(502).json({
//         success: false,
//         message: "AI service is temporarily unavailable.",
//       });
//     }
//     return res.status(500).json({
//       success: false,
//       message: "Resume processing failed",
//       error: process.env.NODE_ENV === "development" ? error.message : undefined,
//     });
//   }
// };
// export { extractPDFText };
import { createRequire } from "module";
import groq from "../Utils/grog.js";
const require = createRequire(import.meta.url);
const pdfjsLib = require("pdfjs-dist/legacy/build/pdf.js");
const pdfWorkerPath = require.resolve("pdfjs-dist/legacy/build/pdf.worker.js");
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerPath;
const extractResumeText = async (buffer) => {
    const pdfData = new Uint8Array(buffer);
    const loadingTask = pdfjsLib.getDocument({
        data: pdfData,
        useSystemFonts: true,
        isEvalSupported: false,
        disableFontFace: true,
    });
    let pdfDocument = null;
    try {
        pdfDocument = await loadingTask.promise;
        console.log("PDF pages:", pdfDocument.numPages);
        const extractedPages = [];
        for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber++) {
            const page = await pdfDocument.getPage(pageNumber);
            const content = await page.getTextContent();
            const pageText = content.items
                .map((item) => (typeof item.str === "string" ? item.str : ""))
                .join(" ");
            extractedPages.push(pageText);
            console.log(`Page ${pageNumber} extracted`);
        }
        return extractedPages.join("\n");
    }
    finally {
        if (pdfDocument) {
            await pdfDocument.destroy();
        }
        else {
            await loadingTask.destroy();
        }
    }
};
const extractPDFText = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a PDF file",
            });
        }
        console.log("Resume upload started:", req.file.originalname);
        console.log("File size:", req.file.size);
        console.log("Mimetype:", req.file.mimetype);
        const pdfBuffer = req.file.buffer;
        if (!pdfBuffer || pdfBuffer.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Uploaded PDF is empty",
            });
        }
        const pdfSignature = pdfBuffer.subarray(0, 5).toString("ascii");
        if (pdfSignature !== "%PDF-") {
            return res.status(400).json({
                success: false,
                message: "Invalid PDF file. Please upload a valid PDF.",
            });
        }
        let resumeText = "";
        try {
            resumeText = await extractResumeText(pdfBuffer);
            console.log("PDF text extracted successfully");
            console.log("Extracted characters:", resumeText.length);
        }
        catch (pdfError) {
            console.error("PDF EXTRACTION ERROR:", pdfError);
            return res.status(422).json({
                success: false,
                message: "Unable to extract text from this PDF. Please upload a readable resume PDF.",
            });
        }
        if (!resumeText.trim() || resumeText.trim().length < 50) {
            return res.status(400).json({
                success: false,
                message: "Could not extract sufficient text. Please upload a readable, text-based resume PDF.",
            });
        }
        console.log("Resume extraction completed");
        if (!process.env.AI_Api_key?.trim()) {
            throw new Error("AI_Api_key is missing or empty in environment variables");
        }
        const groqClient = groq();
        const completion = await groqClient.chat.completions.create({
            model: "openai/gpt-oss-120b",
            messages: [
                {
                    role: "system",
                    content: `
You are a professional, friendly and experienced technical interviewer.

Analyze the candidate's resume and prepare a personalized interview.

STEP 1: IDENTIFY CANDIDATE

- Extract the candidate's actual full name from the resume.
- Never invent a candidate's name.
- If the name cannot be identified, use "Candidate".

STEP 2: INTRODUCTION

- Greet the candidate using their name.
- Welcome them to the interview.
- Mention that you have reviewed their resume.
- Ask: "Could you please introduce yourself?"
- This must be the first interview question.
- Do not count the introduction as one of the 10 technical questions.

STEP 3: GENERATE 10 PERSONALIZED QUESTIONS

Generate exactly 10 questions based on the candidate's resume.

Question requirements:

- Questions must be based on actual resume skills.
- Ask about technical skills and projects.
- Include practical implementation scenarios.
- Include coding and problem-solving questions where relevant.
- Include frontend, backend, database and API questions only when supported by the resume.
- Ask about project architecture and technical decisions.
- Progress from easy to medium to difficult.
- Avoid repetitive and unrelated questions.
- Keep questions natural and concise.
- Do not invent skills or experience.

INTERVIEW FLOW:

1. Greet the candidate.
2. Ask for self-introduction.
3. Ask the 10 technical questions one by one.
4. Wait for the candidate's answer before asking the next question.

RETURN ONLY VALID JSON:

{
  "candidateName": "Candidate full name",
  "greeting": "Hello Candidate! Welcome to your interview. I have reviewed your resume. Let's begin with a quick introduction.",
  "introductionQuestion": "Could you please introduce yourself?",
  "questions": [
    {
      "id": 1,
      "question": "Question text",
      "topic": "React",
      "difficulty": "Easy",
      "reason": "Why this question is relevant to the resume"
    }
  ]
}

IMPORTANT:

- Return exactly 10 question objects.
- Use valid JSON.
- Do not return Markdown.
- Do not add explanations outside JSON.
          `,
                },
                {
                    role: "user",
                    content: `
Analyze this candidate's resume:

${resumeText.slice(0, 15000)}

Identify the candidate and generate the personalized interview JSON.
          `,
                },
            ],
            temperature: 0.3,
            max_completion_tokens: 3000,
            response_format: {
                type: "json_object",
            },
        });
        const aiResponse = completion.choices?.[0]?.message?.content;
        if (typeof aiResponse !== "string" || !aiResponse.trim()) {
            throw new Error("Groq returned an empty response");
        }
        let aiData;
        try {
            aiData = JSON.parse(aiResponse);
        }
        catch (error) {
            console.error("Invalid Groq JSON:", aiResponse);
            throw new Error("Groq returned invalid JSON");
        }
        if (!aiData.candidateName ||
            !aiData.greeting ||
            !aiData.introductionQuestion ||
            !Array.isArray(aiData.questions) ||
            aiData.questions.length !== 10) {
            throw new Error("AI returned an incomplete interview response");
        }
        const validQuestions = aiData.questions.every((question, index) => question &&
            question.id === index + 1 &&
            question.question &&
            question.topic &&
            question.difficulty &&
            question.reason);
        if (!validQuestions) {
            throw new Error("AI generated incomplete interview questions");
        }
        console.log("Interview generated successfully:", aiData.candidateName);
        return res.status(200).json({
            success: true,
            message: "Resume analyzed successfully",
            candidateName: aiData.candidateName,
            greeting: aiData.greeting,
            introductionQuestion: aiData.introductionQuestion,
            questions: aiData.questions,
            text: resumeText,
        });
    }
    catch (error) {
        console.error("========== RESUME PROCESSING ERROR ==========");
        console.error("Message:", error.message);
        console.error("Status:", error.status);
        console.error("Code:", error.code);
        console.error("Stack:", error.stack);
        console.error("==============================================");
        if (error.status === 401 || error.status === 403) {
            return res.status(502).json({
                success: false,
                message: "AI authentication failed. Check your Groq API key.",
            });
        }
        if (error.status === 429) {
            return res.status(503).json({
                success: false,
                message: "AI rate limit reached. Please try again later.",
            });
        }
        if (error.status >= 500) {
            return res.status(502).json({
                success: false,
                message: "AI service is temporarily unavailable.",
            });
        }
        return res.status(500).json({
            success: false,
            message: "Resume processing failed",
            error: process.env.NODE_ENV === "development" ? error.message : undefined,
        });
    }
};
export { extractPDFText };
//# sourceMappingURL=pdfController.js.map