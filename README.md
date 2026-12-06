# CodeType AI

An AI learning platform for computer students, built for **ACME Computer Institute, Gwalior**.
Students practise typing (English, code, and soon Hindi Mangal / Kruti Dev), learn computer basics, take quizzes and ask an AI tutor. Their progress is saved to their account, so it works on every lab computer.

**Stack:** MongoDB · Express · React (Vite) · Node.js · JWT auth

## Features (so far)
- Typing practice: home row, English, CPCT-style paragraphs, HTML/JS code
- Live WPM, accuracy and timer; on-screen keyboard that shows the next key and marks keys you often miss
- Guests get 2 free exercises, then must register or log in
- Register / login with mobile number + password (bcrypt-hashed, JWT session)
- Results saved to MongoDB; progress page with best WPM, average accuracy and history

## Run it locally

### 1. Database
Create a free cluster on MongoDB Atlas, create a database user, allow your IP, and copy the connection string.

### 2. Backend
```bash
cd server
cp .env.example .env      # then put your MONGO_URI and a long JWT_SECRET in .env
npm install
npm run dev               # API on http://localhost:5000
```
Check it: open http://localhost:5000/api/health

### 3. Frontend
```bash
cd client
npm install
npm run dev               # app on http://localhost:5173
```
Vite forwards every `/api` call to the backend, so no extra setup is needed during development.

## API

| Method | Route | Auth | What it does |
|---|---|---|---|
| GET | /api/health | – | Server check |
| GET | /api/auth/courses | – | List of courses |
| POST | /api/auth/register | – | `{ name, mobile, course, password }` → token + user |
| POST | /api/auth/login | – | `{ mobile, password }` → token + user |
| GET | /api/auth/me | Student | Current user |
| POST | /api/results | Student | Save a typing or quiz result |
| GET | /api/results/me | Student | Last 50 results |
| GET | /api/results/summary | Student | Tests, best WPM, average accuracy, quiz % |

## Folder structure
```
server/src
  config/db.js            MongoDB connection
  models/User.js          Student / teacher
  models/Result.js        Typing and quiz results
  middleware/auth.js      JWT protect + teacherOnly
  controllers/            Request logic
  routes/                 API routes
client/src
  context/AuthContext.jsx Login state
  components/             Layout, Keyboard, Logo, ProtectedRoute
  pages/                  Typing, Login, Register, Progress
  data/texts.js           Practice texts
```

## Roadmap
- [x] Week 1–2: MERN setup, real login, typing practice, results in MongoDB
- [ ] Week 2: Learn section (lessons)
- [ ] Week 3: Quiz with saved scores
- [ ] Week 4: Teacher dashboard (batch-wise results) + deploy (Vercel + Render)
- [ ] Week 5: AI tutor and AI quiz generator (API key kept on the server)
- [ ] Week 6: Hindi typing (Remington GAIL / Mangal, Kruti Dev), leaderboard
- [ ] Week 7: Tests, screenshots, demo video
- [ ] Week 8: Live use with a batch at ACME Computer Institute
