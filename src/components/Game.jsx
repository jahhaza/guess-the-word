/**
 * Core game component. Manages all game state:
 * - Selects 10 random questions from 99 words
 * - Handles guess input and validation
 * - Computes BFS distance between guess and answer
 * - Feedback, score, history, skip, reveal
 * - Game over screen
 *
 * GAME FLOW:
 * 1. On mount → shuffle 99 words → take first 10 → start
 * 2. Display clue + letter count
 * 3. User types a guess → BFS computes distance
 * 4. Show feedback (correct / wrong + BFS info)
 * 5. After 10 questions → game over → can restart
 */

import { useState, useMemo, useCallback } from 'react';
import words from '../data/words';
import { buildGraph, bfsDistance } from '../utils/bfs';

// Constant: number of questions per game session
const MAX_QUESTIONS = 10;

/**
 * Precompute BFS graphs — grouped by word length.
 *
 * Why split by length? Because the BFS transformation rule
 * requires both words to have the SAME length (differ by 1 char).
 * A 4-letter word cannot connect to a 5-letter word in the graph.
 *
 * @returns {Object} Example: { 4: {...}, 5: {...}, 6: {...}, ... }
 */
function useWordGraphs() {
  return useMemo(() => {
    // Group words by length
    const groups = {};
    words.forEach(({ word }) => {
      const len = word.length;
      if (!groups[len]) groups[len] = [];
      groups[len].push(word);
    });
    // Build BFS graph for each length group
    const graphs = {};
    for (const [len, wordList] of Object.entries(groups)) {
      graphs[Number(len)] = buildGraph(wordList);
    }
    return graphs;
  }, []);
}

/**
 * Counts how many characters match at the same position.
 * Used as fallback when BFS finds no path.
 *
 * Example: countMatchingChars("buku", "buka") → 3 (b, u, k match)
 *
 * @param {string} a - User's guess
 * @param {string} b - Answer
 * @returns {number} Number of position-matched characters
 */
function countMatchingChars(a, b) {
  const len = Math.min(a.length, b.length);
  let count = 0;
  for (let i = 0; i < len; i++) {
    if (a[i] === b[i]) count++;
  }
  return count;
}

/**
 * Fisher-Yates shuffle algorithm for uniform random permutation.
 *
 * @param {Array} arr - Array to shuffle
 * @returns {Array} New shuffled array
 */
function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Game() {
  // Precompute BFS graphs (once on mount)
  const graphs = useWordGraphs();

  // GAME STATE
  // Queue: 10 shuffled questions from 99 words
  const [queue, setQueue] = useState(() =>
    shuffleArray([...words]).slice(0, MAX_QUESTIONS),
  );
  const [idx, setIdx] = useState(0); // Current question index (0-9)
  const [guess, setGuess] = useState(''); // User's guess input
  const [feedback, setFeedback] = useState(null); // Last feedback { type, text }
  const [score, setScore] = useState(0); // Number of correct answers
  const [attempts, setAttempts] = useState(0); // Total guesses (correct + wrong)
  const [history, setHistory] = useState([]); // Guess history
  const [revealed, setRevealed] = useState(false); // Has answer been revealed?

  // Closeness of last guess: percentage of position-matched letters
  // null = no guess yet / question changed
  const [closeness, setCloseness] = useState(null);

  // Counter for feedback animation key (forces re-mount on each change)
  const [feedbackKey, setFeedbackKey] = useState(0);

  // Currently active question
  const current = queue[idx];
  // Game over when idx reaches queue length (10)
  const isFinished = idx >= queue.length;

  // Closeness badge color: red (0-33%), yellow (34-66%), green (67-100%)
  const closenessPct = closeness ? closeness.pct : null;
  const accClass = closenessPct === null
    ? ''
    : closenessPct >= 67
      ? 'acc-green'
      : closenessPct >= 34
        ? 'acc-yellow'
        : 'acc-red';

  /**
   * Handler when user presses Enter or clicks the "Tebak" button.
   * Runs BFS to compute the distance from the guess to the answer.
   */
  const handleGuess = useCallback(
    (e) => {
      e.preventDefault();
      if (!current || !guess.trim()) return;

      const answer = current.word.toLowerCase(); // Answer (lowercase)
      const input = guess.trim().toLowerCase(); // Guess (lowercase, trimmed)
      const isCorrect = input === answer;

      setAttempts((a) => a + 1); // Increment guess counter

      if (isCorrect) {
        // CORRECT ANSWER
        setScore((s) => s + 1);
        setFeedback({ type: 'correct', text: 'Correct!' });
        setFeedbackKey((k) => k + 1); // Re-trigger animation
        setHistory((h) => [
          ...h,
          { word: answer, guess: input, correct: true, matchPct: 100 },
        ]);
        // 100% closeness — all letters match
        setCloseness({ pct: 100 });
      } else {
        // WRONG ANSWER — Run BFS
        // Only run BFS if guess length == answer length
        const sameLen = answer.length === input.length;
        const graph = sameLen ? graphs[answer.length] : null;
        const dist = graph ? bfsDistance(graph, input, answer) : -1;

        // Count matching characters as extra info
        const charMatch = countMatchingChars(input, answer);
        // Closeness percentage: what % of letters are in the right position
        const matchPct = Math.round((charMatch / answer.length) * 100);
        setCloseness({ pct: matchPct });

        // Build feedback message based on BFS result
        let hintMsg = '';
        if (dist === 1) {
          // BFS found distance 1 — very close!
          hintMsg = `Almost there! "${input}" is only 1 BFS step from the answer. Try changing 1 letter!`;
        } else if (dist > 1) {
          // BFS found distance > 1
          hintMsg = `Wrong. "${input}" is ${dist} BFS steps from the answer.`;
        } else if (sameLen) {
          // Same length but not connected in the graph
          hintMsg = `Wrong. BFS graph not connected. But ${charMatch} letters match position (${matchPct}% close).`;
        } else {
          // Different lengths — BFS cannot be computed
          hintMsg = `Wrong. Different word lengths (guess: ${input.length} letters, answer: ${answer.length} letters). ${charMatch} letters match position (${matchPct}% close).`;
        }

        setFeedback({ type: 'wrong', text: hintMsg });
        setFeedbackKey((k) => k + 1); // Re-trigger animation
        setHistory((h) => [
          ...h,
          { word: answer, guess: input, correct: false, matchPct },
        ]);
      }

      setGuess(''); // Reset input after guess
    },
    [current, guess, graphs],
  );

  // Handle "Skip" button — skip to next question
  const handleSkip = useCallback(() => {
    if (!current) return;
    setFeedback(null);
    setGuess('');
    setRevealed(false);
    setCloseness(null); // Reset closeness
    setHistory([]); // Reset history for new question
    setIdx((i) => i + 1);
  }, [current]);

  // Handle "Next Question" button after correct answer or reveal
  const handleNext = useCallback(() => {
    setFeedback(null);
    setGuess('');
    setRevealed(false);
    setCloseness(null); // Reset closeness
    setHistory([]); // Reset history for new question
    setIdx((i) => i + 1);
  }, []);

  // Handle "Reveal Answer" button
  const handleReveal = useCallback(() => {
    setRevealed(true);
  }, []);

  // Handle "Play Again" button on game over screen
  const handleRestart = useCallback(() => {
    // Shuffle all 99 words, take 10 for a new session
    setQueue(shuffleArray([...words]).slice(0, MAX_QUESTIONS));
    setIdx(0);
    setGuess('');
    setFeedback(null);
    setScore(0);
    setAttempts(0);
    setHistory([]);
    setRevealed(false);
    setCloseness(null); // Reset closeness
  }, []);

  // GAME OVER SCREEN
  if (isFinished) {
    return (
      <div className="game-over">
        <p className="finish-text">Game Over!</p>
        <p className="score-summary">
          Score: {score} / {queue.length} correct
        </p>
        <p className="attempt-summary">
          Total guesses: {attempts}
        </p>
        <p className="attempt-summary">
          Accuracy:{' '}
          {attempts > 0
            ? Math.round((score / attempts) * 100)
            : 0}
          %
        </p>
        <button className="btn btn-primary" onClick={handleRestart}>
          Play Again
        </button>
      </div>
    );
  }

  // GAME SCREEN
  return (
    <div className="game">
      {/* Header: question counter + score + closeness badge */}
      <div className="game-header">
        <span className="counter">
          Question {idx + 1} of {queue.length}
        </span>
        <span className="score-display">Score: {score}</span>

        {/* Closeness badge — red / yellow / green; 100% without "close" */}
        {closenessPct !== null && (
          <span className={`accuracy-badge ${accClass}`}>
            {closenessPct === 100 ? '100%' : `${closenessPct}% close`}
          </span>
        )}
      </div>

      {/* Clue box */}
      <div className="clue-box">
        <p className="clue-label">Clue</p>
        <p className="clue-text">{current.clue}</p>
        <p className="clue-meta">
          {current.word.length} letters
        </p>
      </div>

      {/* Guess input form */}
      <form className="guess-form" onSubmit={handleGuess}>
        <input
          className="guess-input"
          type="text"
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
          placeholder="Type your guess..."
          autoFocus
          disabled={revealed}
        />
        <div className="btn-row">
          <button
            className="btn btn-primary"
            type="submit"
            disabled={revealed}
          >
            Guess
          </button>
          {!revealed && (
            <button
              className="btn btn-ghost"
              type="button"
              onClick={handleReveal}
            >
              Reveal Answer
            </button>
          )}
          <button
            className="btn btn-ghost"
            type="button"
            onClick={handleSkip}
          >
            Skip
          </button>
        </div>
      </form>

      {/* Reveal box: appears after clicking "Reveal Answer" */}
      {revealed && (
        <div className="reveal-box">
          <p>
            Answer:{' '}
            <strong>{current.word.toUpperCase()}</strong>
          </p>
          <button className="btn btn-primary" onClick={handleNext}>
            Next Question
          </button>
        </div>
      )}

      {/* Feedback box: appears after user guesses */}
      {feedback && (
        <div key={feedbackKey} className={`feedback ${feedback.type}`}>
          <p>{feedback.text}</p>
          {feedback.type === 'correct' && !revealed && (
            <button className="btn btn-primary" onClick={handleNext}>
              Next Question
            </button>
          )}
        </div>
      )}

      {/* Guess history: shows guesses for the current question only */}
      {history.length > 0 && (
        <div className="history-box">
          <p className="history-label">Guess History</p>
          <ul className="history-list">
            {history
              .slice(-8) // Take last 8
              .reverse() // Show newest first
              .map((h, i) => (
                <li
                  key={i}
                  className={h.correct ? 'h-correct' : 'h-wrong'}
                >
                  {h.correct
                    ? `${h.guess} — Correct`
                    : `${h.guess} — ${h.matchPct != null ? h.matchPct + '% close' : 'Wrong'}`}
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}
