import { tzOffsetMinutes } from "@/lib/dates";
import { httpJson } from "./http";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type FocusArea = "alphabet" | "everyday" | "family" | "feelings" | "safety" | "conversation";
export type SkillLevel = "new" | "some" | "comfortable";

export type PlanInput = {
  headline: string;
  motivation: string;
  focus_areas: FocusArea[];
  level: SkillLevel;
  daily_minutes: number;
  target_accuracy: number;
  signs_per_day: number;
  plan_days: number;
  practice_days: number[];
  start_date: string;
  reminder_time: string | null;
};

export type LearningPlan = PlanInput & {
  profile_id: string;
  created_at: string;
  updated_at: string;
};

export type PracticeDay = { date: string; seconds: number };

export type GoalSnapshot = {
  profile_id: string;
  plan: LearningPlan | null;
  today: string;
  seconds_today: number;
  day_of_plan: number;
  days_practiced: number;
  history: PracticeDay[];
};

const goalsUrl = (profileId: string, suffix = "") =>
  `${API_URL}/goals/${encodeURIComponent(profileId)}${suffix}?tz_offset_minutes=${tzOffsetMinutes()}`;

export async function fetchGoals(profileId: string): Promise<GoalSnapshot> {
  const data = await httpJson<{ goals: GoalSnapshot }>(goalsUrl(profileId), { retries: 1 });
  return data.goals;
}

export async function savePlan(profileId: string, plan: PlanInput): Promise<GoalSnapshot> {
  const data = await httpJson<{ goals: GoalSnapshot }>(goalsUrl(profileId), {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(plan),
    retries: 1,
  });
  return data.goals;
}

export async function postPractice(
  profileId: string,
  entry: { day: string; seconds: number; key: string },
): Promise<GoalSnapshot> {
  const data = await httpJson<{ goals: GoalSnapshot }>(
    `${API_URL}/goals/${encodeURIComponent(profileId)}/practice`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        seconds: entry.seconds,
        day: entry.day,
        tz_offset_minutes: tzOffsetMinutes(),
        idempotency_key: entry.key,
      }),
      retries: 0,
      timeoutMs: 4000,
    },
  );
  return data.goals;
}
