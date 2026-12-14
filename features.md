# highfive feature list

a map of everything the app does, grouped by area, so we can split up test writing. each feature has a suggested test level:

- **u** unit (pure function, no dom or db)
- **c** component / hook (react testing library, or a fastapi controller test)
- **i** integration (api against a real test db)
- **e** end to end (browser, playwright or similar)

> note: the frontend has no test runner yet (`npm run typecheck` only). picking one (vitest + react testing library for u/c, playwright for e) is the first job on that side.

---

## 1. backend api (fastapi, `backend/`)

### 1.1 health and platform
- [ ] `GET /health` returns status (i, covered)
- [ ] config: env values `dev` / `staging` / `prod`, defaults, bad values rejected (u, covered)
- [ ] cors only allows `HIGHFIVE_CORS_ORIGINS` (i)
- [ ] security headers: strict csp on json, looser csp on `/docs` (i)
- [ ] request id: echoed back, generated when missing, oversized client ids rejected (u, covered)
- [ ] server timing header present (i)
- [ ] max body size: bodies over `HIGHFIVE_MAX_BODY_BYTES` get rejected (i)
- [ ] idempotency keys: a repeated write with the same key returns the first result and doesn't duplicate (u, covered)

### 1.2 read-only mode (`HIGHFIVE_READ_ONLY`)
- [ ] on by default: reads work, sign-in works, cv scoring works (i, covered in guards)
- [ ] every other write returns 503 (i, covered in guards)
- [ ] set to `0`: writes go through (i)

### 1.3 rate limiting
- [ ] `HIGHFIVE_RATE_LIMIT` token bucket per ip and path on open post endpoints, on in prod, off elsewhere (u)
- [ ] `HIGHFIVE_AUTH_RATE_LIMIT` caps sign-in and sign-up separately, `off` disables (u, i)
- [ ] `HIGHFIVE_TRUST_PROXY=1` uses `x-forwarded-for` (u)
- [ ] memory cap when many distinct clients hit the api (u)

### 1.4 auth (`/auth`)
- [ ] `POST /register` creates an account, 201, returns a session (i, covered)
- [ ] register rejects duplicate email, bad email, weak password (i)
- [ ] `POST /login` with right / wrong password (i, covered)
- [ ] `GET /me` with valid / expired / missing token (i, covered)
- [ ] `POST /logout` ends the session, 204, token stops working (i)
- [ ] demo account `demo@highfive.app` signs in (i)

### 1.5 ownership
- [ ] a user can only read and change their own profiles, progress, goals, study and analytics (i, covered)
- [ ] guessing another profile id returns 403/404, never data (i, covered)

### 1.6 profiles (`/profiles`)
- [ ] list profiles for the account (i, covered)
- [ ] create a profile (name, avatar colour) (i, covered)
- [ ] get one profile by id (i, covered)

### 1.7 lessons and routines (`/lessons`, `/routines`)
- [ ] list lessons (i, covered)
- [ ] curriculum / path order matches the frontend `PATH_ORDER` (u, covered)
- [ ] list, get, create (201), update, delete a routine (i, covered)
- [ ] validation: empty steps, unknown gesture ids, too-long names (i)

### 1.8 progress (`/progress`)
- [ ] post a progress entry (accuracy, gesture, xp) (i, covered)
- [ ] get progress for a profile: xp, streak, history (i, covered)
- [ ] `PUT /{profile_id}/goal` updates the daily goal (i)
- [ ] streak rules: same day, next day, missed day, timezone offset (u)

### 1.9 goals / learning plan (`/goals`)
- [ ] get, put, delete a plan (i, covered)
- [ ] `POST /{profile_id}/practice` logs practice minutes (i, covered)
- [ ] plan maths: practice weekdays, plan length, sessions left (u)

### 1.10 study (`/study`)
- [ ] post a study session (i, covered)
- [ ] get study stats for a profile (i, covered)

### 1.11 cv scoring (`/cv`)
- [ ] `POST /evaluate` scores landmarks against a gesture (i, covered)
- [ ] unknown gesture, wrong landmark count, nan values rejected (i)
- [ ] `GET /results` recent results (i, covered)

### 1.12 analytics (`/analytics`)
- [ ] per-profile accuracy trend and weak gestures (i, covered)
- [ ] empty profile returns sensible zeros (u)

### 1.13 database
- [ ] schema creates cleanly on sqlite (i, covered)
- [ ] `python -m db.seed` builds the mock household (i, covered)
- [ ] `DATABASE_URL` override works (i)

---

## 2. vision (`vision/`)

- [ ] landmark normalisation: translation, scale, rotation invariance (u, covered)
- [ ] comparator: correct / partial / incorrect bands (u, covered)
- [ ] per-finger feedback picks the right fingers (u, covered)
- [ ] gesture samples are well-formed, 21 landmarks each (u, covered)
- [ ] catalogue parity: python samples match `frontend/modules/mirror/gestures.ts` ids and vectors (u, covered)
- [ ] full pipeline: tracker output into comparator (u, covered)

---

## 3. sign recognition in the browser (`frontend/modules/mirror`, `modules/camera`)

- [ ] camera states: idle, requesting, live, denied, unsupported, disconnected, each shows the right message (c)
- [ ] hand landmarker loads, gpu delegate with cpu fallback, cpu on safari (u for `preferredDelegate`, e for loading)
- [ ] mediapipe info lines (e.g. "Created TensorFlow Lite XNNPACK delegate") don't reach `console.error` / the dev overlay (u)
- [ ] `normalizeLandmarks` / `compareGesture` match the python comparator on the same inputs (u)
- [ ] `bandFor` thresholds line up with `SUCCESS_ACCURACY_FLOOR` (u)
- [ ] `readHands`: uses the model's handedness label, falls back to position (u)
- [ ] hand mode both / left / right filters hands correctly (u)
- [ ] `readSign` notes: no hand, wrong hand, add a second hand (u)
- [ ] two-hand signs: one hand can't pass a two-hand sign (u)
- [ ] `shapeFor` mirrors guide hands for the left side, hints never left/right swapped (u)
- [ ] skeleton overlay draws on the mirrored video (c)
- [ ] lock-in: holding a sign earns stars and combos, flashes once (c)
- [ ] sign picker search and filter (c)
- [ ] every sign id has a reference shape (`isKnownSign`, `referenceFor`) (u)

## 4. guided lessons (`/learn`, `modules/learning`)

- [ ] step machine: watching, attempting, success, stuck (u / c)
- [ ] success needs 5 consecutive good samples above 50% (u)
- [ ] quality labels good / great / excellent at 50 / 70 / 85% (u)
- [ ] adaptive help: hint after 2 fails, slow mode after 4, ghost hand after 6 (u)
- [ ] demo loop speeds (3s, 5s slow) (c)
- [ ] coach hint text per note and hand mode (u)
- [ ] completion screen shows xp, stars and next step (c)
- [ ] finishing a lesson saves progress (or keeps it on device in read-only mode) (e)

## 5. learning path (`/`, `modules/path`)

- [ ] `buildPath`: units, side lessons, checkpoints, milestones, done / open / locked (u)
- [ ] 3d path scrolls by wheel, trackpad momentum, drag and arrow up/down (e)
- [ ] camera flies to the current stop, stays inside the road on resize (c / e)
- [ ] milestone road sits under the podiums (visual, e)
- [ ] path panel opens the right lesson (e)
- [ ] daily quests panel (c)
- [ ] wardrobe accessories for the buddy (c)

## 6. mirror practice (`/mirror`)

- [ ] pick any sign, live accuracy badge, finger hints (e)
- [ ] hand mode picker (c)
- [ ] works with camera denied (shows message, no crash) (e)

## 7. live sentences (`/live`, `modules/live`)

- [ ] detector only listens for `LIVE_VOCAB`, ignores letters and numbers (u)
- [ ] a new word needs 2 stable frames before it swaps (u)
- [ ] two-hand match must beat one-hand by 3% (u)
- [ ] phrase builder: add, tap to remove, clear (c)
- [ ] `glossOf` / `sentenceFrom`: question words, dropped small words, english and french grammar (u)
- [ ] speech uses en-US for asl and fr-FR for lsf (u / c)
- [ ] model unloads cleanly when leaving the page (c)

## 8. alphabet (`/alphabet`, `/alphabet/[letter]`)

- [ ] letter grid, each letter has its own page (e)
- [ ] spell-along practice of a word, letter by letter (c / e)
- [ ] unknown letter in the url shows not-found (e)

## 9. study without a camera (`/study`, `/study/[deck]`, `modules/study`)

- [ ] all decks listed with progress (c)
- [ ] `isStudyDeckId`, unknown deck shows not-found (u / e)
- [ ] leitner srs: miss resets to box 0, hit moves up, box 3 is mastered (u)
- [ ] `buildQueue` order and `deckProgress` counts (u)
- [ ] flashcard flip, again / good grading (c)
- [ ] quiz round: right / wrong answers, combo multiplier (c)
- [ ] hand diagram renders for words, letters, numbers (c)
- [ ] study session saved to the api (e)

## 10. printable cards (`/flashcards`)

- [ ] deck picker works on phone widths (e)
- [ ] print sheet: 12 cards per page, clean layout (e, print media)

## 11. game (`/play`)

- [ ] simon says phases: idle, watch, sign, cleared, missed, over (u for `useSimonSays`)
- [ ] score and restart (e)

## 12. gamification (`lib/journey`, `lib/rewards`, `lib/achievements`, `lib/challenges`)

- [ ] stars per sign from best accuracy and wins (u)
- [ ] daily quests picked per day, progress and a 15-five reward (u)
- [ ] weekly, monthly and family challenges (u)
- [ ] badges climb tiers I to V (u)
- [ ] shop: buy streak freeze (max 2), double-xp boost (15 min), buddy colours, confetti styles (u / c)
- [ ] can't buy without enough fives (u)
- [ ] daily chest once per day (u)
- [ ] ledger of recent fives (c)
- [ ] leagues: weekly board, family board uses real numbers (c / e)
- [ ] quests page, stickers page, me page (badges, streak calendar, xp chart) (e)
- [ ] hud, confetti and event toasts on rewards (c)
- [ ] rewards stored per profile, switching profile switches them (u)

## 13. goals and practice time (`/goals`, `modules/goals`)

- [ ] plan form: focus, level, minutes, weekdays, length (c)
- [ ] practice clock only counts on practice routes, ignores long gaps (u)
- [ ] manual log of minutes (c)
- [ ] week strip, calendar and minutes ring (c)
- [ ] device and server minutes merge by taking the larger (u, `secondsOn`)

## 14. progress (`/progress`)

- [ ] long view and plan-so-far sections with real data (e)
- [ ] works offline from cached data (e)

## 15. accounts and profiles (`/login`, `modules/auth`, `modules/profile`)

- [ ] sign in, sign up, sign out (e)
- [ ] password rules and strength meter (u)
- [ ] email regex (u)
- [ ] `safeNext` blocks external redirects (u)
- [ ] protected pages redirect to login and back (e)
- [ ] sign-up pause explained in read-only mode (e)
- [ ] create profile modal, avatar colours, profile switcher (c)
- [ ] backup download and restore from file (u / e)

## 16. family and educator (`/family`, `/educator`)

- [ ] family overview of every profile (e)
- [ ] educator coaching view: accuracy trend chart, finger heatmap, weak gestures (c / e)

## 17. custom routines (`/create-routine`)

- [ ] pick gestures, order steps, preview (c)
- [ ] save, edit and delete a routine (e)

## 18. languages

- [ ] asl / lsf slider in the nav, choice remembered per device (c)
- [ ] lsf names, descriptions and letter practice words load (u)
- [ ] lsf beta notice shows (c)
- [ ] first paint is always asl, saved choice applied after hydration (no hydration warnings) (e)
- [ ] french interface mode translates the page (`toFrench`, templates) (u)
- [ ] every english string on screen has a french entry (u, scan)

## 19. buddy (hiffy)

- [ ] reacts to lesson, game and practice events (c)
- [ ] hops from the landing page to the corner and opens its menu (e)
- [ ] guided tour finds visible targets, keeps the card on screen (c / e)
- [ ] works when storage is blocked (c)

## 20. app shell

- [ ] nav, mobile menu, footer links all resolve (e)
- [ ] sound effects stay quiet until the first interaction, on/off toggle remembered per device (u)
- [ ] "database rebuilding" notice when `NEXT_PUBLIC_READ_ONLY=1` (c)
- [ ] network indicator online / offline (c)
- [ ] service worker: cv assets cache-first, pages network-first, api network only, old caches purged (e)
- [ ] pwa manifest valid (e)
- [ ] 404 page (e)
- [ ] no console errors on any page (e, sweep)
- [ ] keyboard navigation and focus on every page (e, accessibility)
- [ ] no video leaves the device (e, network check: no frames sent)

## 21. non-functional

- [ ] lighthouse performance and accessibility per page
- [ ] backend load test on `/cv/evaluate` and `/progress`
- [ ] security: codeql (`codeQL/`), auth brute force limited, ownership checks
- [ ] cross-browser: chrome, safari (cpu delegate), firefox, mobile
