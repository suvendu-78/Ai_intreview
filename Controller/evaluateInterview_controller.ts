// import Async from "../Utils/Async.js";
// import ApiError from "../Utils/ApiError.js";
// import ApiResponse from "../Utils/Apiresponse.js";
// import groq from "../Utils/grog.js";

// const PASSING_SCORE = 6;
// const MAX_SCORE = 10;

// interface InterviewQuestion {
//   questionNumber?: number;
//   question: string;
//   answer?: string;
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
//   const { questionsAndAnswers, duration } = req.body;
//   console.log(req.body);
//   if (!Array.isArray(questionsAndAnswers) || questionsAndAnswers.length === 0) {
//     throw new ApiError(400, "Questions and answers are required!");
//   }

//   for (const item of questionsAndAnswers) {
//     if (!item || typeof item.question !== "string" || !item.question.trim()) {
//       throw new ApiError(
//         400,
//         "Every interview question must contain a valid question.",
//       );
//     }

//     if (item.answer !== undefined && typeof item.answer !== "string") {
//       throw new ApiError(400, "Every interview answer must be a string.");
//     }
//   }

//   const interviewData: InterviewQuestion[] = questionsAndAnswers.map(
//     (item: InterviewQuestion, index: number) => ({
//       questionNumber: item.questionNumber || index + 1,
//       question: item.question,
//       answer: item.answer || "",
//     }),
//   );

//   const prompt = `
// You are an experienced technical interviewer.

// Evaluate the candidate's answers for a technical interview.

// The candidate may be a fresher. Evaluate fairly.

// EVALUATION CRITERIA:
// 1. Technical correctness
// 2. Understanding of the concept
// 3. Relevance to the question
// 4. Problem-solving ability
// 5. Clarity of explanation

// IMPORTANT RULES:
// - Evaluate every question individually.
// - Return exactly one evaluation for every supplied question.
// - Preserve the original question and candidate answer.
// - Give each answer an integer score from 0 to 10.
// - Do not give marks for unanswered questions.
// - An unanswered question must receive a score of 0.
// - Do not assume knowledge that the candidate has not demonstrated.
// - Do not reward irrelevant answers.
// - Evaluate spoken answers based on their technical meaning.
// - Do not evaluate based on grammar or accent alone.
// - Give constructive and specific feedback.
// - Identify concepts missing from each answer.
// - Provide an improved ideal answer for every question.
// - Return only valid JSON.

// INTERVIEW QUESTIONS AND ANSWERS:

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

// Return one question evaluation for every supplied question.
// Use the supplied questionNumber values.
// The score must be an integer between 0 and 10.
// Return valid JSON only.
// `;

//   if (!process.env.AI_Api_key?.trim()) {
//     throw new ApiError(
//       500,
//       "AI_Api_key is missing from environment variables.",
//     );
//   }

//   const groqClient = groq();

//   const completion = await groqClient.chat.completions.create({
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

//   const aiResponse = completion.choices?.[0]?.message?.content;

//   if (typeof aiResponse !== "string" || !aiResponse.trim()) {
//     throw new ApiError(500, "AI evaluation response is empty!");
//   }

//   let evaluation: AIEvaluation;

//   try {
//     evaluation = JSON.parse(aiResponse);
//   } catch (error) {
//     console.error("AI JSON parsing error:", error);

//     throw new ApiError(500, "Invalid AI evaluation response!");
//   }

//   if (!Array.isArray(evaluation.questionEvaluations)) {
//     throw new ApiError(500, "AI did not return valid question evaluations.");
//   }

//   const questionEvaluations = interviewData.map(
//     (item: InterviewQuestion, index: number) => {
//       const questionNumber = item.questionNumber || index + 1;

//       const candidateAnswer = item.answer || "";

//       const unanswered = !candidateAnswer.trim();

//       const feedback = evaluation.questionEvaluations?.find(
//         (entry: AIQuestionEvaluation) =>
//           Number(entry.questionNumber) === Number(questionNumber),
//       );

//       const aiScore = Number(feedback?.score);

//       const score = unanswered
//         ? 0
//         : Number.isFinite(aiScore)
//           ? Math.min(MAX_SCORE, Math.max(0, Math.round(aiScore)))
//           : 0;

//       const isSatisfied =
//         !unanswered && Boolean(feedback) && score >= PASSING_SCORE;

//       let status = "Incorrect";

//       if (unanswered) {
//         status = "Not Answered";
//       } else if (score >= 8) {
//         status = "Correct";
//       } else if (score >= PASSING_SCORE) {
//         status = "Partially Correct";
//       }

//       return {
//         questionNumber,
//         question: item.question,
//         candidateAnswer,
//         score,
//         maxScore: MAX_SCORE,
//         isSatisfied,
//         status,
//         feedback: unanswered
//           ? "You did not answer this question."
//           : feedback?.feedback || "Your answer needs further improvement.",
//         missingConcepts: Array.isArray(feedback?.missingConcepts)
//           ? feedback.missingConcepts
//           : [],
//         idealAnswer: feedback?.idealAnswer || "",
//       };
//     },
//   );

//   const totalObtained = questionEvaluations.reduce(
//     (sum: number, item: any) => sum + item.score,
//     0,
//   );

//   const totalMarks = questionEvaluations.length * MAX_SCORE;

//   const overallScore = Number(
//     (totalObtained / questionEvaluations.length).toFixed(1),
//   );

//   const overallPercentage = Math.round((totalObtained / totalMarks) * 100);

//   const unsatisfiedQuestions = questionEvaluations.filter(
//     (item: any) => !item.isSatisfied,
//   );

//   const satisfiedQuestions = questionEvaluations.filter(
//     (item: any) => item.isSatisfied,
//   );

//   const result = {
//     overallScore,
//     maxOverallScore: MAX_SCORE,
//     overallPercentage,
//     totalObtained,
//     totalMarks,
//     passingScore: PASSING_SCORE,
//     totalQuestions: questionEvaluations.length,
//     answeredQuestions: questionEvaluations.filter((item: any) =>
//       item.candidateAnswer.trim(),
//     ).length,
//     satisfiedCount: satisfiedQuestions.length,
//     unsatisfiedCount: unsatisfiedQuestions.length,
//     duration: duration || "Not provided",
//     overallFeedback: evaluation.overallFeedback || "",
//     strengths: evaluation.strengths || [],
//     weaknesses: evaluation.weaknesses || [],
//     recommendations: evaluation.recommendations || [],
//     questionEvaluations,
//     unsatisfiedQuestions,
//     satisfiedQuestions,
//   };

//   return res
//     .status(200)
//     .json(new ApiResponse(200, result, "Interview evaluated successfully!"));
// });

// export default EvaluateInterview;

import Async from "../Utils/Async.js";
import ApiError from "../Utils/ApiError.js";
import ApiResponse from "../Utils/Apiresponse.js";
import groq from "../Utils/grog.js";
import { pool } from "../DB/database.js";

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
  const { questionsAndAnswers, duration, user } = req.body;

  // 1. Validate user
  if (
    !user ||
    typeof user.email !== "string" ||
    !user.email.trim() ||
    typeof user.name !== "string" ||
    !user.name.trim()
  ) {
    throw new ApiError(400, "User email and name are required!");
  }

  // 2. Validate questions
  if (!Array.isArray(questionsAndAnswers) || questionsAndAnswers.length === 0) {
    throw new ApiError(400, "Questions and answers are required!");
  }

  for (const item of questionsAndAnswers) {
    if (!item || typeof item.question !== "string" || !item.question.trim()) {
      throw new ApiError(400, "Every question must be valid.");
    }

    if (item.answer !== undefined && typeof item.answer !== "string") {
      throw new ApiError(400, "Every answer must be a string.");
    }
  }

  // 3. Prepare interview data
  const interviewData: InterviewQuestion[] = questionsAndAnswers.map(
    (item: InterviewQuestion, index: number) => ({
      questionNumber: item.questionNumber || index + 1,
      question: item.question.trim(),
      answer: item.answer?.trim() || "",
    }),
  );

  // 4. Check API key
  if (!process.env.AI_Api_key?.trim()) {
    throw new ApiError(
      500,
      "AI_Api_key is missing from environment variables.",
    );
  }

  // 5. Generate AI evaluation
  const prompt = `
You are an experienced technical interviewer.

Evaluate the candidate's answers fairly.
The candidate may be a fresher.

EVALUATION RULES:
1. Evaluate every question individually.
2. Return exactly one evaluation for every question.
3. Give an integer score between 0 and 10.
4. Unanswered questions must receive score 0.
5. Do not assume knowledge not demonstrated.
6. Do not reward irrelevant answers.
7. Evaluate technical understanding, not grammar or accent.
8. Give specific constructive feedback.
9. Mention missing concepts.
10. Provide an ideal answer for every question.
11. Return valid JSON only.

QUESTIONS AND ANSWERS:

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

Return one evaluation for every supplied question.
Use the original questionNumber values.
Return valid JSON only.
`;

  const groqClient = groq();

  const completion = await groqClient.chat.completions.create({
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

  const aiResponse = completion.choices?.[0]?.message?.content;

  if (typeof aiResponse !== "string" || !aiResponse.trim()) {
    throw new ApiError(500, "AI evaluation response is empty!");
  }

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

  // 6. Match AI evaluation with original questions
  const questionEvaluations = interviewData.map(
    (item: InterviewQuestion, index: number) => {
      const questionNumber = item.questionNumber || index + 1;
      const candidateAnswer = item.answer || "";

      const unanswered = !candidateAnswer.trim();

      const feedback = evaluation.questionEvaluations?.find(
        (entry: AIQuestionEvaluation) =>
          Number(entry.questionNumber) === Number(questionNumber),
      );

      const aiScore = Number(feedback?.score);

      const score = unanswered
        ? 0
        : Number.isFinite(aiScore)
          ? Math.min(MAX_SCORE, Math.max(0, Math.round(aiScore)))
          : 0;

      const isSatisfied =
        !unanswered && Boolean(feedback) && score >= PASSING_SCORE;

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

  // 7. Calculate result
  const totalObtained = questionEvaluations.reduce(
    (sum: number, item: any) => sum + item.score,
    0,
  );

  const totalMarks = questionEvaluations.length * MAX_SCORE;

  const overallScore = Number(
    (totalObtained / questionEvaluations.length).toFixed(1),
  );

  const overallPercentage = Math.round((totalObtained / totalMarks) * 100);

  const unsatisfiedQuestions = questionEvaluations.filter(
    (item: any) => !item.isSatisfied,
  );

  const satisfiedQuestions = questionEvaluations.filter(
    (item: any) => item.isSatisfied,
  );

  const answeredQuestions = questionEvaluations.filter(
    (item: any) => item.candidateAnswer.trim().length > 0,
  ).length;

  const interviewDate = new Date();

  const result = {
    overallScore,
    maxOverallScore: MAX_SCORE,
    overallPercentage,
    totalObtained,
    totalMarks,
    passingScore: PASSING_SCORE,
    totalQuestions: questionEvaluations.length,
    answeredQuestions,
    satisfiedCount: satisfiedQuestions.length,
    unsatisfiedCount: unsatisfiedQuestions.length,
    duration: duration || "Not provided",
    interviewDate,
    overallFeedback: evaluation.overallFeedback || "",
    strengths: evaluation.strengths || [],
    weaknesses: evaluation.weaknesses || [],
    recommendations: evaluation.recommendations || [],
    questionEvaluations,
    unsatisfiedQuestions,
    satisfiedQuestions,
  };

  // 8. Save result in PostgreSQL
  const savedResult = await pool.query(
    `
      INSERT INTO public.user_result (
        email,
        name,
        result,
        total_obtained,
        total_marks,
        total_questions,
        answered_questions,
        duration,
        evaluation,
        created_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10)
      RETURNING id, created_at
    `,
    [
      user.email.trim(),
      user.name.trim(),
      overallScore,
      totalObtained,
      totalMarks,
      questionEvaluations.length,
      answeredQuestions,
      duration || "Not provided",
      JSON.stringify(result),
      interviewDate,
    ],
  );

  // 9. Send response
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        ...result,
        databaseId: savedResult.rows[0].id,
        savedAt: savedResult.rows[0].created_at,
      },
      "Interview evaluated and result saved successfully!",
    ),
  );
});

export default EvaluateInterview;
