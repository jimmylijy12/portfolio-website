/** localStorage key for the visitor's best "break my name" score (0-100). */
export const BEST_SCORE_KEY = "jl:best-break-score";

/** Saves the score if it beats the stored best, and tells the page. */
export function recordScore(score: number) {
  try {
    const prev = Number(window.localStorage.getItem(BEST_SCORE_KEY)) || 0;
    if (score > prev) {
      window.localStorage.setItem(BEST_SCORE_KEY, String(score));
      window.dispatchEvent(new Event("best-score"));
    }
  } catch {
    // Storage can be unavailable (private mode); the score just isn't kept.
  }
}
