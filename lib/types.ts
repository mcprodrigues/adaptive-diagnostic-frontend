export type DiagnosisPhase = "search" | "roadmap" | "completed";

export interface QuestionResponse {
  id: number;
  level_index: number;
  text: string;
  order_in_level: number;
}

export interface SessionProgress {
  floor: number;
  ceiling: number;
  current_level: number;
  current_level_answered: number;
  max_level: number;
}

export interface SessionStepResponse {
  session_id: string;
  phase: DiagnosisPhase;
  done: boolean;
  next_question: QuestionResponse | null;
  progress: SessionProgress;
  final_level: number | null;
}

export interface TrajectoryEvent {
  step: number;
  tested_level: number;
  question_id: number;
  phase_at_answer: DiagnosisPhase;
  passed: boolean;
  floor_after: number;
  ceiling_after: number;
  answered_at: string;
}

export interface RoadmapGap {
  question_id: number;
  level_index: number;
  order_in_level: number;
  text: string;
}

export interface Roadmap {
  next_level: number | null;
  next_level_name: string | null;
  missing_affirmatives: RoadmapGap[];
}

export interface SessionResultResponse {
  session_id: string;
  declared_level: number;
  final_level: number | null;
  phase: DiagnosisPhase;
  total_answers: number;
  roadmap: Roadmap;
  trajectory: TrajectoryEvent[];
}
