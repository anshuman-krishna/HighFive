export type Strength = { score: 0 | 1 | 2 | 3 | 4; label: string };

export function passwordProblem(pw: string): string | null {
  if (pw.length === 0) return "pick a password.";
  if (pw.length < 8) return "at least 8 characters.";
  if (/^[a-z]+$/i.test(pw) || /^\d+$/.test(pw)) return "mix in a number or a symbol.";
  return null;
}

export function strengthOf(pw: string): Strength {
  if (pw.length < 8) return { score: 0, label: pw ? "too short" : "" };
  let score = 1;
  if (pw.length >= 12) score += 1;
  if (/[a-z]/i.test(pw) && /\d/.test(pw)) score += 1;
  if (/[^a-z0-9]/i.test(pw) || (/[a-z]/.test(pw) && /[A-Z]/.test(pw))) score += 1;
  const s = Math.min(score, 4) as Strength["score"];
  return { score: s, label: ["too short", "weak", "okay", "good", "strong"][s] };
}
