import { WEEKDAYS, formatMinutes, shortDate } from "@/lib/dates";
import type { PlanInput } from "@/services/goals";
import { FOCUS_OPTIONS, planEnd, sessionsInPlan, weekdaysLabel } from "./plan-copy";

export function PlanCard({ plan, owner }: { plan: PlanInput; owner: string }) {
  const weekly = plan.daily_minutes * plan.practice_days.length * 60;
  const sessions = sessionsInPlan(plan);
  const focus = FOCUS_OPTIONS.filter((f) => plan.focus_areas.includes(f.value)).map((f) => f.label);

  return (
    <div className="relative rotate-[0.6deg] rounded-[22px] border border-ink/15 bg-[#fffdf8] shadow-[0_2px_0_0_rgba(26,29,38,0.9),0_24px_40px_-24px_rgba(26,29,38,0.35)]">
      <div className="flex items-center justify-between border-b border-dashed border-ink/20 px-6 py-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">practice plan</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">{owner}</span>
      </div>

      <div className="px-6 pb-6 pt-5">
        <p
          className={`font-display text-2xl font-bold leading-tight tracking-tight ${
            plan.headline.trim() ? "text-ink" : "text-ink-faint/60"
          }`}
        >
          &ldquo;{plan.headline.trim() || "i want to be able to…"}&rdquo;
        </p>
        {focus.length > 0 && (
          <p className="mt-2 text-sm text-ink-soft">focusing on {focus.join(", ")}</p>
        )}

        <div className="mt-5 grid grid-cols-7 gap-1">
          {WEEKDAYS.map((d, i) => {
            const on = plan.practice_days.includes(i);
            return (
              <div key={d} className="flex flex-col items-center gap-1">
                <div
                  className={`w-full rounded-md transition-all duration-300 ${on ? "bg-ink" : "bg-surface-deep"}`}
                  style={{ height: on ? `${Math.max(10, Math.min(48, plan.daily_minutes * 0.8))}px` : "6px" }}
                />
                <span className={`text-[10px] ${on ? "text-ink" : "text-ink-faint"}`}>{d[0]}</span>
              </div>
            );
          })}
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-ink/10 pt-4 text-sm">
          <Row label="when" value={weekdaysLabel(plan.practice_days)} />
          <Row label="per session" value={`${plan.daily_minutes} min`} />
          <Row label="aiming for" value={`${plan.target_accuracy}% accuracy`} />
          <Row label="clean signs" value={`${plan.signs_per_day} a day`} />
          <Row label="runs" value={`${shortDate(plan.start_date)} → ${shortDate(planEnd(plan))}`} />
          <Row label="reminder" value={plan.reminder_time ?? "off"} />
        </dl>

        <p className="mt-5 rounded-xl bg-surface-muted px-4 py-3 text-sm text-ink-soft">
          about <strong className="font-semibold text-ink">{formatMinutes(weekly)}</strong> a week,{" "}
          <strong className="font-semibold text-ink">{sessions}</strong> sessions over {plan.plan_days} days.
        </p>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="font-mono text-[10px] uppercase tracking-widest text-ink-faint">{label}</dt>
      <dd className="truncate font-medium">{value}</dd>
    </div>
  );
}
