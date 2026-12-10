import { MAX_MISTAKES, rounds, type Round } from "@/content/game";

export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export type Puzzle = {
  round: number;
  title: string;
  prompt: string;
  answer: string;
  reason: string;
  alwaysLose?: boolean;
};

export type GuessOutcome = "ignore" | "hit" | "miss" | "win" | "loss";

export type GuessSnapshot = {
  guessed: ReadonlySet<string>;
  mistakes: number;
  settled: boolean;
  outcome: GuessOutcome;
  won: boolean;
};

export type PipKind = "win" | "lose" | "current" | "upcoming";

export type LetterState = "open" | "hit" | "miss";

export function puzzlesFromRounds(source: readonly Round[] = rounds): Puzzle[] {
  return source.flatMap((round, roundIndex) =>
    round.words.map((word) => ({
      round: roundIndex + 1,
      title: round.title,
      prompt: word.prompt,
      answer: word.answer,
      reason: word.reason,
      alwaysLose: word.alwaysLose,
    })),
  );
}

export function normalizeLetter(key: string): string | null {
  if (key.length !== 1 || !/^[a-zA-Z]$/.test(key)) return null;
  return key.toUpperCase();
}

export function isSolved(answer: string, guessed: ReadonlySet<string>): boolean {
  for (const char of answer) {
    if (char !== " " && !guessed.has(char)) return false;
  }
  return true;
}

export function livesRemaining(mistakes: number): number {
  return Math.max(0, MAX_MISTAKES - mistakes);
}

export function isHanged(mistakes: number): boolean {
  return mistakes >= MAX_MISTAKES;
}

export function applyGuess(input: {
  answer: string;
  guessed: ReadonlySet<string>;
  mistakes: number;
  settled: boolean;
  letter: string;
  alwaysLose?: boolean;
}): GuessSnapshot {
  if (input.settled) {
    return {
      guessed: input.guessed,
      mistakes: input.mistakes,
      settled: true,
      outcome: "ignore",
      won: false,
    };
  }

  const letter = normalizeLetter(input.letter);
  if (!letter || input.guessed.has(letter)) {
    return {
      guessed: input.guessed,
      mistakes: input.mistakes,
      settled: false,
      outcome: "ignore",
      won: false,
    };
  }

  const guessed = new Set(input.guessed);
  guessed.add(letter);
  const hit = input.answer.includes(letter);
  const mistakes = hit ? input.mistakes : input.mistakes + 1;

  if (isSolved(input.answer, guessed)) {
    if (input.alwaysLose) {
      return {
        guessed,
        mistakes: MAX_MISTAKES,
        settled: true,
        outcome: "loss",
        won: false,
      };
    }
    return { guessed, mistakes, settled: true, outcome: "win", won: true };
  }

  if (isHanged(mistakes)) {
    return { guessed, mistakes, settled: true, outcome: "loss", won: false };
  }

  return {
    guessed,
    mistakes,
    settled: false,
    outcome: hit ? "hit" : "miss",
    won: false,
  };
}

export function letterState(
  answer: string,
  guessed: ReadonlySet<string>,
  letter: string,
): LetterState {
  if (!guessed.has(letter)) return "open";
  return answer.includes(letter) ? "hit" : "miss";
}

export function pipKind(result: boolean | null, current: boolean): PipKind {
  if (result === true) return "win";
  if (result === false) return "lose";
  if (current) return "current";
  return "upcoming";
}

export function scoreCount(results: readonly (boolean | null)[]): number {
  return results.filter((result) => result === true).length;
}
