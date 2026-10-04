import { apiClient } from "./client";

export interface QuizAnswer {
  id: number;
  question_id: number;
  answer_text: string;
  is_correct: boolean;
  order: number;
}

export interface QuizQuestion {
  id: number;
  question_text: string;
  type: "multiple_choice" | "true_false" | "short_answer" | string;
  order: number;
  answers: QuizAnswer[];
}

export interface EvaluationQuiz {
  id: number;
  title: string;
  type: string;
  course_id: number | null;
  description: string;
  passing_score: number;
  questions: QuizQuestion[];
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  errors: unknown;
  meta?: unknown;
}

export async function fetchEvaluationQuizzes(): Promise<EvaluationQuiz[]> {
  const res = await apiClient.get<ApiEnvelope<EvaluationQuiz[]>>("/evaluation-quizzes");
  return res.data ?? [];
}

export interface EvaluationResultPayload {
  score: number;
  total_points: number;
  earned_points: number;
  passed: boolean;
  level: string;
}

export async function submitEvaluationResult(quizId: number, payload: EvaluationResultPayload) {
  return apiClient.post<ApiEnvelope<unknown>>(`/evaluation-quizzes/${quizId}/result`, payload);
}

// Old stub — replaced by submitEvaluationResult.
// export async function submitPlacementResult(payload: PlacementResultPayload) {
//   return apiClient.post("/placement-test/result", payload);
// }
