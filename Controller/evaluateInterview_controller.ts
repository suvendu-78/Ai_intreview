// // import Async from "../Utils/Async.js";
// // import ApiError from "../Utils/ApiError.js";
// // import ApiResponse from "../Utils/Apiresponse.js";
// // import Groq from "groq-sdk";

// // const groq = new Groq({
// //   apiKey: process.env.AI_Api_key,
// // });

// // const EvaluateInterview = Async(async (req: any, res: any) => {
// //   const { questionsAndAnswers, duration } = req.body;

// //   if (!Array.isArray(questionsAndAnswers) || questionsAndAnswers.length === 0) {
// //     throw new ApiError(400, "Questions and answers are required!");
// //   }

// //   const prompt = `
// // You are an experienced technical interviewer.

// // Evaluate the candidate's answers for each interview question.

// // Evaluate based on:
// // 1. Technical correctness
// // 2. Understanding of the concept
// // 3. Relevance to the question
// // 4. Problem-solving ability
// // 5. Clarity of explanation

// // IMPORTANT:
// // - Evaluate each answer individually.
// // - Do not give marks for unanswered questions.
// // - Be fair to fresher candidates.
// // - Do not assume knowledge that the candidate has not demonstrated.
// // - Give constructive feedback.
// // - Return ONLY valid JSON.

// // INTERVIEW QUESTIONS AND ANSWERS:

// // ${JSON.stringify(questionsAndAnswers, null, 2)}

// // Return the response in this JSON format:

// // {
// //   "overallScore": 0,
// //   "overallFeedback": "Overall interview feedback",
// //   "strengths": ["strength 1", "strength 2"],
// //   "weaknesses": ["weakness 1", "weakness 2"],
// //   "recommendations": ["recommendation 1"],
// //   "questionEvaluations": [
// //     {
// //       "questionNumber": 1,
// //       "question": "Original question",
// //       "candidateAnswer": "Candidate answer",
// //       "score": 0,
// //       "maxScore": 10,
// //       "status": "Correct / Partially Correct / Incorrect / Not Answered",
// //       "feedback": "Detailed evaluation",
// //       "missingConcepts": ["missing concept"],
// //       "idealAnswer": "An improved answer"
// //     }
// //   ]
// // }

// // Score each question from 0 to 10.
// // Calculate overallScore as a percentage based on the total marks obtained.
// // There must be one evaluation for every supplied question.
// // `;

// //   const completion = await groq.chat.completions.create({
// //     model: process.env.GROQ_MODEL!,
// //     temperature: 0.2,
// //     response_format: { type: "json_object" },
// //     messages: [
// //       {
// //         role: "system",
// //         content:
// //           "You are a professional technical interview evaluator. Return valid JSON only.",
// //       },
// //       {
// //         role: "user",
// //         content: prompt,
// //       },
// //     ],
// //   });

// //   const aiResponse = completion.choices[0]?.message?.content;

// //   if (!aiResponse) {
// //     throw new ApiError(500, "AI evaluation response is empty!");
// //   }

// //   let evaluation;

// //   try {
// //     evaluation = JSON.parse(aiResponse);
// //   } catch {
// //     throw new ApiError(500, "Invalid AI evaluation response!");
// //   }

// //   // Calculate score on the backend from question-wise marks.
// //   const questionEvaluations = questionsAndAnswers.map(
// //     (item: any, index: number) => {
// //       const feedback = evaluation.questionEvaluations?.find(
// //         (entry: any) =>
// //           Number(entry.questionNumber) ===
// //           Number(item.questionNumber || index + 1),
// //       );

// //       const unanswered = !item.answer?.trim();

// //       return {
// //         questionNumber: item.questionNumber || index + 1,
// //         question: item.question,
// //         candidateAnswer: item.answer || "",
// //         score: unanswered
// //           ? 0
// //           : Math.min(10, Math.max(0, Number(feedback?.score) || 0)),
// //         maxScore: 10,
// //         status: unanswered
// //           ? "Not Answered"
// //           : feedback?.status || "Not Evaluated",
// //         feedback: unanswered
// //           ? "You did not answer this question."
// //           : feedback?.feedback || "",
// //         missingConcepts: feedback?.missingConcepts || [],
// //         idealAnswer: feedback?.idealAnswer || "",
// //       };
// //     },
// //   );

// //   const totalObtained = questionEvaluations.reduce(
// //     (sum: number, item: any) => sum + item.score,
// //     0,
// //   );

// //   const totalMarks = questionEvaluations.length * 10;

// //   const overallScore = Math.round((totalObtained / totalMarks) * 100);

// //   const result = {
// //     overallScore,
// //     totalQuestions: questionEvaluations.length,
// //     answeredQuestions: questionEvaluations.filter((item: any) =>
// //       item.candidateAnswer.trim(),
// //     ).length,
// //     duration: duration || "Not provided",
// //     overallFeedback: evaluation.overallFeedback || "",
// //     strengths: evaluation.strengths || [],
// //     weaknesses: evaluation.weaknesses || [],
// //     recommendations: evaluation.recommendations || [],
// //     questionEvaluations,
// //   };

// //   return res
// //     .status(200)
// //     .json(new ApiResponse(200, result, "Interview evaluated successfully!"));
// // });

// // export default EvaluateInterview;

// import Async from "../Utils/Async.js";
// import ApiError from "../Utils/ApiError.js";
// import ApiResponse from "../Utils/Apiresponse.js";
// import Groq from "groq-sdk";

// const groq = new Groq({
//   apiKey: process.env.AI_Api_key,
// });

// const EvaluateInterview = Async(async (req: any, res: any) => {
//   const { questionsAndAnswers, duration } = req.body;

//   // Validate request
//   if (!Array.isArray(questionsAndAnswers) || questionsAndAnswers.length === 0) {
//     throw new ApiError(400, "Questions and answers are required!");
//   }

//   console.log("\n========== INTERVIEW SUBMITTED ==========\n");

//   console.log(
//     "Questions and Answers:",
//     JSON.stringify(questionsAndAnswers, null, 2),
//   );

//   const prompt = `
// You are an experienced technical interviewer.

// Evaluate the candidate's answers for each interview question.

// Evaluate based on:
// 1. Technical correctness
// 2. Understanding of the concept
// 3. Relevance to the question
// 4. Problem-solving ability
// 5. Clarity of explanation

// IMPORTANT:
// - Evaluate each answer individually.
// - Do not give marks for unanswered questions.
// - Be fair to fresher candidates.
// - Do not assume knowledge that the candidate has not demonstrated.
// - Give constructive feedback.
// - Return ONLY valid JSON.

// INTERVIEW QUESTIONS AND ANSWERS:

// ${JSON.stringify(questionsAndAnswers, null, 2)}

// Return the response in this JSON format:

// {
//   "overallScore": 0,
//   "overallFeedback": "Overall interview feedback",
//   "strengths": ["strength 1", "strength 2"],
//   "weaknesses": ["weakness 1", "weakness 2"],
//   "recommendations": ["recommendation 1"],
//   "questionEvaluations": [
//     {
//       "questionNumber": 1,
//       "question": "Original question",
//       "candidateAnswer": "Candidate answer",
//       "score": 0,
//       "maxScore": 10,
//       "status": "Correct / Partially Correct / Incorrect / Not Answered",
//       "feedback": "Detailed evaluation",
//       "missingConcepts": ["missing concept"],
//       "idealAnswer": "An improved answer"
//     }
//   ]
// }

// Score each question from 0 to 10.
// Calculate overallScore as a percentage based on the total marks obtained.
// There must be one evaluation for every supplied question.
// `;

//   // Call Groq AI
//   const completion = await groq.chat.completions.create({
//     model: "openai/gpt-oss-120b",
//     temperature: 0.2,
//     response_format: {
//       type: "json_object",
//     },
//     messages: [
//       {
//         role: "system",
//         content:
//           "You are a professional technical interview evaluator. Return valid JSON only.",
//       },
//       {
//         role: "user",
//         content: prompt,
//       },
//     ],
//   });

//   const aiResponse = completion.choices[0]?.message?.content;

//   if (!aiResponse) {
//     throw new ApiError(500, "AI evaluation response is empty!");
//   }

//   // Print raw AI response
//   console.log("\n========== RAW GROQ AI RESPONSE ==========\n");
//   console.log(aiResponse);

//   let evaluation;

//   try {
//     evaluation = JSON.parse(aiResponse);
//   } catch (error) {
//     console.error("AI JSON parsing error:", error);

//     throw new ApiError(500, "Invalid AI evaluation response!");
//   }

//   // Evaluate every question individually
//   const questionEvaluations = questionsAndAnswers.map(
//     (item: any, index: number) => {
//       const feedback = evaluation.questionEvaluations?.find(
//         (entry: any) =>
//           Number(entry.questionNumber) ===
//           Number(item.questionNumber || index + 1),
//       );

//       const candidateAnswer = item.answer || "";
//       const unanswered = !candidateAnswer.trim();

//       return {
//         questionNumber: item.questionNumber || index + 1,

//         question: item.question,

//         candidateAnswer,

//         score: unanswered
//           ? 0
//           : Math.min(10, Math.max(0, Number(feedback?.score) || 0)),

//         maxScore: 10,

//         status: unanswered
//           ? "Not Answered"
//           : feedback?.status || "Not Evaluated",

//         feedback: unanswered
//           ? "You did not answer this question."
//           : feedback?.feedback || "",

//         missingConcepts: feedback?.missingConcepts || [],

//         idealAnswer: feedback?.idealAnswer || "",
//       };
//     },
//   );

//   // Calculate total marks
//   const totalObtained = questionEvaluations.reduce(
//     (sum: number, item: any) => sum + item.score,
//     0,
//   );

//   const totalMarks = questionEvaluations.length * 10;

//   const overallScore = Math.round((totalObtained / totalMarks) * 100);

//   // Final evaluation result
//   const result = {
//     overallScore,

//     totalQuestions: questionEvaluations.length,

//     answeredQuestions: questionEvaluations.filter((item: any) =>
//       item.candidateAnswer.trim(),
//     ).length,

//     duration: duration || "Not provided",

//     overallFeedback: evaluation.overallFeedback || "",

//     strengths: evaluation.strengths || [],

//     weaknesses: evaluation.weaknesses || [],

//     recommendations: evaluation.recommendations || [],

//     questionEvaluations,
//   };

//   // Print final evaluation in terminal
//   console.log("\n========== FINAL AI INTERVIEW EVALUATION ==========\n");

//   console.log(JSON.stringify(result, null, 2));

//   console.log("\n========== EVALUATION SUMMARY ==========\n");

//   console.log("Overall Score:", `${overallScore}%`);

//   console.log("Total Questions:", result.totalQuestions);

//   console.log("Answered Questions:", result.answeredQuestions);

//   console.log("Duration:", result.duration);

//   console.log("\n========== EVALUATION COMPLETED ==========\n");

//   // Send result to frontend
//   return res
//     .status(200)
//     .json(new ApiResponse(200, result, "Interview evaluated successfully!"));
// });

// export default EvaluateInterview;
import Async from "../Utils/Async.js";
import ApiError from "../Utils/ApiError.js";
import ApiResponse from "../Utils/Apiresponse.js";
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.AI_Api_key,
});

const PASSING_SCORE = 6;
const MAX_SCORE = 10;

interface InterviewQuestion {
  questionNumber?: number;
  question: string;
  answer?: string;
}

interface AIQuestionEvaluation {
  questionNumber: number;
  score: number;
  status?: string;
  feedback?: string;
  missingConcepts?: string[];
  idealAnswer?: string;
}

interface AIEvaluation {
  overallFeedback?: string;
  strengths?: string[];
  weaknesses?: string[];
  recommendations?: string[];
  questionEvaluations?: AIQuestionEvaluation[];
}

const EvaluateInterview = Async(async (req: any, res: any) => {
  const { questionsAndAnswers, duration } = req.body;

  // 1. Validate request
  if (!Array.isArray(questionsAndAnswers) || questionsAndAnswers.length === 0) {
    throw new ApiError(400, "Questions and answers are required!");
  }

  // 2. Validate questions
  for (const item of questionsAndAnswers) {
    if (!item || typeof item.question !== "string" || !item.question.trim()) {
      throw new ApiError(
        400,
        "Every interview question must contain a valid question.",
      );
    }

    if (item.answer !== undefined && typeof item.answer !== "string") {
      throw new ApiError(400, "Every interview answer must be a string.");
    }
  }

  // 3. Prepare interview data
  const interviewData: InterviewQuestion[] = questionsAndAnswers.map(
    (item: InterviewQuestion, index: number) => ({
      questionNumber: item.questionNumber || index + 1,
      question: item.question,
      answer: item.answer || "",
    }),
  );

  // 4. Create AI evaluation prompt
  const prompt = `
You are an experienced technical interviewer.

Evaluate the candidate's answers for a technical interview.

The candidate may be a fresher. Evaluate fairly.

EVALUATION CRITERIA:
1. Technical correctness
2. Understanding of the concept
3. Relevance to the question
4. Problem-solving ability
5. Clarity of explanation

IMPORTANT RULES:
- Evaluate every question individually.
- Return exactly one evaluation for every supplied question.
- Preserve the original question and candidate answer.
- Give each answer an integer score from 0 to 10.
- Do not give marks for unanswered questions.
- An unanswered question must receive a score of 0.
- Do not assume knowledge that the candidate has not demonstrated.
- Do not reward irrelevant answers.
- Evaluate spoken answers based on their technical meaning.
- Do not evaluate based on grammar or accent alone.
- Give constructive and specific feedback.
- Identify concepts missing from each answer.
- Provide an improved ideal answer for every question.
- Return only valid JSON.

INTERVIEW QUESTIONS AND ANSWERS:

${JSON.stringify(interviewData, null, 2)}

RETURN THIS JSON STRUCTURE:

{
  "overallFeedback": "Overall interview feedback",
  "strengths": ["Strength 1"],
  "weaknesses": ["Weakness 1"],
  "recommendations": ["Recommendation 1"],
  "questionEvaluations": [
    {
      "questionNumber": 1,
      "score": 0,
      "status": "Correct / Partially Correct / Incorrect / Not Answered",
      "feedback": "Detailed evaluation",
      "missingConcepts": ["Missing concept"],
      "idealAnswer": "An improved answer"
    }
  ]
}

Return one question evaluation for every supplied question.
Use the supplied questionNumber values.
The score must be an integer between 0 and 10.
Return valid JSON only.
`;

  // 5. Call Groq AI
  const completion = await groq.chat.completions.create({
    model: "openai/gpt-oss-120b",
    temperature: 0.2,
    response_format: {
      type: "json_object",
    },
    messages: [
      {
        role: "system",
        content:
          "You are a professional technical interview evaluator. Return valid JSON only.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  const aiResponse = completion.choices[0]?.message?.content;

  if (!aiResponse) {
    throw new ApiError(500, "AI evaluation response is empty!");
  }

  // 6. Parse AI response
  let evaluation: AIEvaluation;

  try {
    evaluation = JSON.parse(aiResponse);
  } catch (error) {
    console.error("AI JSON parsing error:", error);

    throw new ApiError(500, "Invalid AI evaluation response!");
  }

  if (!Array.isArray(evaluation.questionEvaluations)) {
    throw new ApiError(500, "AI did not return valid question evaluations.");
  }

  // 7. Evaluate every supplied question
  const questionEvaluations = interviewData.map(
    (item: InterviewQuestion, index: number) => {
      const questionNumber = item.questionNumber || index + 1;

      const candidateAnswer = item.answer || "";

      const unanswered = !candidateAnswer.trim();

      // Find the matching AI evaluation
      const feedback = evaluation.questionEvaluations?.find(
        (entry: AIQuestionEvaluation) =>
          Number(entry.questionNumber) === Number(questionNumber),
      );

      // Validate AI score
      const aiScore = Number(feedback?.score);

      const score = unanswered
        ? 0
        : Number.isFinite(aiScore)
          ? Math.min(MAX_SCORE, Math.max(0, Math.round(aiScore)))
          : 0;

      // Determine whether the answer satisfies the question
      const isSatisfied =
        !unanswered && Boolean(feedback) && score >= PASSING_SCORE;

      // Determine status
      let status = "Incorrect";

      if (unanswered) {
        status = "Not Answered";
      } else if (score >= 8) {
        status = "Correct";
      } else if (score >= PASSING_SCORE) {
        status = "Partially Correct";
      }

      return {
        questionNumber,

        question: item.question,

        candidateAnswer,

        score,

        maxScore: MAX_SCORE,

        isSatisfied,

        status,

        feedback: unanswered
          ? "You did not answer this question."
          : feedback?.feedback || "Your answer needs further improvement.",

        missingConcepts: Array.isArray(feedback?.missingConcepts)
          ? feedback.missingConcepts
          : [],

        idealAnswer: feedback?.idealAnswer || "",
      };
    },
  );

  // 8. Calculate total marks
  const totalObtained = questionEvaluations.reduce(
    (sum: number, item: any) => sum + item.score,
    0,
  );

  const totalMarks = questionEvaluations.length * MAX_SCORE;

  // 9. Calculate overall score
  const overallScore = Number(
    (totalObtained / questionEvaluations.length).toFixed(1),
  );

  const overallPercentage = Math.round((totalObtained / totalMarks) * 100);

  // 10. Get unsatisfied and satisfied questions
  const unsatisfiedQuestions = questionEvaluations.filter(
    (item: any) => !item.isSatisfied,
  );

  const satisfiedQuestions = questionEvaluations.filter(
    (item: any) => item.isSatisfied,
  );

  // 11. Prepare final response
  const result = {
    overallScore,

    maxOverallScore: MAX_SCORE,

    overallPercentage,

    totalObtained,

    totalMarks,

    passingScore: PASSING_SCORE,

    totalQuestions: questionEvaluations.length,

    answeredQuestions: questionEvaluations.filter((item: any) =>
      item.candidateAnswer.trim(),
    ).length,

    satisfiedCount: satisfiedQuestions.length,

    unsatisfiedCount: unsatisfiedQuestions.length,

    duration: duration || "Not provided",

    overallFeedback: evaluation.overallFeedback || "",

    strengths: evaluation.strengths || [],

    weaknesses: evaluation.weaknesses || [],

    recommendations: evaluation.recommendations || [],

    // All questions with their individual evaluations
    questionEvaluations,

    // Only questions that need improvement
    unsatisfiedQuestions,

    // Only questions that satisfy the requirements
    satisfiedQuestions,
  };

  // 12. Send response to frontend
  return res
    .status(200)
    .json(new ApiResponse(200, result, "Interview evaluated successfully!"));
});

export default EvaluateInterview;
