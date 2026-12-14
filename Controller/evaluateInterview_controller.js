// import Async from "../Utils/Async.js";
// import ApiError from "../Utils/ApiError.js";
// import ApiResponse from "../Utils/Apiresponse.js";
// import groq from "../Utils/grog.js";
// import { pool } from "../DB/database.js";
// const PASSING_SCORE = 6;
// const MAX_SCORE = 10;
// interface InterviewQuestion {
//   questionNumber: number;
//   question: string;
//   answer: string;
// }
// interface AIQuestionEvaluation {
//   questionNumber: number;
//   score: number;
//   status?: string;
//   feedback?: string;
//   missingConcepts?: string[];
//   idealAnswer?: string;
// }
// interface AIEvaluation {
//   overallFeedback?: string;
//   strengths?: string[];
//   weaknesses?: string[];
//   recommendations?: string[];
//   questionEvaluations?: AIQuestionEvaluation[];
// }
// const EvaluateInterview = Async(async (req: any, res: any) => {
//   const { questionsAndAnswers, duration, user } = req.body;
//   // 1. Validate user
//   if (
//     !user ||
//     typeof user.email !== "string" ||
//     !user.email.trim() ||
//     typeof user.name !== "string" ||
//     !user.name.trim()
//   ) {
//     throw new ApiError(400, "User email and name are required!");
//   }
//   // 2. Validate questions
//   if (!Array.isArray(questionsAndAnswers) || questionsAndAnswers.length === 0) {
//     throw new ApiError(400, "Questions and answers are required!");
//   }
//   for (const item of questionsAndAnswers) {
//     if (!item || typeof item.question !== "string" || !item.question.trim()) {
//       throw new ApiError(400, "Every interview question must be valid.");
//     }
//     if (item.answer !== undefined && typeof item.answer !== "string") {
//       throw new ApiError(400, "Every answer must be a string.");
//     }
//   }
//   // 3. Prepare interview data
//   const interviewData: InterviewQuestion[] = questionsAndAnswers.map(
//     (item: any, index: number) => ({
//       questionNumber: Number(item.questionNumber) || index + 1,
//       question: item.question.trim(),
//       answer: item.answer?.trim() || "",
//     }),
//   );
//   // 4. Check API key
//   if (!process.env.AI_Api_key?.trim()) {
//     throw new ApiError(
//       500,
//       "AI_Api_key is missing from environment variables.",
//     );
//   }
//   // 5. AI evaluation prompt
//   const prompt = `
// You are an experienced technical interviewer.
// Evaluate the candidate's answers fairly.
// The candidate may be a fresher.
// EVALUATION CRITERIA:
// 1. Technical correctness.
// 2. Understanding of the concept.
// 3. Relevance to the question.
// 4. Problem-solving ability.
// 5. Clarity of explanation.
// IMPORTANT RULES:
// - Evaluate every question individually.
// - Return exactly one evaluation for every question.
// - Give each answer an integer score between 0 and 10.
// - Unanswered questions must receive score 0.
// - Do not assume knowledge not demonstrated.
// - Do not reward irrelevant answers.
// - Evaluate technical meaning, not grammar or accent.
// - Give constructive and specific feedback.
// - Identify missing concepts.
// - Provide an ideal answer for every question.
// - Return ONLY a valid JSON object.
// - Do not use Markdown or code fences.
// - Do not include explanations outside the JSON object.
// QUESTIONS AND ANSWERS:
// ${JSON.stringify(interviewData, null, 2)}
// RETURN THIS JSON STRUCTURE:
// {
//   "overallFeedback": "Overall interview feedback",
//   "strengths": ["Strength 1"],
//   "weaknesses": ["Weakness 1"],
//   "recommendations": ["Recommendation 1"],
//   "questionEvaluations": [
//     {
//       "questionNumber": 1,
//       "score": 0,
//       "status": "Correct / Partially Correct / Incorrect / Not Answered",
//       "feedback": "Detailed evaluation",
//       "missingConcepts": ["Missing concept"],
//       "idealAnswer": "An improved answer"
//     }
//   ]
// }
// Return one evaluation for every supplied question.
// Use the supplied questionNumber values.
// Scores must be integers between 0 and 10.
// Return valid JSON only.
// `;
//   // 6. Call Groq AI
//   const groqClient = groq();
//   const completion = await groqClient.chat.completions.create({
//     model: "openai/gpt-oss-120b",
//     temperature: 0.2,
//     messages: [
//       {
//         role: "system",
//         content: `
// You are a professional technical interviewer.
// Return ONLY a valid JSON object.
// Do not use Markdown or code fences.
// Do not write anything outside JSON.
//         `,
//       },
//       {
//         role: "user",
//         content: prompt,
//       },
//     ],
//   });
//   const aiResponse = completion.choices?.[0]?.message?.content;
//   if (typeof aiResponse !== "string" || !aiResponse.trim()) {
//     throw new ApiError(500, "AI evaluation response is empty!");
//   }
//   // 7. Parse AI response safely
//   let evaluation: AIEvaluation;
//   try {
//     const cleanedResponse = aiResponse
//       .trim()
//       .replace(/^```json\s*/i, "")
//       .replace(/^```\s*/i, "")
//       .replace(/\s*```$/i, "");
//     const startIndex = cleanedResponse.indexOf("{");
//     const endIndex = cleanedResponse.lastIndexOf("}");
//     if (startIndex === -1 || endIndex === -1) {
//       throw new Error("JSON object not found in AI response");
//     }
//     const jsonString = cleanedResponse.slice(startIndex, endIndex + 1);
//     evaluation = JSON.parse(jsonString);
//   } catch (error) {
//     console.error("AI JSON parsing error:", error);
//     console.error("AI raw response:", aiResponse);
//     throw new ApiError(500, "AI returned an invalid evaluation response!");
//   }
//   if (!evaluation || !Array.isArray(evaluation.questionEvaluations)) {
//     throw new ApiError(500, "AI did not return valid question evaluations.");
//   }
//   // 8. Evaluate individual questions
//   const questionEvaluations = interviewData.map((item) => {
//     const candidateAnswer = item.answer;
//     const unanswered = !candidateAnswer.trim();
//     const feedback = evaluation.questionEvaluations?.find(
//       (entry) => Number(entry.questionNumber) === Number(item.questionNumber),
//     );
//     const aiScore = Number(feedback?.score);
//     const score = unanswered
//       ? 0
//       : Number.isFinite(aiScore)
//         ? Math.min(MAX_SCORE, Math.max(0, Math.round(aiScore)))
//         : 0;
//     const isSatisfied =
//       !unanswered && Boolean(feedback) && score >= PASSING_SCORE;
//     let status = "Incorrect";
//     if (unanswered) {
//       status = "Not Answered";
//     } else if (score >= 8) {
//       status = "Correct";
//     } else if (score >= PASSING_SCORE) {
//       status = "Partially Correct";
//     }
//     return {
//       questionNumber: item.questionNumber,
//       question: item.question,
//       candidateAnswer,
//       score,
//       maxScore: MAX_SCORE,
//       isSatisfied,
//       status,
//       feedback: unanswered
//         ? "You did not answer this question."
//         : feedback?.feedback || "Your answer needs further improvement.",
//       missingConcepts: Array.isArray(feedback?.missingConcepts)
//         ? feedback.missingConcepts
//         : [],
//       idealAnswer: feedback?.idealAnswer || "",
//     };
//   });
//   // 9. Calculate overall result
//   const totalQuestions = questionEvaluations.length;
//   const totalObtained = questionEvaluations.reduce(
//     (sum, item) => sum + item.score,
//     0,
//   );
//   const totalMarks = totalQuestions * MAX_SCORE;
//   const overallScore = Number((totalObtained / totalQuestions).toFixed(1));
//   const overallPercentage = Math.round((totalObtained / totalMarks) * 100);
//   const satisfiedQuestions = questionEvaluations.filter(
//     (item) => item.isSatisfied,
//   );
//   const unsatisfiedQuestions = questionEvaluations.filter(
//     (item) => !item.isSatisfied,
//   );
//   const answeredQuestions = questionEvaluations.filter(
//     (item) => item.candidateAnswer.trim().length > 0,
//   ).length;
//   const interviewDate = new Date();
//   // 10. Complete evaluation response
//   const result = {
//     overallScore,
//     maxOverallScore: MAX_SCORE,
//     overallPercentage,
//     totalObtained,
//     totalMarks,
//     passingScore: PASSING_SCORE,
//     totalQuestions,
//     answeredQuestions,
//     satisfiedCount: satisfiedQuestions.length,
//     unsatisfiedCount: unsatisfiedQuestions.length,
//     duration: duration || "Not provided",
//     interviewDate,
//     overallFeedback: evaluation.overallFeedback || "",
//     strengths: Array.isArray(evaluation.strengths) ? evaluation.strengths : [],
//     weaknesses: Array.isArray(evaluation.weaknesses)
//       ? evaluation.weaknesses
//       : [],
//     recommendations: Array.isArray(evaluation.recommendations)
//       ? evaluation.recommendations
//       : [],
//     questionEvaluations,
//     unsatisfiedQuestions,
//     satisfiedQuestions,
//   };
//   // 11. Save ONLY five-column data in PostgreSQL
//   const savedResult = await pool.query(
//     `
//       INSERT INTO public.user_result (
//         email,
//         name,
//         result,
//         created_at
//       )
//       VALUES ($1, $2, $3, $4)
//       RETURNING id, email, name, result, created_at;
//     `,
//     [user.email.trim(), user.name.trim(), overallScore, interviewDate],
//   );
//   // 12. Return complete evaluation
//   return res.status(200).json(
//     new ApiResponse(
//       200,
//       {
//         ...result,
//         databaseId: savedResult.rows[0].id,
//         savedAt: savedResult.rows[0].created_at,
//       },
//       "Interview evaluated and result saved successfully!",
//     ),
//   );
// });
// export default EvaluateInterview;
import Async from "../Utils/Async.js";
import ApiError from "../Utils/ApiError.js";
import ApiResponse from "../Utils/Apiresponse.js";
import groq from "../Utils/grog.js";
import { pool } from "../DB/database.js";
const groqClient = groq();
const PASSING_SCORE = 6;
const MAX_SCORE = 10;
const BATCH_SIZE = 3;
const MAX_RETRIES = 2;
const parseAIResponse = (content) => {
    let cleanedContent = content.trim();
    cleanedContent = cleanedContent
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/, "")
        .trim();
    const firstBrace = cleanedContent.indexOf("{");
    const lastBrace = cleanedContent.lastIndexOf("}");
    if (firstBrace === -1 || lastBrace === -1) {
        throw new Error("AI response does not contain valid JSON.");
    }
    const jsonString = cleanedContent.substring(firstBrace, lastBrace + 1);
    return JSON.parse(jsonString);
};
const createBatches = (items, batchSize) => {
    const batches = [];
    for (let i = 0; i < items.length; i += batchSize) {
        batches.push(items.slice(i, i + batchSize));
    }
    return batches;
};
const EvaluateInterview = Async(async (req, res) => {
    // 1. Get request data
    const { questionsAndAnswers, duration, user, completedAt, interviewId } = req.body;
    // 2. Validate user
    if (!user || !user.email || !user.name) {
        throw new ApiError(400, "User name and email are required.");
    }
    if (typeof user.email !== "string" ||
        typeof user.name !== "string" ||
        !user.email.trim() ||
        !user.name.trim()) {
        throw new ApiError(400, "Invalid user details.");
    }
    // 3. Validate questions
    if (!Array.isArray(questionsAndAnswers) || questionsAndAnswers.length === 0) {
        throw new ApiError(400, "Interview questions are required.");
    }
    // 4. Prepare interview questions
    const interviewData = questionsAndAnswers.map((item, index) => ({
        questionNumber: Number(item.questionNumber ?? index + 1),
        question: String(item.question ?? "").trim(),
        answer: String(item.answer ?? "").trim(),
    }));
    const invalidQuestion = interviewData.some((item) => !Number.isInteger(item.questionNumber) ||
        item.questionNumber < 1 ||
        !item.question);
    if (invalidQuestion) {
        throw new ApiError(400, "Invalid interview question data.");
    }
    // 5. Separate answered and unanswered questions
    const answeredQuestionsData = interviewData.filter((item) => item.answer.length > 0);
    // 6. Create batches
    const batches = createBatches(answeredQuestionsData, BATCH_SIZE);
    const aiEvaluations = [];
    // 7. Evaluate each batch
    for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
        // FIX: Check whether currentBatch is undefined
        const currentBatch = batches[batchIndex];
        if (!currentBatch || currentBatch.length === 0) {
            continue;
        }
        const prompt = `
You are an experienced technical interviewer.

Evaluate the candidate's answers carefully.

QUESTIONS AND ANSWERS:
${JSON.stringify(currentBatch, null, 2)}

For every question, return:

{
  "questionEvaluations": [
    {
      "questionNumber": 1,
      "score": 7,
      "feedback": "Specific feedback about the answer.",
      "missingConcepts": ["Missing concept"],
      "idealAnswer": "A concise correct answer."
    }
  ]
}

IMPORTANT RULES:

1. Return exactly ${currentBatch.length} evaluations.
2. Do not skip any question.
3. Preserve the original questionNumber.
4. Scores must be integers between 0 and 10.
5. Evaluate technical correctness, completeness and clarity.
6. Do not give high scores to incorrect answers.
7. Keep feedback concise.
8. Keep idealAnswer concise.
9. Return only valid JSON.
10. Do not use Markdown code fences.
`;
        let batchEvaluation = null;
        let lastError = null;
        // 8. Retry if AI returns invalid JSON
        for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            try {
                console.log(`Evaluating batch ${batchIndex + 1}/${batches.length}, attempt ${attempt}`);
                const completion = await groqClient.chat.completions.create({
                    model: "openai/gpt-oss-120b",
                    temperature: 0.2,
                    max_completion_tokens: 6000,
                    messages: [
                        {
                            role: "system",
                            content: "You are a technical interviewer. Return only a valid JSON object. Never use Markdown.",
                        },
                        {
                            role: "user",
                            content: prompt,
                        },
                    ],
                });
                const message = completion.choices[0]?.message?.content;
                const finishReason = completion.choices[0]?.finish_reason;
                if (!message || typeof message !== "string") {
                    throw new Error("AI returned an empty response.");
                }
                if (finishReason === "length") {
                    throw new Error("AI response was truncated due to token limit.");
                }
                console.log("Groq finish reason:", finishReason);
                const parsedResponse = parseAIResponse(message);
                const batchResults = parsedResponse.questionEvaluations;
                if (!Array.isArray(batchResults) ||
                    batchResults.length !== currentBatch.length) {
                    throw new Error("AI returned an incorrect number of evaluations.");
                }
                // Validate every question in the batch
                const validEvaluations = currentBatch.every((question) => {
                    const evaluation = batchResults.find((item) => item.questionNumber === question.questionNumber);
                    return (evaluation !== undefined &&
                        typeof evaluation.score === "number" &&
                        Number.isInteger(evaluation.score) &&
                        evaluation.score >= 0 &&
                        evaluation.score <= MAX_SCORE &&
                        typeof evaluation.feedback === "string" &&
                        Array.isArray(evaluation.missingConcepts) &&
                        typeof evaluation.idealAnswer === "string");
                });
                if (!validEvaluations) {
                    throw new Error("AI returned missing or invalid question evaluations.");
                }
                batchEvaluation = parsedResponse;
                break;
            }
            catch (error) {
                lastError = error;
                console.error(`Batch ${batchIndex + 1}, attempt ${attempt} failed:`, error.message);
            }
        }
        // 9. Stop if batch evaluation failed
        if (!batchEvaluation) {
            console.error("Final batch error:", lastError);
            throw new ApiError(500, `AI evaluation failed for batch ${batchIndex + 1}. Please retry.`);
        }
        aiEvaluations.push(...batchEvaluation.questionEvaluations);
    }
    // 10. Build final question evaluations
    const questionEvaluations = interviewData.map((question) => {
        // Unanswered question
        if (!question.answer) {
            return {
                questionNumber: question.questionNumber,
                score: 0,
                status: "Not Answered",
                feedback: "You did not provide an answer.",
                missingConcepts: [],
                idealAnswer: "Please provide an answer to this question.",
            };
        }
        const evaluation = aiEvaluations.find((item) => item.questionNumber === question.questionNumber);
        if (!evaluation) {
            throw new ApiError(500, `Evaluation missing for question ${question.questionNumber}.`);
        }
        let status = "Incorrect";
        if (evaluation.score >= 8) {
            status = "Correct";
        }
        else if (evaluation.score >= PASSING_SCORE) {
            status = "Partially Correct";
        }
        return {
            ...evaluation,
            status,
        };
    });
    // 11. Calculate results
    const totalQuestions = interviewData.length;
    const totalObtained = questionEvaluations.reduce((total, item) => total + item.score, 0);
    const totalMarks = totalQuestions * MAX_SCORE;
    const overallScore = totalQuestions > 0
        ? Number((totalObtained / totalQuestions).toFixed(1))
        : 0;
    const overallPercentage = totalMarks > 0
        ? Number(((totalObtained / totalMarks) * 100).toFixed(1))
        : 0;
    const answeredCount = answeredQuestionsData.length;
    const unansweredCount = totalQuestions - answeredCount;
    const correctCount = questionEvaluations.filter((item) => item.status === "Correct").length;
    const partiallyCorrectCount = questionEvaluations.filter((item) => item.status === "Partially Correct").length;
    const incorrectCount = questionEvaluations.filter((item) => item.status === "Incorrect").length;
    const passed = overallScore >= PASSING_SCORE;
    // 12. Generate overall feedback locally
    let overallFeedback = "";
    if (overallScore >= 8) {
        overallFeedback =
            "Excellent performance! You demonstrated strong technical knowledge and understanding.";
    }
    else if (overallScore >= 6) {
        overallFeedback =
            "Good performance! You understand several important concepts, but some areas need improvement.";
    }
    else if (overallScore >= 4) {
        overallFeedback =
            "Your performance needs improvement. Focus on strengthening your fundamentals and practicing technical questions.";
    }
    else {
        overallFeedback =
            "You need more preparation. Revise fundamental concepts and practice answering technical questions regularly.";
    }
    if (unansweredCount > 0) {
        overallFeedback += ` You also left ${unansweredCount} question(s) unanswered.`;
    }
    // 13. Generate strengths and weaknesses
    const strengths = questionEvaluations
        .filter((item) => item.score >= 8)
        .map((item) => `Question ${item.questionNumber}: ${item.feedback}`);
    const weaknesses = questionEvaluations
        .filter((item) => item.score < 6)
        .map((item) => `Question ${item.questionNumber}: ${item.feedback}`);
    const recommendations = [];
    if (incorrectCount > 0) {
        recommendations.push("Revise the concepts related to incorrect answers.");
    }
    if (partiallyCorrectCount > 0) {
        recommendations.push("Improve the completeness and clarity of partially correct answers.");
    }
    if (unansweredCount > 0) {
        recommendations.push("Try to answer every interview question.");
    }
    if (overallScore < 8) {
        recommendations.push("Practice technical interview questions regularly.");
    }
    if (recommendations.length === 0) {
        recommendations.push("Continue practicing to maintain your technical performance.");
    }
    // 14. Prepare interview date
    const parsedDate = completedAt ? new Date(completedAt) : new Date();
    const interviewDate = Number.isNaN(parsedDate.getTime())
        ? new Date()
        : parsedDate;
    // 15. Save result in PostgreSQL
    // Only uses your existing five-column table.
    const savedResult = await pool.query(`INSERT INTO public.user_result
      (email, name, result, created_at)
     VALUES ($1, $2, $3, $4)
     RETURNING id, email, name, result, created_at`, [user.email.trim(), user.name.trim(), overallScore, interviewDate]);
    const databaseResult = savedResult.rows[0];
    // 16. Prepare final response
    const finalResult = {
        interviewId: interviewId || null,
        user: {
            name: user.name.trim(),
            email: user.email.trim(),
        },
        totalQuestions,
        answeredQuestions: answeredCount,
        unansweredQuestions: unansweredCount,
        duration: duration ?? 0,
        totalObtained,
        totalMarks,
        overallScore,
        overallPercentage,
        passingScore: PASSING_SCORE,
        passed,
        correctCount,
        partiallyCorrectCount,
        incorrectCount,
        overallFeedback,
        strengths,
        weaknesses,
        recommendations,
        questionEvaluations,
        databaseId: databaseResult.id,
        savedAt: databaseResult.created_at,
    };
    // 17. Send response
    return res
        .status(200)
        .json(new ApiResponse(200, finalResult, "Interview evaluated and result saved successfully."));
});
export default EvaluateInterview;
//# sourceMappingURL=evaluateInterview_controller.js.map