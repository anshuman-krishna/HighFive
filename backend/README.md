# backend

fastapi with pydantic v2, strict mvc. state is in-memory for now, so a
restart clears it; postgres is the planned next step.

## run

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

openapi docs at http://localhost:8000/docs.

`/cv/*` imports the shared vision package from the sibling folder. the
comparator itself only needs numpy; install the vision requirements only if
you plan to run server-side tracking.

## tests

```bash
pip install -r requirements-dev.txt
python -m pytest tests
```

covers routes, controllers, services, and core, with integration tests
running against the real app through a test client.

## endpoints

- `GET /health`
- `GET /lessons`
- `POST /cv/evaluate` scores 21 landmarks against a reference gesture
- `GET /cv/results?limit=N&user_id=X` recent evaluations, optionally
  filtered to one user
- `GET /routines`, `GET /routines/{id}`
- `POST /routines` create a custom routine (owner in `created_by`)
- `PUT /routines/{id}` update; the body must carry the owner's
  `created_by`, anything else gets a 403
- `DELETE /routines/{id}?created_by=X` same ownership rule, via query
  param since delete has no body
- `POST /progress` log an attempt; accepts an idempotency key (replays
  return the original response) and the client's `tz_offset_minutes` so
  streak days follow the learner's clock
- `GET /progress/{profile_id}?limit=N` summary plus recent records
- `PUT /progress/{profile_id}/goal` set the daily goal target (1 to 50)
- `GET /profiles`, `POST /profiles`, `GET /profiles/{id}`
- `GET /analytics/{profile_id}` accuracy trend, weak gestures, finger heat
- `POST /study/sessions` tally a camera-free study session (browse or quiz)
- `GET /study/{profile_id}` study totals per deck plus quiz accuracy
- `POST /auth/register` make an account (learner, parent or educator) and
  its profile; returns a bearer token. 409 if the email is taken
- `POST /auth/login` returns a token; `remember: true` keeps it for 30
  days instead of 12 hours
- `GET /auth/me`, `POST /auth/logout` with `Authorization: Bearer <token>`
- `GET /goals/{profile_id}?tz_offset_minutes=N` learning plan, today's
  practice seconds and the last 35 days
- `PUT /goals/{profile_id}` save a plan (minutes per day, practice days,
  length, accuracy target, signs per day, reminder). also sets the daily
  sign goal on `/progress`
- `DELETE /goals/{profile_id}` drop the plan, practice history stays
- `POST /goals/{profile_id}/practice` add practice seconds to a day;
  idempotency key like `/progress`

passwords are salted pbkdf2-sha256. accounts, sessions and plans live in
memory like the rest of the services, so a restart clears them. there's a
seeded demo account, `demo@highfive.app` / `practise-daily`, tied to the
parent profile.

## configuration

all optional in dev. see `.env.example` for the full list.

- `HIGHFIVE_ENV` environment label (dev, staging, prod)
- `HIGHFIVE_CORS_ORIGINS` comma-separated allowed origins
- `HIGHFIVE_READ_ONLY` on by default. reads, `/auth/login`, `/auth/logout`
  and `/cv/evaluate` work; other writes get a 503 with `code: read_only`
  and every response carries `x-highfive-mode: read-only`
- `HIGHFIVE_RATE_LIMIT` token bucket for the open POST endpoints, format
  `<requests>/<window-seconds>` per client ip; `240/60` in prod, off elsewhere
- `HIGHFIVE_AUTH_RATE_LIMIT` sign-in and sign-up attempts per ip, default
  `10/60`; `off` disables it
- `HIGHFIVE_TRUST_PROXY` read the client ip from `x-forwarded-for`
- `HIGHFIVE_MAX_BODY_BYTES` request body cap, default 64 KiB

every response gets nosniff, frame-deny, no-referrer and a `default-src
'none'` content security policy, plus hsts in prod. the api docs are
switched off in prod.

## demo data

profiles, progress, plans and study sessions are seeded from
`services/demo_data.py` at startup. the history is generated from fixed
seeds and anchored to today, so streaks and "this week" charts always look
current. in read-only mode it is regenerated when the date changes.

each learner walks the learning path (`services/curriculum.py`) up to a
set number of lessons, in order, playing a unit's checkpoint when they
finish it, so the path on the site lines up with the history.
`/progress/{id}/summary` also returns `sign_best`, the best accuracy per
sign, which the site turns into stars.

## structure

```
main.py           app factory plus middleware composition
core/             config, request ids, rate limit, server timing,
                  idempotency cache
routes/           http layer, thin, no logic
controllers/      orchestrate services into responses
services/         business logic (progress, analytics, profiles,
                  routines, cv)
models/           domain types
views/            request/response schemas
tests/            pytest suite
```

every response carries an `x-request-id` for log correlation and a
`server-timing` header with the in-app duration.
