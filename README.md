## highfive

sign language learning app. the frontend tracks your hand in the browser with mediapipe and scores it against reference gestures. the backend is a fastapi api for lessons, routines, progress, profiles and analytics. the vision folder holds the shared python gesture comparator.

learners follow guided routines, practise signs in front of a mirror view and get live feedback on which fingers are off. a camera-free study section uses flashcards and spaced repetition for revision. streaks, xp and daily goals keep practice consistent, and an educator view shows accuracy trends and weak gestures across learners. no video ever leaves the device, and the app keeps working offline from cached data.

highfive started as our software engineering project in semester 2. we are now carrying it into our software testing and automation project, with the aim of taking it to a complete, well-engineered product backed by thorough automated testing.

## requirements

### python

python 3.12.

### node

node 20.9 or newer, with npm.

## setup

### 1. clone the repo

```bash
git clone https://github.com/anshuman-krishna/HighFive.git
cd HighFive
```

### 2. create a python virtual environment

run this from the repo root.

```bash
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements-dev.txt
```

### 3. install frontend dependencies

```bash
cd frontend
npm install
cp .env.example .env.local
cd ..
```

`.env.local` points the frontend at `http://localhost:8000`. change `NEXT_PUBLIC_API_URL` if the backend runs somewhere else.

## run

### 1. start the backend

in one terminal, from the repo root:

```bash
source .venv/bin/activate
cd backend
uvicorn main:app --reload --port 8000
```

the api is at http://localhost:8000. interactive docs are at http://localhost:8000/docs.

### 2. start the frontend

in a second terminal, from the repo root:

```bash
cd frontend
npm run dev
```

open http://localhost:3000 and allow camera access when asked. the hand tracking model (about 8 mb) downloads on first use. the frontend still works if the backend is down, using a bundled catalog and cached data.

### 3. seed the database (optional)

```bash
source .venv/bin/activate
cd backend
python -m db.seed
```

this creates `backend/db/highfive.db` with mock data.

## configuration

### backend

the defaults work for local development. to change them, export these variables before starting uvicorn. see `backend/.env.example`.

- `HIGHFIVE_ENV` is `dev`, `staging` or `prod`
- `HIGHFIVE_CORS_ORIGINS` is a comma-separated list of allowed origins, default `http://localhost:3000`
- `HIGHFIVE_READ_ONLY` is `1` by default: reads and sign-ins work, every other write gets a 503 while the database is rebuilt. set `0` to accept writes
- `HIGHFIVE_RATE_LIMIT` is `<requests>/<window-seconds>` per ip for the open post endpoints, `240/60` in prod and off elsewhere
- `HIGHFIVE_AUTH_RATE_LIMIT` caps sign-in and sign-up attempts per ip, default `10/60`, `off` disables it
- `HIGHFIVE_TRUST_PROXY` set to `1` behind a reverse proxy so limits use `x-forwarded-for`
- `HIGHFIVE_MAX_BODY_BYTES` is the largest request body accepted, default `65536`
- `DATABASE_URL` is any sqlalchemy url, defaulting to sqlite at `backend/db/highfive.db`

### frontend

- `NEXT_PUBLIC_API_URL` is the backend url, default `http://localhost:8000`
- `NEXT_PUBLIC_READ_ONLY` is `1` by default: shows the "database rebuilding" notice, pauses sign-ups and other saves, and keeps xp on the device. set `0` together with `HIGHFIVE_READ_ONLY=0`

## tests

### python

from the repo root, with the virtual environment active:

```bash
python -m pytest
```

this runs the backend and vision suites.

### frontend

```bash
cd frontend
npm run typecheck
npm run build
```

## production build

### frontend

```bash
cd frontend
npm run build
npm run start
```

the service worker only registers in production builds.

### backend

```bash
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000
```

## optional server-side tracking

the comparator only needs numpy. to run `vision/core/tracker.py` on video in python, also install mediapipe and opencv:

```bash
pip install -r vision/requirements.txt
```

## layout

### folders

- `frontend/` is the next.js app
- `backend/` is the fastapi api
- `vision/` is the python gesture comparator and reference poses
- `codeQL/` holds custom codeql queries used in ci

each folder has its own readme with more detail.
