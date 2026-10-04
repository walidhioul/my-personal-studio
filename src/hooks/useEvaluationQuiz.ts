import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchEvaluationQuizzes, submitEvaluationResult, type EvaluationResultPayload } from "@/api/quiz";
import { authKeys } from "@/context/AuthContext";
import { courseKeys } from "@/hooks/useCourses";
import type { User } from "@/types/auth";

export function useEvaluationQuizzes() {
  return useQuery({
    queryKey: ["evaluation-quizzes"],
    queryFn: fetchEvaluationQuizzes,
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });
}

export function useSubmitEvaluationResult() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ quizId, payload }: { quizId: number; payload: EvaluationResultPayload }) =>
      submitEvaluationResult(quizId, payload),
    onSuccess: (_res, { payload }) => {
      qc.setQueryData<User | null>(authKeys.me, (prev) =>
        prev ? { ...prev, english_level: payload.level } : prev,
      );
      qc.invalidateQueries({ queryKey: courseKeys.all });
    },
  });
}
