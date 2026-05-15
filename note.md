# Word Guess — Word Guessing Game with BFS

A word guessing game built with React. Players read a clue then guess the word. The **BFS (Breadth-First Search)** algorithm calculates the distance between the guess and the answer in a word transformation graph (one letter changes per step).

---

## How to Run Locally

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### 3. Build for Production

```bash
npm run build
```

Output is in the `dist/` folder.

### 4. Preview Build

```bash
npm run preview
```

---

## Deploy to Vercel

1. Push the project to GitHub / GitLab
2. Go to [vercel.com](https://vercel.com), import the repository
3. Vercel will auto-detect Vite + React
4. Click **Deploy**

Or deploy directly from CLI:

```bash
npx vercel
```

> **Note:** Make sure your git `user.email` matches your GitHub account, otherwise Vercel will block the deployment.

---

## Project Structure

```
word-guess/
├── index.html              # HTML entry point
├── package.json            # Dependencies & scripts
├── vite.config.js          # Vite config (port 3000)
├── vercel.json             # Vercel deploy config (SPA rewrite)
├── prompt-agentic-ai.md    # AI agent prompt
├── note.md                 # This documentation
├── src/
│   ├── main.jsx            # React entry point
│   ├── App.jsx             # App shell (landing + game)
│   ├── App.css             # Styling (Poppins font, Gartic-inspired)
│   ├── data/
│   │   └── words.js        # Word dataset + clues (99 words)
│   ├── utils/
│   │   └── bfs.js          # BFS: buildGraph, bfsDistance, bfsPath
│   └── components/
│       └── Game.jsx         # Game logic + UI
```

---

## How BFS Works in This Game

1. **Word graph** is built from all words in the dataset. Two words are connected if they differ by exactly 1 character (same length).
2. When the player **guesses**, BFS finds the shortest path from the guess to the answer in the graph.
3. **Feedback** is given based on BFS distance + character-position closeness percentage:
   - **0 steps** → correct guess (100%)
   - **1 step** → "Almost correct, change 1 letter!"
   - **2+ steps** → "Distance of N BFS steps"
   - **Not connected** → plus info "X letters match position (Y% close)"
4. **Closeness percentage** is calculated from the number of position-matched letters divided by the answer length.
   - Example: answer "gembira" (7 letters), guess "gembala" → 4 matching letters → 57% close

---

## Features

- **10 questions**, randomized from a total of **99 words**
- Each session has different questions (random shuffle)
- 99 English words with clues (4-8 letters)
- BFS calculates transformation distance from guess → answer
- **Closeness badge** in header: red (0-33%), yellow (34-66%), green (67-99%), and "100%" when correct
- **Guess history** per question (auto-resets when changing questions), displays closeness percentage
- Score, skip, & reveal answer
- **BFS info popup** — click the `!` icon to open an explanation modal with an X close button
- Popup available on both landing page and game page
- Gartic.io-inspired design: Poppins font, coral buttons with borders & shadows, centered card
- Responsive (mobile & desktop)
- Ready for Vercel deployment (`vercel.json` included)
