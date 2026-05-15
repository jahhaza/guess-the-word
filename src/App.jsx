/**
 * Root component — controls two views:
 * 1. Landing page — shown before the user starts the game
 * 2. Game page — shown after the user clicks "Start Game"
 *
 * State 'started' determines which view is active.
 * No routing, just simple conditional rendering.
 */

import { useState } from 'react';
import Game from './components/Game';
import './App.css';

export default function App() {
  // State: has the user started the game?
  const [started, setStarted] = useState(false);
  // State: BFS info popup
  const [showPopup, setShowPopup] = useState(false);

  return (
    <>
      {/* LANDING PAGE */}
      {!started ? (
        <div className="app-wrapper">
          <div className="app">
            <div className="landing">
              <h1 className="title">Word Guess</h1>
              <p className="subtitle">
                Word guessing game powered by the BFS algorithm
              </p>
              <p className="desc">
                Each session has <strong>10 questions</strong> randomly
                drawn from <strong>99 words</strong>. Read the clue,
                type your guess. The BFS algorithm calculates how close
                your guess is to the answer using a word transformation graph.
              </p>

              {/* Info icon + Start button — flex row */}
              <div className="bfs-info-landing">
                <span
                  className="bfs-icon"
                  aria-label="BFS Info"
                  onClick={() => setShowPopup(true)}
                >
                  !
                </span>
                <button className="btn btn-primary btn-start" onClick={() => setStarted(true)}>
                  Start Game
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* GAME PAGE */
        <div className="app-wrapper">
          <div className="app">
            <h1 className="title-small">Word Guess</h1>
            <Game />
          </div>

          {/* BFS info icon OUTSIDE the card — top-right corner, click = popup */}
          <div className="bfs-info bfs-info-outer">
            <span
              className="bfs-icon"
              aria-label="BFS Info"
              onClick={() => setShowPopup(true)}
            >
              !
            </span>
          </div>
        </div>
      )}

      {/* BFS Popup Modal — always rendered on both pages */}
      {showPopup && (
        <div
          className="bfs-popup-overlay"
          onClick={(e) => { if (e.target === e.currentTarget) setShowPopup(false); }}
        >
          <div className="bfs-popup">
            <button
              className="bfs-popup-close"
              onClick={() => setShowPopup(false)}
              aria-label="Close"
            >
              ✕
            </button>
            <h3>How BFS Works</h3>
            <p>
              <strong>1. Word Graph</strong> — Each word is a node.
              Two words are connected (edge) if they differ by exactly
              1 letter with the same length.
            </p>
            <br />
            <p>
              <strong>2. BFS Search</strong> — When you guess,
              BFS finds the shortest path from your guess to the answer
              using a queue (FIFO) and a visited set.
            </p>
            <br />
            <p>
              <strong>3. Feedback</strong> — BFS distance shows
              how close your guess is: 1 step = almost there,
              2+ steps = still far, not connected = try another word.
            </p>
            <br />
            <p>
              <strong>4. Guarantee</strong> — BFS always finds
              the SHORTEST path because it explores level by level.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
