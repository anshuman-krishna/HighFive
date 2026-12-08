import { devlog } from "@/lib/devlog";
import { cacheRead, cacheWrite, queueAppend, queueRead, queueRemove, queueTouch } from "./cache";
import { HttpFailure, httpJson } from "./http";

const READ_ONLY = process.env.NEXT_PUBLIC_READ_ONLY !== "0";

export type Lesson = {
  id: string;
  title: string;
  description: string;
  difficulty: "starter" | "growing" | "fluent";
  tags: string[];
  gesture_ids?: string[];
  scenario_tag?: string | null;
};

export type RoutineStep = {
  gesture_id: string;
  prompt: string;
  hint: string;
};

export type Routine = {
  id: string;
  name: string;
  description: string;
  scenario_tag: string;
  steps: RoutineStep[];
  created_by?: string | null;
  is_custom?: boolean;
  created_at?: string;
};

export type RoutineCreatePayload = {
  name: string;
  description: string;
  steps: RoutineStep[];
  created_by: string;
};

export type RoutineUpdatePayload = {
  name?: string;
  description?: string;
  steps?: RoutineStep[];
  created_by?: string;
};

export type EvaluatePayload = {
  gestureId: string;
  landmarks: { x: number; y: number; z: number }[];
  profileId?: string;
};

export type EvaluateResponse = {
  accuracy: number;
  band: "correct" | "partial" | "incorrect";
  incorrect_points: number[];
  suggestion: string | null;
};

export type ProgressPayload = {
  profileId: string;
  routineId: string;
  gestureId: string;
  accuracy: number;
  band: "correct" | "partial" | "incorrect";
  attempts: number;
  succeeded: boolean;
  completedRoutine?: boolean;
  incorrectPoints?: number[];
};

export type ProgressRecord = {
  profile_id: string;
  routine_id: string;
  gesture_id: string;
  accuracy: number;
  band: "correct" | "partial" | "incorrect";
  attempts: number;
  succeeded: boolean;
  incorrect_points: number[];
  tz_offset_minutes: number;
  created_at: string;
};

export type Achievement = {
  code: string;
  title: string;
  description: string;
  unlocked_at: string;
};

export type DailyGoal = {
  target: number;
  progress: number;
  date: string;
};

export type ProgressSummary = {
  profile_id: string;
  total_attempts: number;
  successes: number;
  avg_accuracy: number;
  best_accuracy: number;
  routines_completed: string[];
  /** best clean accuracy per sign */
  sign_best?: Record<string, number>;
  /** iso date to xp earned that day, the last five weeks */
  xp_by_day?: Record<string, number>;
  current_streak: number;
  longest_streak: number;
  last_active_date: string | null;
  total_xp: number;
  level: number;
  xp_into_level: number;
  xp_to_next_level: number;
  achievements: Achievement[];
  daily_goal: DailyGoal | null;
  streak_days: number;
};

export type ProgressPostResult = {
  summary: ProgressSummary;
  xp_gained: number;
  new_achievements: Achievement[];
  leveled_up: boolean;
};

export type WeakGesture = {
  gesture_id: string;
  attempts: number;
  successes: number;
  success_rate: number;
  avg_accuracy: number;
};

export type TrendPoint = {
  gesture_id: string;
  accuracy: number;
  succeeded: boolean;
  at: string;
};

export type FingerName = "thumb" | "index" | "middle" | "ring" | "pinky";

export type FingerHeat = {
  finger: FingerName;
  misses: number;
  share: number;
};

export type AnalyticsSnapshot = {
  profile_id: string;
  sample_size: number;
  avg_accuracy: number;
  success_rate: number;
  weak_gestures: WeakGesture[];
  trend: TrendPoint[];
  finger_heat: FingerHeat[];
  weakest_gesture_id: string | null;
};

export type ProfileRole = "parent" | "child" | "learner" | "educator";
export type ProfileAgeGroup = "early" | "middle" | "teen" | "adult";
export type ProfileAvatarKey = "peach" | "mint" | "lilac" | "brand";

export type Profile = {
  id: string;
  user_id: string;
  display_name: string;
  avatar: ProfileAvatarKey;
  age_group: ProfileAgeGroup;
  role: ProfileRole;
  created_at: string;
};

export type ProfileCreatePayload = {
  displayName: string;
  avatar: ProfileAvatarKey;
  role?: ProfileRole;
  ageGroup?: ProfileAgeGroup;
  userId?: string;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const fallbackLessons: Lesson[] = [
  { id: "hello", title: "hello", description: "wave an open palm beside your temple, then move it outward.", difficulty: "starter", tags: ["greetings", "daily"], gesture_ids: ["hello"], scenario_tag: "daily" },
  { id: "thank-you", title: "thank you", description: "flat hand touches chin and moves forward, like blowing a kiss.", difficulty: "starter", tags: ["manners", "daily"], gesture_ids: ["thank_you"], scenario_tag: "daily" },
  { id: "please", title: "please", description: "soft open hand circling at the chest, gentle and polite.", difficulty: "starter", tags: ["manners", "daily"], gesture_ids: ["please"], scenario_tag: "daily" },
  { id: "sorry", title: "sorry", description: "closed fist on the chest, small circle, eyes soft.", difficulty: "starter", tags: ["manners", "feelings"], gesture_ids: ["sorry"], scenario_tag: "daily" },
  { id: "water", title: "water", description: "form a 'w' with three fingers; tap it against your chin.", difficulty: "starter", tags: ["mealtime", "needs"], gesture_ids: ["water"], scenario_tag: "daily" },
  { id: "food", title: "food", description: "pinch all fingertips together, tap toward the mouth.", difficulty: "starter", tags: ["mealtime", "needs"], gesture_ids: ["food"], scenario_tag: "mealtime" },
  { id: "help", title: "help", description: "thumb-up fist lifted on the other palm, raised together.", difficulty: "growing", tags: ["safety", "needs"], gesture_ids: ["help"], scenario_tag: "safety" },
  { id: "stop", title: "stop", description: "flat palm facing out, fingers straight up, held still.", difficulty: "starter", tags: ["safety", "daily"], gesture_ids: ["stop"], scenario_tag: "safety" },
  { id: "yes", title: "yes", description: "closed fist, gentle nodding motion.", difficulty: "starter", tags: ["daily", "communication"], gesture_ids: ["yes"], scenario_tag: "daily" },
  { id: "no", title: "no", description: "index and middle extended, snap down to meet the thumb.", difficulty: "starter", tags: ["daily", "communication"], gesture_ids: ["no"], scenario_tag: "daily" },
  { id: "bathroom", title: "bathroom", description: "fist with thumb peeking between index and middle, small shake.", difficulty: "growing", tags: ["needs", "daily"], gesture_ids: ["bathroom"], scenario_tag: "home" },
  { id: "pain", title: "pain", description: "index finger points firmly toward where it hurts.", difficulty: "growing", tags: ["safety", "feelings"], gesture_ids: ["pain"], scenario_tag: "safety" },
  { id: "tired", title: "tired", description: "fingers droop at the second knuckle, loose and heavy.", difficulty: "growing", tags: ["feelings", "daily"], gesture_ids: ["tired"], scenario_tag: "home" },
  { id: "play", title: "play", description: "'y' hand, thumb and pinky out, middle fingers curled; gentle shake.", difficulty: "growing", tags: ["family", "fun"], gesture_ids: ["play"], scenario_tag: "family" },
  { id: "sleep", title: "sleep", description: "soft fingers drift down the face, palm turning inward.", difficulty: "growing", tags: ["home", "daily"], gesture_ids: ["sleep"], scenario_tag: "home" },
  { id: "drink", title: "drink", description: "c-shape hand tilted back, like holding a cup to your lips.", difficulty: "starter", tags: ["mealtime", "needs"], gesture_ids: ["drink"], scenario_tag: "mealtime" },
  { id: "eat", title: "eat", description: "relaxed flat hand, fingertips tapping toward the mouth.", difficulty: "starter", tags: ["mealtime", "needs"], gesture_ids: ["eat"], scenario_tag: "mealtime" },
  { id: "friend", title: "friend", description: "hook index fingers together, swap which is on top.", difficulty: "growing", tags: ["people", "family"], gesture_ids: ["friend"], scenario_tag: "family" },
  { id: "family", title: "family", description: "pinch hand sweeping in a circle, everyone together.", difficulty: "growing", tags: ["people", "family"], gesture_ids: ["family"], scenario_tag: "family" },
  { id: "doctor", title: "doctor", description: "'d' hand tapped on the opposite wrist, taking a pulse.", difficulty: "growing", tags: ["safety", "people"], gesture_ids: ["doctor"], scenario_tag: "safety" },
  { id: "school", title: "school", description: "flat palms clapping twice, calling attention.", difficulty: "growing", tags: ["places", "daily"], gesture_ids: ["school"], scenario_tag: "daily" },
  { id: "home", title: "home", description: "pinched fingertips from cheek to jaw, where you eat and sleep.", difficulty: "starter", tags: ["places", "daily"], gesture_ids: ["home"], scenario_tag: "home" },
  { id: "wait", title: "wait", description: "open hands, fingers half-curled, held up with a small wiggle.", difficulty: "growing", tags: ["daily", "communication"], gesture_ids: ["wait"], scenario_tag: "daily" },
  { id: "come", title: "come", description: "index finger beckoning toward you, palm up.", difficulty: "growing", tags: ["daily", "communication"], gesture_ids: ["come"], scenario_tag: "daily" },
  { id: "go", title: "go", description: "index finger pointing outward, thumb up, off you go.", difficulty: "growing", tags: ["daily", "communication"], gesture_ids: ["go"], scenario_tag: "daily" },
  { id: "more", title: "more", description: "pinched fingertips tapped together twice.", difficulty: "starter", tags: ["mealtime", "requests"], gesture_ids: ["more"], scenario_tag: "mealtime" },
  { id: "finished", title: "finished", description: "open palms flipped outward, all done.", difficulty: "starter", tags: ["daily", "communication"], gesture_ids: ["finished"], scenario_tag: "daily" },
  { id: "happy", title: "happy", description: "flat hand brushing upward on the chest, light and quick.", difficulty: "starter", tags: ["feelings", "daily"], gesture_ids: ["happy"], scenario_tag: "feelings" },
  { id: "sad", title: "sad", description: "open hand slides down in front of the face, fingers loose.", difficulty: "starter", tags: ["feelings", "daily"], gesture_ids: ["sad"], scenario_tag: "feelings" },
  { id: "angry", title: "angry", description: "claw hand at the face, pulled away sharply.", difficulty: "growing", tags: ["feelings"], gesture_ids: ["angry"], scenario_tag: "feelings" },
  { id: "scared", title: "scared", description: "claw hands spring open in front of the chest.", difficulty: "growing", tags: ["feelings", "safety"], gesture_ids: ["scared"], scenario_tag: "feelings" },
  { id: "love", title: "love", description: "fists crossed over the heart, held close.", difficulty: "starter", tags: ["feelings", "family"], gesture_ids: ["love"], scenario_tag: "family" },
  { id: "good", title: "good", description: "flat hand from the chin lands palm up, like offering it.", difficulty: "starter", tags: ["daily", "communication"], gesture_ids: ["good"], scenario_tag: "daily" },
  { id: "bad", title: "bad", description: "flat hand from the chin flips palm down.", difficulty: "starter", tags: ["daily", "communication"], gesture_ids: ["bad"], scenario_tag: "daily" },
  { id: "want", title: "want", description: "claw hands pulled in toward your body, dragging it closer.", difficulty: "growing", tags: ["requests", "communication"], gesture_ids: ["want"], scenario_tag: "daily" },
  { id: "like", title: "like", description: "thumb and middle finger draw out from the chest and pinch.", difficulty: "growing", tags: ["feelings", "communication"], gesture_ids: ["like"], scenario_tag: "daily" },
  { id: "mom", title: "mom", description: "open hand, fingers spread, thumb taps the chin.", difficulty: "starter", tags: ["people", "family"], gesture_ids: ["mom"], scenario_tag: "family" },
  { id: "dad", title: "dad", description: "open hand, fingers spread, thumb taps the forehead.", difficulty: "starter", tags: ["people", "family"], gesture_ids: ["dad"], scenario_tag: "family" },
  { id: "baby", title: "baby", description: "arms stacked and rocking, like holding a newborn.", difficulty: "growing", tags: ["people", "family"], gesture_ids: ["baby"], scenario_tag: "family" },
  { id: "book", title: "book", description: "flat palms together, then open like a book's covers.", difficulty: "starter", tags: ["things", "school"], gesture_ids: ["book"], scenario_tag: "daily" },
  { id: "ball", title: "ball", description: "curved fingers tap together around an invisible ball.", difficulty: "starter", tags: ["things", "fun"], gesture_ids: ["ball"], scenario_tag: "family" },
  { id: "music", title: "music", description: "flat hand waves back and forth over the forearm.", difficulty: "growing", tags: ["things", "fun"], gesture_ids: ["music"], scenario_tag: "daily" },
  { id: "hot", title: "hot", description: "claw hand at the mouth, twisted away fast.", difficulty: "growing", tags: ["safety", "mealtime"], gesture_ids: ["hot"], scenario_tag: "safety" },
  { id: "cold", title: "cold", description: "both fists raised and shaking, shoulders tight.", difficulty: "growing", tags: ["feelings", "daily"], gesture_ids: ["cold"], scenario_tag: "daily" },
  { id: "where", title: "where", description: "index finger up, wagging side to side.", difficulty: "growing", tags: ["questions", "communication"], gesture_ids: ["where"], scenario_tag: "daily" },
  { id: "name", title: "name", description: "two fingers of each hand cross and tap, like a quick 'x'.", difficulty: "growing", tags: ["communication", "daily"], gesture_ids: ["name"], scenario_tag: "daily" },
  { id: "again", title: "again", description: "a curved hand swings up and taps into the flat opposite palm.", difficulty: "growing", tags: ["communication", "daily"], gesture_ids: ["again"], scenario_tag: "daily" },
  { id: "now", title: "now", description: "both bent hands drop down once together, right here, right now.", difficulty: "starter", tags: ["time", "daily"], gesture_ids: ["now"], scenario_tag: "daily" },
  { id: "today", title: "today", description: "the 'now' motion repeated, settling on the day you are in.", difficulty: "growing", tags: ["time", "daily"], gesture_ids: ["today"], scenario_tag: "daily" },
  { id: "night", title: "night", description: "a curved hand bends down over the back of the other, like a setting sun.", difficulty: "growing", tags: ["time", "home"], gesture_ids: ["night"], scenario_tag: "home" },
  { id: "morning", title: "morning", description: "a flat hand rises from inside the opposite elbow, the sun coming up.", difficulty: "growing", tags: ["time", "home"], gesture_ids: ["morning"], scenario_tag: "home" },
  { id: "dog", title: "dog", description: "pat your leg, then snap, like calling a puppy over.", difficulty: "starter", tags: ["animals", "fun"], gesture_ids: ["dog"], scenario_tag: "family" },
  { id: "cat", title: "cat", description: "pinched fingers stroke outward from the cheek, drawing whiskers.", difficulty: "starter", tags: ["animals", "fun"], gesture_ids: ["cat"], scenario_tag: "family" },
  { id: "fish", title: "fish", description: "a flat hand wiggles forward through the water, fingers loose.", difficulty: "starter", tags: ["animals", "fun"], gesture_ids: ["fish"], scenario_tag: "family" },
  { id: "sun", title: "sun", description: "fingers point up and open out wide, rays spreading from a circle.", difficulty: "starter", tags: ["nature", "weather"], gesture_ids: ["sun"], scenario_tag: "daily" },
  { id: "rain", title: "rain", description: "curved hands drop down in little taps, fingers fluttering.", difficulty: "growing", tags: ["nature", "weather"], gesture_ids: ["rain"], scenario_tag: "daily" },
  { id: "car", title: "car", description: "both fists grip an invisible wheel and turn side to side.", difficulty: "starter", tags: ["things", "places"], gesture_ids: ["car"], scenario_tag: "daily" },
  { id: "open", title: "open", description: "flat hands start together, then swing apart like double doors.", difficulty: "starter", tags: ["actions", "daily"], gesture_ids: ["open"], scenario_tag: "daily" },
  { id: "big", title: "big", description: "two 'l' hands pull apart to show something large.", difficulty: "starter", tags: ["describe", "daily"], gesture_ids: ["big"], scenario_tag: "daily" },
  { id: "small", title: "small", description: "flat hands come close together, just a little gap between them.", difficulty: "starter", tags: ["describe", "daily"], gesture_ids: ["small"], scenario_tag: "daily" },
  { id: "alphabet-a", title: "letter a", description: "closed fist with the thumb resting along the side, keep it flat, not tucked.", difficulty: "starter", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_a"], scenario_tag: "alphabet" },
  { id: "alphabet-b", title: "letter b", description: "four fingers up flat; thumb crosses the palm to meet the pinky base.", difficulty: "starter", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_b"], scenario_tag: "alphabet" },
  { id: "alphabet-c", title: "letter c", description: "fingers and thumb curve to form a relaxed letter c.", difficulty: "starter", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_c"], scenario_tag: "alphabet" },
  { id: "alphabet-d", title: "letter d", description: "index up; the other three curl down so their tips touch the thumb pad.", difficulty: "starter", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_d"], scenario_tag: "alphabet" },
  { id: "alphabet-e", title: "letter e", description: "fingers fold flat; thumb tucks horizontally across the fingertips.", difficulty: "growing", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_e"], scenario_tag: "alphabet" },
  { id: "alphabet-f", title: "letter f", description: "thumb and index pinch into an 'ok'; middle, ring, and pinky stay tall.", difficulty: "starter", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_f"], scenario_tag: "alphabet" },
  { id: "alphabet-g", title: "letter g", description: "fist on its side; thumb and index point forward in parallel.", difficulty: "growing", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_g"], scenario_tag: "alphabet" },
  { id: "alphabet-h", title: "letter h", description: "index and middle stacked, pointing sideways; the rest fold down.", difficulty: "growing", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_h"], scenario_tag: "alphabet" },
  { id: "alphabet-i", title: "letter i", description: "make a fist with the thumb across, then lift only the pinky.", difficulty: "starter", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_i"], scenario_tag: "alphabet" },
  { id: "alphabet-j", title: "letter j", description: "start in 'i'; trace a small j hook in the air with the pinky.", difficulty: "growing", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_j"], scenario_tag: "alphabet" },
  { id: "alphabet-k", title: "letter k", description: "index up, middle angled out; thumb rests in the v between them.", difficulty: "growing", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_k"], scenario_tag: "alphabet" },
  { id: "alphabet-l", title: "letter l", description: "thumb out sideways and index straight up, a clean 90° angle.", difficulty: "starter", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_l"], scenario_tag: "alphabet" },
  { id: "alphabet-m", title: "letter m", description: "fold the first three fingers down over the thumb; pinky stays curled.", difficulty: "growing", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_m"], scenario_tag: "alphabet" },
  { id: "alphabet-n", title: "letter n", description: "fold index and middle over the thumb; ring and pinky stay tight.", difficulty: "growing", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_n"], scenario_tag: "alphabet" },
  { id: "alphabet-o", title: "letter o", description: "all fingertips touch the thumb pad to form a round 'o'.", difficulty: "starter", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_o"], scenario_tag: "alphabet" },
  { id: "alphabet-p", title: "letter p", description: "make a 'k' shape, then tip the whole hand so the index aims at the floor.", difficulty: "growing", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_p"], scenario_tag: "alphabet" },
  { id: "alphabet-q", title: "letter q", description: "make a 'g', then tip the knuckles forward so it points downward.", difficulty: "growing", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_q"], scenario_tag: "alphabet" },
  { id: "alphabet-r", title: "letter r", description: "twist the index over the middle; the rest curl with thumb across.", difficulty: "growing", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_r"], scenario_tag: "alphabet" },
  { id: "alphabet-s", title: "letter s", description: "tight fist with the thumb wrapped over the front of the fingers.", difficulty: "starter", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_s"], scenario_tag: "alphabet" },
  { id: "alphabet-t", title: "letter t", description: "fold the fingers; let the thumb peek between index and middle knuckles.", difficulty: "growing", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_t"], scenario_tag: "alphabet" },
  { id: "alphabet-u", title: "letter u", description: "two fingers straight up and touching; ring and pinky curl over the thumb.", difficulty: "starter", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_u"], scenario_tag: "alphabet" },
  { id: "alphabet-v", title: "letter v", description: "index and middle up but split apart; the others fold tight.", difficulty: "starter", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_v"], scenario_tag: "alphabet" },
  { id: "alphabet-w", title: "letter w", description: "three fingers up like a fan; thumb pins the pinky across the palm.", difficulty: "starter", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_w"], scenario_tag: "alphabet" },
  { id: "alphabet-x", title: "letter x", description: "fist with the index out and bent at the middle knuckle, a small hook.", difficulty: "growing", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_x"], scenario_tag: "alphabet" },
  { id: "alphabet-y", title: "letter y", description: "extend thumb and pinky; the middle three fingers fold to the palm.", difficulty: "starter", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_y"], scenario_tag: "alphabet" },
  { id: "alphabet-z", title: "letter z", description: "point with the index and trace a clean z, three quick strokes.", difficulty: "growing", tags: ["alphabet", "fingerspelling"], gesture_ids: ["letter_z"], scenario_tag: "alphabet" },
  {
    id: "two-hand-book",
    title: "book with two hands",
    description: "press your palms together, then open them like the covers of a book.",
    difficulty: "growing",
    tags: ["two hands", "school", "things"],
    gesture_ids: ["both_book"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-more",
    title: "more with two hands",
    description: "pinch the fingertips of each hand and tap them together twice.",
    difficulty: "starter",
    tags: ["two hands", "mealtime", "needs"],
    gesture_ids: ["both_more"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-school",
    title: "school with two hands",
    description: "flat hand claps down twice onto your other open palm.",
    difficulty: "starter",
    tags: ["two hands", "school"],
    gesture_ids: ["both_school"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-help",
    title: "help with two hands",
    description: "rest a thumbs-up fist on your open palm and lift both together.",
    difficulty: "starter",
    tags: ["two hands", "needs", "safety"],
    gesture_ids: ["both_help"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-friend",
    title: "friend with two hands",
    description: "hook your index fingers together, then swap which one is on top.",
    difficulty: "growing",
    tags: ["two hands", "people"],
    gesture_ids: ["both_friend"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-play",
    title: "play with two hands",
    description: "both hands in a 'y', thumbs and pinkies out, twist them gently.",
    difficulty: "starter",
    tags: ["two hands", "fun"],
    gesture_ids: ["both_play"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-finished",
    title: "all done with two hands",
    description: "both open hands, fingers spread, flip outward at the same time.",
    difficulty: "starter",
    tags: ["two hands", "mealtime", "daily"],
    gesture_ids: ["both_finished"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-love",
    title: "love with two hands",
    description: "cross both fists over your heart and hold them close.",
    difficulty: "starter",
    tags: ["two hands", "feelings", "family"],
    gesture_ids: ["both_love"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-big",
    title: "big with two hands",
    description: "two 'l' hands start close together and pull apart.",
    difficulty: "starter",
    tags: ["two hands", "describing"],
    gesture_ids: ["both_big"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-open",
    title: "open with two hands",
    description: "flat hands side by side, then swing apart like double doors.",
    difficulty: "starter",
    tags: ["two hands", "daily"],
    gesture_ids: ["both_open"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-name",
    title: "name with two hands",
    description: "two-finger 'h' hands cross and tap each other twice.",
    difficulty: "growing",
    tags: ["two hands", "conversation"],
    gesture_ids: ["both_name"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-family",
    title: "family with two hands",
    description: "two 'f' hands circle outward and meet again at the pinkies.",
    difficulty: "fluent",
    tags: ["two hands", "family"],
    gesture_ids: ["both_family"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-want",
    title: "want with two hands",
    description: "both claw hands, palms up, pull in toward your body.",
    difficulty: "growing",
    tags: ["two hands", "needs"],
    gesture_ids: ["both_want"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-scared",
    title: "scared with two hands",
    description: "both fists spring open in front of your chest, fingers wide.",
    difficulty: "growing",
    tags: ["two hands", "feelings"],
    gesture_ids: ["both_scared"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-rain",
    title: "rain with two hands",
    description: "curved hands drop down together with little fluttering taps.",
    difficulty: "growing",
    tags: ["two hands", "weather"],
    gesture_ids: ["both_rain"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-cold",
    title: "cold with two hands",
    description: "both fists up near your shoulders, give them a shiver.",
    difficulty: "starter",
    tags: ["two hands", "weather"],
    gesture_ids: ["both_cold"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-car",
    title: "car with two hands",
    description: "two fists grip an invisible wheel and steer side to side.",
    difficulty: "starter",
    tags: ["two hands", "getting around"],
    gesture_ids: ["both_car"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-again",
    title: "again with two hands",
    description: "curved hand flips over and lands in your flat palm.",
    difficulty: "growing",
    tags: ["two hands", "school"],
    gesture_ids: ["both_again"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-doctor",
    title: "doctor with two hands",
    description: "'d' hand taps the inside of your other wrist, like checking a pulse.",
    difficulty: "fluent",
    tags: ["two hands", "people", "safety"],
    gesture_ids: ["both_doctor"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-night",
    title: "night with two hands",
    description: "curved hand dips down over the back of your flat arm, a setting sun.",
    difficulty: "fluent",
    tags: ["two hands", "time"],
    gesture_ids: ["both_night"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-baby",
    title: "baby with two hands",
    description: "arms cradled one over the other, rock them side to side.",
    difficulty: "starter",
    tags: ["two hands", "family"],
    gesture_ids: ["both_baby"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-ball",
    title: "ball with two hands",
    description: "curve the fingers of both hands and touch the tips around a ball.",
    difficulty: "starter",
    tags: ["two hands", "fun"],
    gesture_ids: ["both_ball"],
    scenario_tag: "two hands",
  },
  {
    id: "two-hand-now",
    title: "now with two hands",
    description: "both bent hands drop down together, once, right here.",
    difficulty: "growing",
    tags: ["two hands", "time"],
    gesture_ids: ["both_now"],
    scenario_tag: "two hands",
  },
];

// keep in sync with backend/services/routine_service.py so the app works offline
const fallbackRoutines: Routine[] = [
  {
    id: "greet-family",
    name: "greet your family",
    description: "a gentle wave to say hi, one step, warm vibe.",
    scenario_tag: "daily",
    steps: [
      { gesture_id: "hello", prompt: "sign 'hello'", hint: "open palm, fingers up, tip of thumb at temple." },
    ],
  },
  {
    id: "ask-water",
    name: "i need water",
    description: "greet, then ask, two steps, a tiny conversation.",
    scenario_tag: "daily",
    steps: [
      { gesture_id: "hello", prompt: "start with 'hello'", hint: "open palm, fingers up, gentle wave." },
      { gesture_id: "water", prompt: "now ask for 'water'", hint: "'w' shape, index, middle, ring up; thumb across palm." },
    ],
  },
  {
    id: "mealtime-hello-water",
    name: "mealtime warmup",
    description: "say hello, then ask for water, practice the whole sequence.",
    scenario_tag: "mealtime",
    steps: [
      { gesture_id: "hello", prompt: "greet", hint: "open palm, hold for a beat." },
      { gesture_id: "water", prompt: "ask for water", hint: "three fingers up, thumb tucked in." },
      { gesture_id: "hello", prompt: "wave to close", hint: "same hello, friendly and relaxed." },
    ],
  },
  {
    id: "basic-conversation",
    name: "basic conversation",
    description: "greet, thank, apologise, the politeness loop every learner needs.",
    scenario_tag: "daily",
    steps: [
      { gesture_id: "hello", prompt: "sign 'hello'", hint: "open palm up, say hi." },
      { gesture_id: "thank_you", prompt: "sign 'thank you'", hint: "flat hand from chin outward, palm toward you." },
      { gesture_id: "please", prompt: "sign 'please'", hint: "soft hand at chest, small circle motion." },
      { gesture_id: "sorry", prompt: "sign 'sorry'", hint: "closed fist on chest, small circle." },
    ],
  },
  {
    id: "at-home",
    name: "at home",
    description: "everyday needs around the house, food, water, rest.",
    scenario_tag: "home",
    steps: [
      { gesture_id: "hello", prompt: "start with 'hello'", hint: "open palm wave." },
      { gesture_id: "food", prompt: "ask for 'food'", hint: "pinch fingertips together, tap toward the mouth." },
      { gesture_id: "water", prompt: "ask for 'water'", hint: "'w' shape, thumb across palm." },
      { gesture_id: "sleep", prompt: "sign 'sleep'", hint: "soft fingers drifting down the face." },
    ],
  },
  {
    id: "emergency-help",
    name: "emergency help",
    description: "urgent signs, help, stop, pain. practise them steady.",
    scenario_tag: "safety",
    steps: [
      { gesture_id: "help", prompt: "sign 'help'", hint: "thumb up on a closed fist, lifted on the other palm." },
      { gesture_id: "stop", prompt: "sign 'stop'", hint: "flat palm facing out, fingers straight up." },
      { gesture_id: "pain", prompt: "sign 'pain'", hint: "index out, a short firm jab forward." },
    ],
  },
  {
    id: "school-day",
    name: "school day",
    description: "signs you might use before, during, or after school.",
    scenario_tag: "daily",
    steps: [
      { gesture_id: "hello", prompt: "greet your teacher", hint: "open palm wave." },
      { gesture_id: "school", prompt: "sign 'school'", hint: "flat palms clapping, calling attention." },
      { gesture_id: "friend", prompt: "sign 'friend'", hint: "hook index fingers and swap." },
      { gesture_id: "finished", prompt: "sign 'finished'", hint: "open palms flipped outward, day's done." },
    ],
  },
  {
    id: "doctor-visit",
    name: "doctor visit",
    description: "practise telling the doctor what you need.",
    scenario_tag: "safety",
    steps: [
      { gesture_id: "hello", prompt: "greet the doctor", hint: "open palm wave." },
      { gesture_id: "doctor", prompt: "sign 'doctor'", hint: "'d' hand tapped on the wrist." },
      { gesture_id: "pain", prompt: "sign 'pain'", hint: "index out, firm jab." },
      { gesture_id: "help", prompt: "ask for 'help'", hint: "thumb up fist, lifted." },
      { gesture_id: "thank_you", prompt: "sign 'thank you'", hint: "flat hand from chin outward." },
    ],
  },
  {
    id: "play-time",
    name: "play time",
    description: "hang out with friends, invite, play, and wrap up.",
    scenario_tag: "family",
    steps: [
      { gesture_id: "come", prompt: "beckon a friend", hint: "index finger beckoning, palm up." },
      { gesture_id: "play", prompt: "sign 'play'", hint: "'y' hand, thumb and pinky out, shake." },
      { gesture_id: "more", prompt: "ask for 'more'", hint: "pinched fingertips tapped together." },
      { gesture_id: "finished", prompt: "sign 'finished'", hint: "open palms flipped outward." },
    ],
  },
  {
    id: "morning-routine",
    name: "morning routine",
    description: "wake-up sequence, greet, ask for breakfast, head out.",
    scenario_tag: "home",
    steps: [
      { gesture_id: "hello", prompt: "say 'hello'", hint: "open palm wave." },
      { gesture_id: "eat", prompt: "ask to 'eat'", hint: "flat hand, fingertips tapping toward the mouth." },
      { gesture_id: "drink", prompt: "ask to 'drink'", hint: "c-shape hand tilted back to your lips." },
      { gesture_id: "school", prompt: "sign 'school'", hint: "flat palms clapping twice." },
      { gesture_id: "go", prompt: "sign 'go'", hint: "index finger out, thumb up, off you go." },
    ],
  },
  {
    id: "bedtime-routine",
    name: "bedtime routine",
    description: "wind-down, finish the day, ask for water, head to bed.",
    scenario_tag: "home",
    steps: [
      { gesture_id: "finished", prompt: "sign 'finished'", hint: "open palms flipped outward." },
      { gesture_id: "water", prompt: "ask for 'water'", hint: "'w' shape, thumb across palm." },
      { gesture_id: "tired", prompt: "sign 'tired'", hint: "fingers droop at the second knuckle." },
      { gesture_id: "sleep", prompt: "sign 'sleep'", hint: "soft fingers drift down the face." },
    ],
  },
  {
    id: "feelings-checkin",
    name: "feelings check-in",
    description: "name what you feel, pain, tired, finished, or more.",
    scenario_tag: "feelings",
    steps: [
      { gesture_id: "hello", prompt: "start with 'hello'", hint: "open palm wave." },
      { gesture_id: "tired", prompt: "sign 'tired'", hint: "fingers drooping at the knuckle." },
      { gesture_id: "pain", prompt: "sign 'pain'", hint: "index out, short firm jab." },
      { gesture_id: "help", prompt: "ask for 'help'", hint: "thumb up fist, lifted on the other palm." },
      { gesture_id: "thank_you", prompt: "say 'thank you'", hint: "flat hand from chin outward." },
    ],
  },
  {
    id: "polite-pair",
    name: "polite pair",
    description: "the two-word combo every kid hears, please and thank you.",
    scenario_tag: "manners",
    steps: [
      { gesture_id: "please", prompt: "sign 'please'", hint: "soft hand at the chest, small circle." },
      { gesture_id: "thank_you", prompt: "sign 'thank you'", hint: "flat hand from chin outward." },
    ],
  },
  {
    id: "yes-no-warmup",
    name: "yes / no warmup",
    description: "answer fast, yes, no, wait, finished.",
    scenario_tag: "communication",
    steps: [
      { gesture_id: "yes", prompt: "sign 'yes'", hint: "closed fist, gentle nod motion." },
      { gesture_id: "no", prompt: "sign 'no'", hint: "index and middle out, snap to thumb." },
      { gesture_id: "wait", prompt: "sign 'wait'", hint: "fingers half-curled, small wiggle." },
      { gesture_id: "finished", prompt: "sign 'finished'", hint: "open palms flipped outward." },
    ],
  },
  {
    id: "greeting-tour",
    name: "greeting tour",
    description: "warm-up that touches every introduction sign.",
    scenario_tag: "daily",
    steps: [
      { gesture_id: "hello", prompt: "sign 'hello'", hint: "open palm wave." },
      { gesture_id: "friend", prompt: "sign 'friend'", hint: "hook index fingers, swap which is on top." },
      { gesture_id: "family", prompt: "sign 'family'", hint: "pinch hand sweeping in a circle." },
      { gesture_id: "school", prompt: "sign 'school'", hint: "flat palms clapping twice." },
      { gesture_id: "thank_you", prompt: "sign 'thank you'", hint: "flat hand from chin outward." },
    ],
  },
  {
    id: "snack-time",
    name: "snack time",
    description: "ask for what you want, eat, drink, more, finished.",
    scenario_tag: "mealtime",
    steps: [
      { gesture_id: "please", prompt: "start with 'please'", hint: "soft hand at the chest, small circle." },
      { gesture_id: "eat", prompt: "ask to 'eat'", hint: "fingertips tap toward the mouth." },
      { gesture_id: "drink", prompt: "ask to 'drink'", hint: "c-shape hand tilted to your lips." },
      { gesture_id: "more", prompt: "ask for 'more'", hint: "pinched fingertips tapped together." },
      { gesture_id: "finished", prompt: "sign 'finished'", hint: "open palms flipped outward." },
    ],
  },
  {
    id: "safety-drill",
    name: "safety drill",
    description: "the urgent set, stop, help, pain, doctor.",
    scenario_tag: "safety",
    steps: [
      { gesture_id: "stop", prompt: "sign 'stop'", hint: "flat palm forward, fingers up, held still." },
      { gesture_id: "help", prompt: "sign 'help'", hint: "thumb up fist lifted on the other palm." },
      { gesture_id: "pain", prompt: "sign 'pain'", hint: "index out, short firm jab." },
      { gesture_id: "doctor", prompt: "sign 'doctor'", hint: "'d' hand tapped on the wrist." },
    ],
  },
  {
    id: "house-tour",
    name: "house tour",
    description: "walking signs around the house, home, bathroom, sleep.",
    scenario_tag: "home",
    steps: [
      { gesture_id: "home", prompt: "sign 'home'", hint: "pinched fingertips from cheek to jaw." },
      { gesture_id: "bathroom", prompt: "sign 'bathroom'", hint: "fist with thumb between index and middle, shake." },
      { gesture_id: "sleep", prompt: "sign 'sleep'", hint: "soft fingers drifting down the face." },
      { gesture_id: "finished", prompt: "sign 'finished'", hint: "open palms flipped outward." },
    ],
  },
  {
    id: "come-and-go",
    name: "come and go",
    description: "directions in motion, come, go, wait, more.",
    scenario_tag: "communication",
    steps: [
      { gesture_id: "come", prompt: "sign 'come'", hint: "index finger beckoning, palm up." },
      { gesture_id: "wait", prompt: "sign 'wait'", hint: "fingers half-curled, small wiggle." },
      { gesture_id: "go", prompt: "sign 'go'", hint: "index out, thumb up, off you go." },
      { gesture_id: "more", prompt: "ask for 'more'", hint: "pinched fingertips tapped together." },
    ],
  },
  {
    id: "alphabet-vowels",
    name: "vowels, a · e · i · o · u",
    description: "the five vowels in a row, same anchor, five different shapes.",
    scenario_tag: "alphabet",
    steps: [
      { gesture_id: "letter_a", prompt: "sign 'a'", hint: "closed fist with the thumb resting along the side." },
      { gesture_id: "letter_e", prompt: "sign 'e'", hint: "fingers fold flat; thumb tucks across the fingertips." },
      { gesture_id: "letter_i", prompt: "sign 'i'", hint: "fist with the thumb across; lift only the pinky." },
      { gesture_id: "letter_o", prompt: "sign 'o'", hint: "all fingertips touch the thumb to form a round o." },
      { gesture_id: "letter_u", prompt: "sign 'u'", hint: "index and middle straight up and touching." },
    ],
  },
  {
    id: "alphabet-easy-five",
    name: "easy five, a · b · c · l · y",
    description: "starter shapes that are visually distinct and easy to hold.",
    scenario_tag: "alphabet",
    steps: [
      { gesture_id: "letter_a", prompt: "sign 'a'", hint: "closed fist, thumb along the side." },
      { gesture_id: "letter_b", prompt: "sign 'b'", hint: "four fingers up flat, thumb across the palm." },
      { gesture_id: "letter_c", prompt: "sign 'c'", hint: "fingers and thumb curve like a c." },
      { gesture_id: "letter_l", prompt: "sign 'l'", hint: "thumb out sideways, index straight up." },
      { gesture_id: "letter_y", prompt: "sign 'y'", hint: "thumb and pinky out, middle three folded." },
    ],
  },
  {
    id: "alphabet-pairs-mn",
    name: "tricky pair, m vs n",
    description: "two letters that share a thumb-tucked shape; nail the difference.",
    scenario_tag: "alphabet",
    steps: [
      { gesture_id: "letter_m", prompt: "sign 'm' (three fingers over thumb)", hint: "fold index, middle, and ring down over the thumb." },
      { gesture_id: "letter_n", prompt: "sign 'n' (two fingers over thumb)", hint: "fold only index and middle over the thumb." },
      { gesture_id: "letter_t", prompt: "now 't', thumb peeks between fingers", hint: "thumb tip pops up between index and middle knuckles." },
    ],
  },
  {
    id: "alphabet-pairs-kp",
    name: "tricky pair, k vs p",
    description: "same hand shape, different palm direction.",
    scenario_tag: "alphabet",
    steps: [
      { gesture_id: "letter_k", prompt: "sign 'k', index up, middle out", hint: "v-shape with thumb in the gap; palm faces forward." },
      { gesture_id: "letter_p", prompt: "sign 'p', same shape, palm down", hint: "tip the whole hand so the index aims at the floor." },
    ],
  },
  {
    id: "alphabet-pairs-gq",
    name: "tricky pair, g vs q",
    description: "another rotation pair, g points forward, q points down.",
    scenario_tag: "alphabet",
    steps: [
      { gesture_id: "letter_g", prompt: "sign 'g'", hint: "fist on its side; thumb and index point forward." },
      { gesture_id: "letter_q", prompt: "sign 'q'", hint: "same shape, but tipped so it points at the floor." },
    ],
  },
  {
    id: "alphabet-pairs-uv",
    name: "tricky pair, u vs v",
    description: "two fingers up, together for u, spread for v.",
    scenario_tag: "alphabet",
    steps: [
      { gesture_id: "letter_u", prompt: "sign 'u'", hint: "index and middle straight up, touching." },
      { gesture_id: "letter_v", prompt: "sign 'v'", hint: "index and middle up, but split apart." },
    ],
  },
  {
    id: "spell-mom",
    name: "spell 'mom'",
    description: "your first family word, three letters, three shapes.",
    scenario_tag: "alphabet",
    steps: [
      { gesture_id: "letter_m", prompt: "1/3 · sign 'm'", hint: "fold three fingers down over the thumb." },
      { gesture_id: "letter_o", prompt: "2/3 · sign 'o'", hint: "fingertips touch the thumb to form an o." },
      { gesture_id: "letter_m", prompt: "3/3 · sign 'm' again", hint: "back to the m shape, pause, hold, breathe." },
    ],
  },
  {
    id: "spell-dad",
    name: "spell 'dad'",
    description: "another family word, d to a and back.",
    scenario_tag: "alphabet",
    steps: [
      { gesture_id: "letter_d", prompt: "1/3 · sign 'd'", hint: "index up; the other three curl to meet the thumb pad." },
      { gesture_id: "letter_a", prompt: "2/3 · sign 'a'", hint: "closed fist, thumb along the side." },
      { gesture_id: "letter_d", prompt: "3/3 · sign 'd' again", hint: "back to the d shape." },
    ],
  },
  {
    id: "spell-yes",
    name: "spell 'yes'",
    description: "fingerspell what you also know as a single sign.",
    scenario_tag: "alphabet",
    steps: [
      { gesture_id: "letter_y", prompt: "1/3 · sign 'y'", hint: "thumb and pinky out, middle three folded." },
      { gesture_id: "letter_e", prompt: "2/3 · sign 'e'", hint: "fingers fold flat; thumb tucks across them." },
      { gesture_id: "letter_s", prompt: "3/3 · sign 's'", hint: "tight fist, thumb wrapped over the front." },
    ],
  },
  {
    id: "spell-cat",
    name: "spell 'cat'",
    description: "starter animal, three crisp letters.",
    scenario_tag: "alphabet",
    steps: [
      { gesture_id: "letter_c", prompt: "1/3 · sign 'c'", hint: "fingers and thumb curve into a c." },
      { gesture_id: "letter_a", prompt: "2/3 · sign 'a'", hint: "closed fist, thumb along the side." },
      { gesture_id: "letter_t", prompt: "3/3 · sign 't'", hint: "thumb peeks between index and middle knuckles." },
    ],
  },
  {
    id: "spell-dog",
    name: "spell 'dog'",
    description: "another animal, d, then o, then g.",
    scenario_tag: "alphabet",
    steps: [
      { gesture_id: "letter_d", prompt: "1/3 · sign 'd'", hint: "index up; others curl to meet the thumb." },
      { gesture_id: "letter_o", prompt: "2/3 · sign 'o'", hint: "round 'o', fingertips meet the thumb." },
      { gesture_id: "letter_g", prompt: "3/3 · sign 'g'", hint: "fist on its side, thumb and index forward." },
    ],
  },
  {
    id: "spell-fox",
    name: "spell 'fox'",
    description: "shape jump, f, o, x, three very different hands.",
    scenario_tag: "alphabet",
    steps: [
      { gesture_id: "letter_f", prompt: "1/3 · sign 'f'", hint: "thumb and index pinch; middle/ring/pinky stay tall." },
      { gesture_id: "letter_o", prompt: "2/3 · sign 'o'", hint: "round 'o', fingertips meet the thumb." },
      { gesture_id: "letter_x", prompt: "3/3 · sign 'x'", hint: "fist with the index out and bent at the knuckle." },
    ],
  },
  {
    id: "spell-zoo",
    name: "spell 'zoo'",
    description: "trace a z, then double 'o', three shapes, two repeated.",
    scenario_tag: "alphabet",
    steps: [
      { gesture_id: "letter_z", prompt: "1/3 · sign 'z'", hint: "point with the index and trace a clean z." },
      { gesture_id: "letter_o", prompt: "2/3 · sign 'o'", hint: "round 'o', fingertips meet the thumb." },
      { gesture_id: "letter_o", prompt: "3/3 · sign 'o' again", hint: "hold the same 'o' shape, pause for the gap." },
    ],
  },
  {
    id: "spell-hi",
    name: "spell 'hi'",
    description: "your shortest spell-along, just two letters.",
    scenario_tag: "alphabet",
    steps: [
      { gesture_id: "letter_h", prompt: "1/2 · sign 'h'", hint: "index and middle stacked, pointing sideways." },
      { gesture_id: "letter_i", prompt: "2/2 · sign 'i'", hint: "fist with the thumb across; lift only the pinky." },
    ],
  },
  {
    id: "big-feelings",
    name: "big feelings",
    description: "name the four big ones so they are easier to carry.",
    scenario_tag: "feelings",
    steps: [
      { gesture_id: "happy", prompt: "sign 'happy'", hint: "flat hand brushing upward on the chest." },
      { gesture_id: "sad", prompt: "sign 'sad'", hint: "open hand slides down in front of the face." },
      { gesture_id: "angry", prompt: "sign 'angry'", hint: "claw hand at the face, pulled away sharply." },
      { gesture_id: "scared", prompt: "sign 'scared'", hint: "claw hands spring open at the chest." },
    ],
  },
  {
    id: "love-and-family",
    name: "love and family",
    description: "mom, dad, baby, and the sign that holds them together.",
    scenario_tag: "family",
    steps: [
      { gesture_id: "mom", prompt: "sign 'mom'", hint: "open hand, thumb taps the chin." },
      { gesture_id: "dad", prompt: "sign 'dad'", hint: "same hand, thumb taps the forehead." },
      { gesture_id: "baby", prompt: "sign 'baby'", hint: "arms stacked and rocking gently." },
      { gesture_id: "love", prompt: "sign 'love'", hint: "fists crossed over the heart." },
    ],
  },
  {
    id: "ask-for-it",
    name: "ask for it",
    description: "want, more, please, thank you. the polite request loop.",
    scenario_tag: "manners",
    steps: [
      { gesture_id: "want", prompt: "sign 'want'", hint: "claw hands pulled in toward your body." },
      { gesture_id: "more", prompt: "ask for 'more'", hint: "pinched fingertips tapped together." },
      { gesture_id: "please", prompt: "say 'please'", hint: "soft hand at the chest, small circle." },
      { gesture_id: "thank_you", prompt: "say 'thank you'", hint: "flat hand from chin outward." },
    ],
  },
  {
    id: "hot-and-cold",
    name: "hot and cold",
    description: "temperature talk, then ask for a drink.",
    scenario_tag: "daily",
    steps: [
      { gesture_id: "hot", prompt: "sign 'hot'", hint: "claw hand at the mouth, twisted away fast." },
      { gesture_id: "cold", prompt: "sign 'cold'", hint: "both fists raised and shaking." },
      { gesture_id: "water", prompt: "ask for 'water'", hint: "'w' shape, thumb across palm." },
      { gesture_id: "drink", prompt: "ask to 'drink'", hint: "c-shape hand tilted to your lips." },
    ],
  },
  {
    id: "story-time",
    name: "story time",
    description: "settle in with a book and some music, then say goodnight.",
    scenario_tag: "home",
    steps: [
      { gesture_id: "book", prompt: "sign 'book'", hint: "flat palms together, then open like covers." },
      { gesture_id: "music", prompt: "sign 'music'", hint: "flat hand waves over the forearm." },
      { gesture_id: "sleep", prompt: "sign 'sleep'", hint: "soft fingers drift down the face." },
      { gesture_id: "finished", prompt: "sign 'finished'", hint: "open palms flipped outward." },
    ],
  },
  {
    id: "where-is-it",
    name: "where is it?",
    description: "ask where, then name the places you know.",
    scenario_tag: "communication",
    steps: [
      { gesture_id: "where", prompt: "ask 'where'", hint: "index finger up, wagging side to side." },
      { gesture_id: "home", prompt: "sign 'home'", hint: "pinched fingertips from cheek to jaw." },
      { gesture_id: "school", prompt: "sign 'school'", hint: "flat palms clapping twice." },
      { gesture_id: "bathroom", prompt: "sign 'bathroom'", hint: "fist with thumb between index and middle." },
    ],
  },
  {
    id: "good-or-bad",
    name: "good or bad",
    description: "fast answers: good, bad, yes, no.",
    scenario_tag: "communication",
    steps: [
      { gesture_id: "good", prompt: "sign 'good'", hint: "flat hand from the chin lands palm up." },
      { gesture_id: "bad", prompt: "sign 'bad'", hint: "flat hand from the chin flips palm down." },
      { gesture_id: "yes", prompt: "sign 'yes'", hint: "closed fist, gentle nod motion." },
      { gesture_id: "no", prompt: "sign 'no'", hint: "index and middle out, snap to thumb." },
    ],
  },
  {
    id: "ball-game",
    name: "ball game",
    description: "invite a friend, play ball, ask for one more round.",
    scenario_tag: "family",
    steps: [
      { gesture_id: "come", prompt: "beckon a friend", hint: "index finger beckoning, palm up." },
      { gesture_id: "play", prompt: "sign 'play'", hint: "'y' hand, thumb and pinky out, shake." },
      { gesture_id: "ball", prompt: "sign 'ball'", hint: "curved fingers tap around an invisible ball." },
      { gesture_id: "more", prompt: "ask for 'more'", hint: "pinched fingertips tapped together." },
      { gesture_id: "finished", prompt: "sign 'finished'", hint: "open palms flipped outward." },
    ],
  },
  {
    id: "spell-love",
    name: "spell 'love'",
    description: "four letters everyone wants to know.",
    scenario_tag: "alphabet",
    steps: [
      { gesture_id: "letter_l", prompt: "1/4 · sign 'l'", hint: "thumb out sideways, index straight up." },
      { gesture_id: "letter_o", prompt: "2/4 · sign 'o'", hint: "fingertips meet the thumb in a round o." },
      { gesture_id: "letter_v", prompt: "3/4 · sign 'v'", hint: "index and middle up, split apart." },
      { gesture_id: "letter_e", prompt: "4/4 · sign 'e'", hint: "fingers fold flat, thumb tucks across." },
    ],
  },
  {
    id: "spell-sun",
    name: "spell 'sun'",
    description: "three letters, three thumb positions to notice.",
    scenario_tag: "alphabet",
    steps: [
      { gesture_id: "letter_s", prompt: "1/3 · sign 's'", hint: "tight fist, thumb wrapped over the front." },
      { gesture_id: "letter_u", prompt: "2/3 · sign 'u'", hint: "index and middle straight up, touching." },
      { gesture_id: "letter_n", prompt: "3/3 · sign 'n'", hint: "fold index and middle over the thumb." },
    ],
  },
  {
    id: "book-club",
    name: "book club",
    description: "pick a book, ask for more, then wrap it up. three two-hand signs in a row.",
    scenario_tag: "two hands",
    steps: [
      { gesture_id: "both_book", prompt: "1/3 · sign 'book'", hint: "press your palms together, then open them like the covers of a book." },
      { gesture_id: "both_more", prompt: "2/3 · sign 'more'", hint: "pinch the fingertips of each hand and tap them together twice." },
      { gesture_id: "both_finished", prompt: "3/3 · sign 'all done'", hint: "both open hands, fingers spread, flip outward at the same time." },
    ],
  },
  {
    id: "playground-pals",
    name: "playground pals",
    description: "make a friend and invite them to play ball.",
    scenario_tag: "two hands",
    steps: [
      { gesture_id: "both_friend", prompt: "1/3 · sign 'friend'", hint: "hook your index fingers together, then swap which one is on top." },
      { gesture_id: "both_play", prompt: "2/3 · sign 'play'", hint: "both hands in a 'y', thumbs and pinkies out, twist them gently." },
      { gesture_id: "both_ball", prompt: "3/3 · sign 'ball'", hint: "curve the fingers of both hands and touch the tips around a ball." },
    ],
  },
  {
    id: "rainy-day",
    name: "rainy day",
    description: "it's raining and chilly, so stay in for now.",
    scenario_tag: "two hands",
    steps: [
      { gesture_id: "both_rain", prompt: "1/3 · sign 'rain'", hint: "curved hands drop down together with little fluttering taps." },
      { gesture_id: "both_cold", prompt: "2/3 · sign 'cold'", hint: "both fists up near your shoulders, give them a shiver." },
      { gesture_id: "both_now", prompt: "3/3 · sign 'now'", hint: "both bent hands drop down together, once, right here." },
    ],
  },
  {
    id: "family-hug",
    name: "family hug",
    description: "tell your family how much they mean to you.",
    scenario_tag: "two hands",
    steps: [
      { gesture_id: "both_family", prompt: "1/3 · sign 'family'", hint: "two 'f' hands circle outward and meet again at the pinkies." },
      { gesture_id: "both_love", prompt: "2/3 · sign 'love'", hint: "cross both fists over your heart and hold them close." },
      { gesture_id: "both_baby", prompt: "3/3 · sign 'baby'", hint: "arms cradled one over the other, rock them side to side." },
    ],
  },
  {
    id: "first-day",
    name: "first day at school",
    description: "say your name and ask for help when you need it.",
    scenario_tag: "two hands",
    steps: [
      { gesture_id: "both_school", prompt: "1/3 · sign 'school'", hint: "flat hand claps down twice onto your other open palm." },
      { gesture_id: "both_name", prompt: "2/3 · sign 'name'", hint: "two-finger 'h' hands cross and tap each other twice." },
      { gesture_id: "both_help", prompt: "3/3 · sign 'help'", hint: "rest a thumbs-up fist on your open palm and lift both together." },
    ],
  },
  {
    id: "check-up",
    name: "check-up time",
    description: "a visit to the doctor, then all done.",
    scenario_tag: "two hands",
    steps: [
      { gesture_id: "both_doctor", prompt: "1/3 · sign 'doctor'", hint: "'d' hand taps the inside of your other wrist, like checking a pulse." },
      { gesture_id: "both_help", prompt: "2/3 · sign 'help'", hint: "rest a thumbs-up fist on your open palm and lift both together." },
      { gesture_id: "both_finished", prompt: "3/3 · sign 'all done'", hint: "both open hands, fingers spread, flip outward at the same time." },
    ],
  },
  {
    id: "road-trip",
    name: "road trip",
    description: "hop in the car, open the window, see something big.",
    scenario_tag: "two hands",
    steps: [
      { gesture_id: "both_car", prompt: "1/3 · sign 'car'", hint: "two fists grip an invisible wheel and steer side to side." },
      { gesture_id: "both_open", prompt: "2/3 · sign 'open'", hint: "flat hands side by side, then swing apart like double doors." },
      { gesture_id: "both_big", prompt: "3/3 · sign 'big'", hint: "two 'l' hands start close together and pull apart." },
    ],
  },
  {
    id: "bedtime-story",
    name: "bedtime story",
    description: "night falls, grab a book, read it again.",
    scenario_tag: "two hands",
    steps: [
      { gesture_id: "both_night", prompt: "1/3 · sign 'night'", hint: "curved hand dips down over the back of your flat arm, a setting sun." },
      { gesture_id: "both_book", prompt: "2/3 · sign 'book'", hint: "press your palms together, then open them like the covers of a book." },
      { gesture_id: "both_again", prompt: "3/3 · sign 'again'", hint: "curved hand flips over and lands in your flat palm." },
    ],
  },
  {
    id: "big-feelings-two-hands",
    name: "big feelings, both hands",
    description: "name a scary moment, say what you want, end with love.",
    scenario_tag: "two hands",
    steps: [
      { gesture_id: "both_scared", prompt: "1/3 · sign 'scared'", hint: "both fists spring open in front of your chest, fingers wide." },
      { gesture_id: "both_want", prompt: "2/3 · sign 'want'", hint: "both claw hands, palms up, pull in toward your body." },
      { gesture_id: "both_love", prompt: "3/3 · sign 'love'", hint: "cross both fists over your heart and hold them close." },
    ],
  },
];

export const fallbackProfiles: Profile[] = [
  {
    id: "profile-parent-1",
    user_id: "user-home-1",
    display_name: "jordan",
    avatar: "brand",
    age_group: "adult",
    role: "parent",
    created_at: "2024-01-01T00:00:00Z",
  },
  {
    id: "profile-alex",
    user_id: "user-home-1",
    display_name: "alex",
    avatar: "mint",
    age_group: "early",
    role: "child",
    created_at: "2024-01-01T00:00:01Z",
  },
  {
    id: "profile-sam",
    user_id: "user-home-1",
    display_name: "sam",
    avatar: "peach",
    age_group: "middle",
    role: "child",
    created_at: "2024-01-01T00:00:02Z",
  },
  {
    id: "profile-mia",
    user_id: "user-home-1",
    display_name: "mia",
    avatar: "lilac",
    age_group: "early",
    role: "child",
    created_at: "2024-01-01T00:00:03Z",
  },
  {
    id: "profile-noah",
    user_id: "user-home-1",
    display_name: "noah",
    avatar: "brand",
    age_group: "middle",
    role: "child",
    created_at: "2024-01-01T00:00:04Z",
  },
  {
    id: "profile-ava",
    user_id: "user-home-1",
    display_name: "ava",
    avatar: "peach",
    age_group: "early",
    role: "child",
    created_at: "2024-01-01T00:00:05Z",
  },
];

// read-through cache: fresh data when online, cached or fallback data when not
async function getWithCache<T>(
  cacheKey: string,
  url: string,
  pick: (json: unknown) => T,
  seed: T,
): Promise<T> {
  try {
    const json = await httpJson<unknown>(url);
    const data = pick(json);
    cacheWrite(cacheKey, data);
    return data;
  } catch {
    const cached = cacheRead<T>(cacheKey);
    if (cached) return cached.data;
    return seed;
  }
}

export async function fetchLessons(): Promise<Lesson[]> {
  return getWithCache(
    "lessons",
    `${API_URL}/lessons`,
    (json) => (json as { lessons: Lesson[] }).lessons,
    fallbackLessons,
  );
}

export async function fetchHealth(): Promise<{ status: string }> {
  return httpJson<{ status: string }>(`${API_URL}/health`, {
    retries: 0,
    timeoutMs: 3000,
  });
}

export async function fetchRoutines(): Promise<Routine[]> {
  return getWithCache(
    "routines",
    `${API_URL}/routines`,
    (json) => (json as { routines: Routine[] }).routines,
    fallbackRoutines,
  );
}

export async function fetchRoutine(id: string): Promise<Routine> {
  try {
    const data = await httpJson<{ routine: Routine }>(`${API_URL}/routines/${id}`);
    return data.routine;
  } catch {
    const cachedList = cacheRead<Routine[]>("routines")?.data;
    const found =
      cachedList?.find((r) => r.id === id) ?? fallbackRoutines.find((r) => r.id === id);
    if (!found) throw new Error(`routine '${id}' not found`);
    return found;
  }
}

export async function createRoutine(
  payload: RoutineCreatePayload,
): Promise<Routine | null> {
  try {
    const data = await httpJson<{ routine: Routine }>(`${API_URL}/routines`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      retries: 1,
    });
    return data.routine;
  } catch {
    return null;
  }
}

export async function updateRoutine(
  id: string,
  payload: RoutineUpdatePayload,
): Promise<Routine | null> {
  try {
    const data = await httpJson<{ routine: Routine }>(`${API_URL}/routines/${id}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      retries: 1,
    });
    return data.routine;
  } catch {
    return null;
  }
}

export async function deleteRoutine(id: string, createdBy?: string): Promise<boolean> {
  const qs = createdBy ? `?created_by=${encodeURIComponent(createdBy)}` : "";
  try {
    await httpJson<unknown>(`${API_URL}/routines/${id}${qs}`, {
      method: "DELETE",
      retries: 1,
    });
    return true;
  } catch {
    return false;
  }
}

export async function evaluateGesture(payload: EvaluatePayload): Promise<EvaluateResponse> {
  return httpJson<EvaluateResponse>(`${API_URL}/cv/evaluate`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      gesture_id: payload.gestureId,
      landmarks: payload.landmarks,
      user_id: payload.profileId,
    }),
    retries: 1,
    timeoutMs: 4000,
  });
}

function newIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `idem-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function buildProgressBody(payload: ProgressPayload) {
  return {
    profile_id: payload.profileId,
    routine_id: payload.routineId,
    gesture_id: payload.gestureId,
    accuracy: payload.accuracy,
    band: payload.band,
    attempts: payload.attempts,
    succeeded: payload.succeeded,
    completed_routine: payload.completedRoutine ?? false,
    incorrect_points: payload.incorrectPoints ?? [],
    idempotency_key: newIdempotencyKey(),
    tz_offset_minutes: -new Date().getTimezoneOffset(),
  };
}

// failed posts are queued and replayed later, the idempotency key prevents double counting
export async function postProgress(
  payload: ProgressPayload,
): Promise<ProgressPostResult | null> {
  // nothing is stored server-side during the rebuild; callers score locally
  if (READ_ONLY) return null;
  const body = buildProgressBody(payload);
  try {
    return await httpJson<ProgressPostResult>(`${API_URL}/progress`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      retries: 2,
    });
  } catch (err) {
    if (err instanceof HttpFailure) queueAppend(body);
    devlog("progress.queue", { gestureId: payload.gestureId, queued: true });
    return null;
  }
}

// one flush at a time, with exponential backoff between failed drains
let _flushInFlight = false;
let _flushFailures = 0;
let _flushNotBefore = 0;

const FLUSH_BACKOFF_BASE_MS = 1000;
const FLUSH_BACKOFF_MAX_MS = 30_000;

function _flushBackoffMs(failures: number): number {
  if (failures <= 0) return 0;
  const exp = FLUSH_BACKOFF_BASE_MS * 2 ** Math.min(failures - 1, 6);
  return Math.min(FLUSH_BACKOFF_MAX_MS, exp);
}

export async function flushQueuedProgress(): Promise<number> {
  if (_flushInFlight || READ_ONLY) return 0;
  if (Date.now() < _flushNotBefore) return 0;
  _flushInFlight = true;
  try {
    const entries = queueRead();
    if (entries.length === 0) {
      _flushFailures = 0;
      _flushNotBefore = 0;
      return 0;
    }
    devlog("queue.flush.start", { pending: entries.length });
    let drained = 0;
    let stalled = false;
    for (const entry of entries) {
      queueTouch(entry.id);
      try {
        await httpJson<ProgressPostResult>(`${API_URL}/progress`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(entry.payload),
          retries: 1,
        });
        queueRemove(entry.id);
        drained += 1;
      } catch {
        stalled = true;
        break;
      }
    }
    if (stalled) {
      _flushFailures += 1;
      const wait = _flushBackoffMs(_flushFailures);
      _flushNotBefore = Date.now() + wait;
      devlog("queue.flush.backoff", { failures: _flushFailures, waitMs: wait });
    } else {
      _flushFailures = 0;
      _flushNotBefore = 0;
    }
    if (drained > 0) devlog("queue.flush.done", { drained });
    return drained;
  } finally {
    _flushInFlight = false;
  }
}

export async function fetchProgress(profileId: string): Promise<{
  summary: ProgressSummary;
  recent: ProgressRecord[];
} | null> {
  const cacheKey = `progress:${profileId}`;
  try {
    const data = await httpJson<{ summary: ProgressSummary; recent: ProgressRecord[] }>(
      `${API_URL}/progress/${encodeURIComponent(profileId)}`,
    );
    cacheWrite(cacheKey, data);
    return data;
  } catch {
    const cached = cacheRead<{ summary: ProgressSummary; recent: ProgressRecord[] }>(
      cacheKey,
    );
    return cached?.data ?? null;
  }
}

export async function updateDailyGoal(
  profileId: string,
  target: number,
): Promise<ProgressSummary> {
  const data = await httpJson<{ summary: ProgressSummary }>(
    `${API_URL}/progress/${encodeURIComponent(profileId)}/goal`,
    {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ target }),
      retries: 1,
    },
  );
  return data.summary;
}

export async function fetchProfiles(userId?: string): Promise<Profile[]> {
  const qs = userId ? `?user_id=${encodeURIComponent(userId)}` : "";
  return getWithCache(
    `profiles${qs}`,
    `${API_URL}/profiles${qs}`,
    (json) => (json as { profiles: Profile[] }).profiles,
    fallbackProfiles,
  );
}

export async function fetchAnalytics(
  profileId: string,
): Promise<AnalyticsSnapshot | null> {
  const cacheKey = `analytics:${profileId}`;
  try {
    const data = await httpJson<{ analytics: AnalyticsSnapshot }>(
      `${API_URL}/analytics/${encodeURIComponent(profileId)}`,
    );
    cacheWrite(cacheKey, data.analytics);
    return data.analytics;
  } catch {
    const cached = cacheRead<AnalyticsSnapshot>(cacheKey);
    return cached?.data ?? null;
  }
}

export async function createProfile(
  payload: ProfileCreatePayload,
): Promise<Profile | null> {
  try {
    const data = await httpJson<{ profile: Profile }>(`${API_URL}/profiles`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        display_name: payload.displayName,
        avatar: payload.avatar,
        role: payload.role ?? "child",
        age_group: payload.ageGroup ?? "middle",
        user_id: payload.userId,
      }),
      retries: 1,
    });
    return data.profile;
  } catch {
    return null;
  }
}

export type StudySessionPayload = {
  profileId: string;
  deck: string;
  mode: "browse" | "quiz";
  cardsSeen: number;
  correct: number;
};

export type StudyDeckStats = {
  sessions: number;
  cards_seen: number;
};

export type StudyStats = {
  profile_id: string;
  total_sessions: number;
  cards_seen: number;
  quiz_seen: number;
  quiz_correct: number;
  decks: Record<string, StudyDeckStats>;
  last_studied_at: string | null;
};

export async function recordStudySession(
  payload: StudySessionPayload,
): Promise<StudyStats | null> {
  if (READ_ONLY) return null;
  try {
    const data = await httpJson<{ stats: StudyStats }>(`${API_URL}/study/sessions`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        profile_id: payload.profileId,
        deck: payload.deck,
        mode: payload.mode,
        cards_seen: payload.cardsSeen,
        correct: payload.correct,
      }),
      retries: 1,
    });
    return data.stats;
  } catch {
    return null;
  }
}

export async function fetchStudyStats(profileId: string): Promise<StudyStats | null> {
  try {
    const data = await httpJson<{ stats: StudyStats }>(
      `${API_URL}/study/${encodeURIComponent(profileId)}`,
    );
    return data.stats;
  } catch {
    return null;
  }
}
