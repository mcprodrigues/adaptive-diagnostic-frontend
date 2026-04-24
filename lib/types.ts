export type QuestionType = "BOOLEAN" | "SCALE";

export interface QuestionOption {
  value: string;
  label: string;
  passes: boolean;
}

export interface QuestionResponse {
  id: number;
  level_index: number;
  text: string;
  question_type: QuestionType;
  order_in_level: number;
  options: QuestionOption[];
}

export interface SessionProgress {
  floor: number;
  ceiling: number;
  current_level: number;
  current_level_answered: number;
  questions_per_level: number;
  max_level: number;
}

export type DiagnosisStatus = "in_progress" | "completed";

export interface SessionStepResponse {
  session_id: string;
  status: DiagnosisStatus;
  done: boolean;
  next_question: QuestionResponse | null;
  progress: SessionProgress;
  final_level: number | null;
}

export interface TrajectoryEvent {
  step: number;
  tested_level: number;
  question_id: number;
  value: string;
  passed: boolean;
  floor_after: number;
  ceiling_after: number;
  answered_at: string;
}

export interface SessionResultResponse {
  session_id: string;
  declared_level: number;
  final_level: number | null;
  status: string;
  total_answers: number;
  trajectory: TrajectoryEvent[];
}
