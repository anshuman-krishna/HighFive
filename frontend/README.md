# frontend

next.js (app router) with typescript, tailwind, zustand, react-query, and
framer motion. hand tracking runs in the browser through
`@mediapipe/tasks-vision`, so no video ever leaves the device.

## run

```bash
npm install
npm run dev
```

opens on http://localhost:3000. set `NEXT_PUBLIC_API_URL` to point at the
backend (defaults to `http://localhost:8000`). the app works without the
backend too, falling back to a bundled catalog and cached data.

checks:

```bash
npm run typecheck   # tsc --noEmit
npm run build       # production build
```

## structure

```
app/         one folder per route: learn, mirror, live, alphabet, study,
             play, flashcards, family, educator, create-routine,
             login, goals, progress, stickers
components/  shared primitives (Button, Card, NetworkIndicator, ...) and
             form/ (slider, counter, choice cards, weekday picker, ...)
modules/     feature-scoped code (mirror, live, learning, games, study,
             gamification, educator, profile, path, buddy, ...)
hooks/       shared hooks
lib/         zustand store, types, devlog
services/    api client, http retry layer, localStorage cache + queue
public/      pwa manifest, service worker, icons
```

## things worth knowing

- on first use the hand tracking model (about 8 MB) downloads from
  mediapipe's cdn; allow a second or two before tracking starts. the
  service worker caches it for later visits.
- the service worker only registers in production builds.
- cached api payloads are versioned (`ENTRY_VERSION` in `services/cache.ts`)
  and expire after 14 days. bump the version when a cached payload shape
  changes.
- progress posts carry idempotency keys and queue up while offline, so
  retries and replays never double-count.
- comparator math in `modules/mirror/comparator.ts` mirrors the python
  package in `vision/`. if you touch one side, touch both;
  `vision/tests/test_catalog_parity.py` will catch a mismatch.
- the study section (`/study`) never touches the camera. its hand diagrams
  are svgs drawn from the same reference vectors the comparator scores
  against, and its spaced-repetition state lives in localStorage per
  profile (`highfive.study.v1.*`).
- accounts are optional. `/login` signs in or registers; `/goals` and
  `/progress` need a session. if the api is unreachable, sign-up falls
  back to an account stored on this device only.
- practice minutes are counted in `modules/goals/usePracticeClock.ts`
  while a practice route is open and the tab is visible. they're kept per
  profile per day in localStorage and synced to `/goals/{id}/practice`
  every 30 seconds with idempotency keys.
- signs live in two places: one-hand shapes in `modules/mirror/gestures.ts`
  and two-hand signs in `modules/mirror/signs.ts`, which pair a lead shape
  with a base shape. the tracker reads up to two hands, and the hand
  picker (both, left only, right only) is remembered per device.
- while `NEXT_PUBLIC_READ_ONLY` is on, `lib/site-status.ts` stops writes the
  user asked for and explains why in a dialog, background saves are
  skipped, and `lib/local-progress.ts` keeps xp and streaks moving on the
  device.
- the practice buddy and its tour live in `modules/buddy/`. tour steps
  point at elements by their `data-tour` attribute.
- `next.config.mjs` sets the content security policy. the hand tracker
  needs `cdn.jsdelivr.net` (wasm) and `storage.googleapis.com` (model).
- the learning path lives in `modules/path/`. `curriculum.ts` lists the
  units, their lessons in order, side roads and the accessory each
  milestone unlocks; `buildPath` turns that plus the finished lessons into
  stops. `PathWorld.tsx` draws it as a tilted 3d plane you travel with the
  wheel, drag, arrow keys or the unit rail. the backend keeps a copy of the
  order in `services/curriculum.py`, and
  `backend/tests/services/test_curriculum.py` fails if the two drift.
- stars, daily quests and what hiffy is wearing live in `lib/journey.ts`
  (localStorage, per profile). a sign earns 1 star for any clean hold, 2
  at 80% and 3 at 92%; the server's `sign_best` tops up what this device
  remembers. quests are picked from the date, so everyone gets the same
  three each day.
- practice locks a sign in when the ring fills (`modules/mirror/useLockIn.ts`);
  quick lock-ins in a row build a combo. quizzes keep their own combo and
  points in `modules/study/QuizRound.tsx`.
- buttons are keycaps: `components/Button.tsx` maps variants to the
  `.hf-key-*` classes in `globals.css`. raised surfaces use `.hf-panel`.
- the background room (`components/AmbientBackdrop.tsx`) and the night
  scenes (`components/depth/NightStage.tsx`) are plain css 3d. pieces that
  would land behind text fade out, and everything holds still under
  reduced motion.
