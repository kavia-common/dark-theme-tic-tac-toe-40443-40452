import React, { useEffect, useMemo, useRef, useState } from 'react';
import './App.css';

/**
 * Ocean Professional theme adapted for dark mode:
 * Primary: #2563EB (blue), Secondary/Accent: #F59E0B (amber), Error: #EF4444 (red)
 * We keep dark surfaces and subtle shadows, rounded corners, and smooth transitions.
 */

// Helpers
const WIN_LINES = [
  [0, 1, 2], // rows
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6], // cols
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8], // diagonals
  [2, 4, 6],
];

// PUBLIC_INTERFACE
export default function App() {
  /** Theme handling (default to dark to satisfy requirement) */
  const [theme, setTheme] = useState('dark');
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  /** Game state */
  const [board, setBoard] = useState(Array(9).fill(null)); // 0..8 cells
  const [xIsNext, setXIsNext] = useState(true);
  const [winner, winningLine] = useMemo(() => calculateWinner(board), [board]);
  const isDraw = !winner && board.every((c) => c !== null);

  /** Keyboard navigation state */
  const [activeIndex, setActiveIndex] = useState(0);
  const cellRefs = useRef(Array.from({ length: 9 }, () => React.createRef()));

  /** Derived status text */
  const statusText = winner
    ? `Winner: ${winner}`
    : isDraw
    ? 'Draw!'
    : `Next Player: ${xIsNext ? 'X' : 'O'}`;

  // PUBLIC_INTERFACE
  const toggleTheme = () => {
    setTheme((t) => (t === 'light' ? 'dark' : 'light'));
  };

  // PUBLIC_INTERFACE
  const handleCellClick = (index) => {
    // Prevent playing on finished game or occupied cell
    if (winner || board[index]) return;
    const next = board.slice();
    next[index] = xIsNext ? 'X' : 'O';
    setBoard(next);
    setXIsNext((prev) => !prev);
    setActiveIndex(index);
  };

  // PUBLIC_INTERFACE
  const handleKeyDown = (e) => {
    const key = e.key;
    let nextIndex = activeIndex;

    // Arrow key navigation across 3x3 grid
    if (key === 'ArrowRight') nextIndex = (activeIndex + 1) % 9;
    else if (key === 'ArrowLeft') nextIndex = (activeIndex + 8) % 9;
    else if (key === 'ArrowDown') nextIndex = (activeIndex + 3) % 9;
    else if (key === 'ArrowUp') nextIndex = (activeIndex + 6) % 9;
    else if (key === 'Enter' || key === ' ') {
      e.preventDefault();
      handleCellClick(activeIndex);
      return;
    } else {
      return;
    }

    setActiveIndex(nextIndex);
    cellRefs.current[nextIndex]?.current?.focus();
  };

  // PUBLIC_INTERFACE
  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setXIsNext(true);
    setActiveIndex(0);
    // focus top-left for accessibility reset
    setTimeout(() => cellRefs.current[0]?.current?.focus(), 0);
  };

  // Compute aria-live politeness: announce only when game state changes
  const statusRole = 'status';

  return (
    <div className="App">
      <main className="t3-container" onKeyDown={handleKeyDown}>
        <header className="t3-header">
          <h1 className="t3-title">Tic Tac Toe</h1>
          <div className="t3-actions">
            <button
              className="t3-btn t3-btn-secondary"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
            </button>
            <button className="t3-btn t3-btn-primary" onClick={resetGame} aria-label="Start a new game">
              ⟳ New Game
            </button>
          </div>
        </header>

        <section
          className="t3-statusbar"
          role={statusRole}
          aria-live="polite"
          aria-atomic="true"
        >
          <span className={`t3-status ${winner ? 't3-status-win' : isDraw ? 't3-status-draw' : ''}`}>
            {statusText}
          </span>
        </section>

        <section
          className="t3-board"
          role="grid"
          aria-label="Tic Tac Toe board"
          aria-activedescendant={`cell-${activeIndex}`}
          tabIndex={0}
        >
          {board.map((value, idx) => {
            const isWinning = winningLine?.includes(idx);
            const isActive = activeIndex === idx;

            return (
              <div
                key={idx}
                id={`cell-${idx}`}
                role="gridcell"
                aria-selected={isActive}
                aria-label={`Cell ${idx + 1}, ${value ? value : 'empty'}`}
                tabIndex={isActive ? 0 : -1}
                ref={cellRefs.current[idx]}
                className={`t3-cell ${isWinning ? 't3-cell-win' : ''} ${value ? 't3-cell-filled' : ''}`}
                onClick={() => handleCellClick(idx)}
                onFocus={() => setActiveIndex(idx)}
              >
                <span className={`t3-mark ${value === 'X' ? 't3-mark-x' : value === 'O' ? 't3-mark-o' : ''}`}>
                  {value}
                </span>
              </div>
            );
          })}
        </section>

        <footer className="t3-footer">
          <button className="t3-btn t3-btn-outline" onClick={resetGame} aria-label="Reset the board">
            Reset
          </button>
        </footer>
      </main>
    </div>
  );
}

/**
 * PUBLIC_INTERFACE
 * calculateWinner
 * Determine if there is a winning line in the given 3x3 board.
 * @param {Array<string|null>} squares - Array of 9 cells containing 'X', 'O', or null.
 * @returns {[('X'|'O'|null), number[]|null]} - The winner symbol and the winning line indices if any.
 */
function calculateWinner(squares) {
  for (let i = 0; i < WIN_LINES.length; i++) {
    const [a, b, c] = WIN_LINES[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return [squares[a], [a, b, c]];
    }
  }
  return [null, null];
}
