"use client";

import { useEffect, useReducer, useRef, type RefObject } from "react";
import { screens } from "@/content/game";
import {
  ALPHABET,
  applyGuess,
  isHanged,
  letterState,
  livesRemaining,
  pipKind,
  puzzlesFromRounds,
  scoreCount,
  type Puzzle,
} from "@/lib/game";

const puzzles = puzzlesFromRounds();

type Screen = "intro" | "game" | "end";

type GameState = {
  screen: Screen;
  index: number;
  guessed: ReadonlySet<string>;
  mistakes: number;
  settled: boolean;
  results: readonly (boolean | null)[];
};

type Action = { type: "start" } | { type: "guess"; letter: string } | { type: "advance" };

const btnClass =
  "rounded-[4px] border-0 bg-brand px-[26px] py-3 font-display text-[1.5rem] font-normal leading-none tracking-[0.06em] text-white transition-[background-color,transform] duration-150 hover:bg-brand-hot active:translate-y-px";

const cardClass =
  "w-full max-w-[1000px] rounded-[6px] border border-line bg-panel p-[clamp(16px,3.5vw,36px)] shadow-[0_20px_60px_rgba(0,0,0,0.5)] backdrop-blur-[6px]";

const eyebrowClass = "text-[0.8rem] font-semibold uppercase tracking-[0.18em] text-gold";

function blankResults(): Array<boolean | null> {
  return Array.from({ length: puzzles.length }, () => null);
}

function createState(): GameState {
  return {
    screen: "intro",
    index: 0,
    guessed: new Set(),
    mistakes: 0,
    settled: false,
    results: blankResults(),
  };
}

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "start":
      return {
        screen: "game",
        index: 0,
        guessed: new Set(),
        mistakes: 0,
        settled: false,
        results: blankResults(),
      };
    case "guess": {
      if (state.screen !== "game") return state;
      const puzzle = puzzles[state.index];
      const next = applyGuess({
        answer: puzzle.answer,
        guessed: state.guessed,
        mistakes: state.mistakes,
        settled: state.settled,
        letter: action.letter,
        alwaysWrong: puzzle.alwaysWrong,
      });
      if (next.outcome === "ignore") return state;
      const results = state.results.slice();
      if (next.settled) results[state.index] = next.won;
      return {
        ...state,
        guessed: next.guessed,
        mistakes: next.mistakes,
        settled: next.settled,
        results,
      };
    }
    case "advance": {
      if (state.screen !== "game" || !state.settled) return state;
      if (state.index >= puzzles.length - 1) return { ...state, screen: "end" };
      return {
        ...state,
        index: state.index + 1,
        guessed: new Set(),
        mistakes: 0,
        settled: false,
      };
    }
    default:
      return state;
  }
}

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

function spokenWord(answer: string, guessed: ReadonlySet<string>, reveal: boolean): string {
  return [...answer]
    .map((char) => {
      if (char === " ") return screens.play.space;
      if (reveal || guessed.has(char)) return char;
      return screens.play.blank;
    })
    .join(" ");
}

export function HangmanGame() {
  const [state, dispatch] = useReducer(reducer, undefined, createState);
  const advanceRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [state.screen]);

  useEffect(() => {
    if (state.screen === "game" && state.settled) {
      advanceRef.current?.focus({ preventScroll: true });
    }
  }, [state.screen, state.settled, state.index]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (!/^[a-zA-Z]$/.test(event.key)) return;
      dispatch({ type: "guess", letter: event.key });
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <div
        className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage:
            "linear-gradient(rgba(12,8,4,.35), rgba(12,8,4,.55)), url(/bg.jpg)",
        }}
        role="img"
        aria-label={screens.backgroundLabel}
      />
      <main className="flex min-h-screen items-center justify-center px-3 py-5">
        <div className={cardClass}>
          {state.screen === "intro" ? <Intro onStart={() => dispatch({ type: "start" })} /> : null}
          {state.screen === "game" ? (
            <Play
              puzzle={puzzles[state.index]}
              index={state.index}
              total={puzzles.length}
              guessed={state.guessed}
              mistakes={state.mistakes}
              settled={state.settled}
              won={state.results[state.index] === true}
              results={state.results}
              advanceRef={advanceRef}
              onGuess={(letter) => dispatch({ type: "guess", letter })}
              onAdvance={() => dispatch({ type: "advance" })}
            />
          ) : null}
          {state.screen === "end" ? (
            <Ending results={state.results} onAgain={() => dispatch({ type: "start" })} />
          ) : null}
        </div>
      </main>
    </>
  );
}

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <section>
      <div className={eyebrowClass}>{screens.intro.eyebrow}</div>
      <h1 className="mt-1.5 mb-1 font-display text-[clamp(3.2rem,10vw,6.4rem)] leading-none font-normal tracking-[0.04em] text-ink">
        {screens.intro.title} <span className="text-brand-light">{screens.intro.titleAccent}</span>
      </h1>
      <div className="mb-[18px] font-display text-[clamp(1.3rem,3.4vw,2rem)] leading-none font-normal tracking-[0.06em] text-gold">
        {screens.intro.subtitle}
      </div>
      <p className="mb-5 max-w-[60ch] border-l-4 border-brand py-1 pl-4 text-[1.08rem]">
        {screens.intro.idea}
      </p>
      <ul className="mb-6 max-w-[60ch] list-disc pl-5 text-mute">
        {screens.intro.rules.map((rule) => (
          <li key={rule.map((part) => part.text).join("")} className="my-1">
            {rule.map((part, index) =>
              part.strong ? <b key={index}>{part.text}</b> : part.text,
            )}
          </li>
        ))}
      </ul>
      <button type="button" className={btnClass} onClick={onStart}>
        {screens.intro.start}
      </button>
    </section>
  );
}

function Play({
  puzzle,
  index,
  total,
  guessed,
  mistakes,
  settled,
  won,
  results,
  advanceRef,
  onGuess,
  onAdvance,
}: {
  puzzle: Puzzle;
  index: number;
  total: number;
  guessed: ReadonlySet<string>;
  mistakes: number;
  settled: boolean;
  won: boolean;
  results: readonly (boolean | null)[];
  advanceRef: RefObject<HTMLButtonElement | null>;
  onGuess: (letter: string) => void;
  onAdvance: () => void;
}) {
  const dead = isHanged(mistakes);
  const groups = puzzle.answer.split(" ");

  return (
    <section>
      <div className="mb-1.5 flex flex-wrap items-end justify-between gap-3">
        <div className="font-display text-[clamp(1.5rem,4vw,2.2rem)] leading-[1.05] font-normal tracking-[0.05em]">
          <small className="mb-0.5 block font-body text-[0.78rem] font-semibold tracking-[0.18em] text-gold uppercase">
            {screens.play.roundLabel(puzzle.round, index + 1, total)}
          </small>
          {puzzle.title}
        </div>
        <div className="flex gap-1.5" aria-label={screens.play.progressLabel}>
          {results.map((result, pipIndex) => {
            const kind = pipKind(result, pipIndex === index);
            return (
              <div
                key={pipIndex}
                className={cx(
                  "h-2 w-[26px] rounded-[2px]",
                  kind === "win" && "bg-ok",
                  kind === "lose" && "bg-brand-light",
                  kind === "current" && "bg-ink",
                  kind === "upcoming" && "bg-[rgba(246,236,217,0.2)]",
                )}
              />
            );
          })}
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-[230px_1fr] items-start gap-[clamp(14px,3vw,34px)] max-[700px]:grid-cols-1">
        <figure
          className="m-0 text-center max-[700px]:grid max-[700px]:grid-cols-[150px_1fr] max-[700px]:items-center max-[700px]:gap-2.5 max-[700px]:text-left"
          aria-hidden="true"
        >
          <svg viewBox="0 0 220 250" className="mx-auto block h-auto w-full max-w-[230px] max-[700px]:max-w-[150px]">
            <path
              d="M20 238H150M50 238V22H140M50 62L90 22M140 22V58"
              className="fill-none stroke-mute [stroke-linecap:round] [stroke-width:5]"
            />
            <circle cx="140" cy="76" r="18" className={limbClass(mistakes > 0, dead, true)} />
            <path d="M140 94V158" className={limbClass(mistakes > 1, dead)} />
            <path d="M140 110L112 138" className={limbClass(mistakes > 2, dead)} />
            <path d="M140 110L168 138" className={limbClass(mistakes > 3, dead)} />
            <path d="M140 158L118 204" className={limbClass(mistakes > 4, dead)} />
            <path d="M140 158L162 204" className={limbClass(mistakes > 5, dead)} />
          </svg>
          <div>
            <figcaption className="mt-0.5 text-[0.75rem] tracking-[0.14em] text-mute uppercase max-[700px]:mt-0">
              {screens.play.figureCaption}
            </figcaption>
            <div className="mt-2 text-[0.9rem] text-mute max-[700px]:mt-0">
              {screens.play.livesLabel}{" "}
              <b className="text-[1.1rem] text-brand-light">{livesRemaining(mistakes)}</b>
            </div>
          </div>
        </figure>

        <div>
          <p className="mb-[18px] max-w-[52ch] text-[clamp(1.05rem,2.4vw,1.3rem)]">{puzzle.prompt}</p>
          <div
            className="mb-[22px] flex min-h-14 flex-wrap gap-x-[22px] gap-y-2"
            aria-live={screens.play.promptLive}
            aria-label={spokenWord(puzzle.answer, guessed, settled)}
          >
            {groups.map((part, groupIndex) => (
              <div key={`${part}-${groupIndex}`} className="flex flex-nowrap gap-[5px]">
                {[...part].map((letter, letterIndex) => {
                  const known = settled || guessed.has(letter);
                  const missed = settled && (puzzle.alwaysWrong || !guessed.has(letter));
                  return (
                    <div
                      key={`${letter}-${letterIndex}`}
                      className={cx(
                        "flex h-[clamp(36px,8.5vw,56px)] w-[clamp(23px,6.3vw,44px)] shrink-0 items-end justify-center border-b-4 pb-px font-display text-[clamp(1.7rem,5.6vw,3rem)] leading-[1.05] font-normal",
                        missed ? "border-brand-light text-brand-light" : "border-ink",
                      )}
                    >
                      {known ? letter : ""}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {settled ? null : (
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={screens.play.keysLabel}>
              {ALPHABET.map((letter) => {
                const status = letterState(puzzle.answer, guessed, letter, puzzle.alwaysWrong);
                return (
                  <button
                    key={letter}
                    type="button"
                    className={cx(
                      "h-[clamp(38px,9vw,48px)] w-[clamp(34px,8.6vw,46px)] rounded-[4px] border font-display text-[1.4rem] leading-none font-normal transition-colors duration-150",
                      status === "open" &&
                        "border-line bg-[rgba(246,236,217,0.1)] hover:bg-[rgba(246,236,217,0.22)]",
                      status === "hit" && "border-ok bg-ok text-hit-ink",
                      status === "miss" && "border-line bg-transparent text-mute line-through opacity-45",
                    )}
                    aria-label={screens.play.letterLabel(letter)}
                    disabled={status !== "open"}
                    onClick={() => onGuess(letter)}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>
          )}

          {settled ? (
            <div className="border-t border-line pt-4">
              <div
                className={cx(
                  "mb-1 font-display text-[2rem] leading-none font-normal tracking-[0.05em]",
                  won ? "text-ok" : "text-brand-light",
                )}
              >
                {won
                  ? screens.play.winVerdict
                  : index === total - 1
                    ? screens.play.finalLossVerdict
                    : screens.play.lossVerdict(puzzle.answer)}
              </div>
              <div className={`${eyebrowClass} mt-2.5 mb-1`}>{screens.play.reasonEyebrow}</div>
              <p className="mb-4 max-w-[58ch]">{puzzle.reason}</p>
              <button type="button" className={btnClass} ref={advanceRef} onClick={onAdvance}>
                {index === total - 1 ? screens.play.finish : screens.play.nextWord}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function limbClass(on: boolean, dead: boolean, head = false): string {
  return cx(
    "[stroke-linecap:round] [stroke-width:5] transition-opacity duration-300",
    on ? "opacity-100" : "opacity-0",
    dead ? "stroke-brand-light" : "stroke-ink",
    head
      ? dead
        ? "fill-[rgba(255,122,107,0.18)]"
        : "fill-[rgba(246,236,217,0.12)]"
      : "fill-none",
  );
}

function Ending({
  results,
  onAgain,
}: {
  results: readonly (boolean | null)[];
  onAgain: () => void;
}) {
  return (
    <section>
      <div className={eyebrowClass}>{screens.end.eyebrow}</div>
      <h2 className="mt-2 mb-3.5 font-display text-[clamp(2.8rem,9vw,5.6rem)] leading-[0.98] font-normal tracking-[0.04em]">
        {screens.end.title}
        <span className="block text-brand-light">{screens.end.titleAccent}</span>
      </h2>
      <p className="mb-[22px] max-w-[52ch] text-[1.1rem]">{screens.end.close}</p>
      <div className="mb-2 font-display text-[1.6rem] leading-none font-normal tracking-[0.05em] text-gold">
        {screens.end.scoreLine(scoreCount(results), puzzles.length)}
      </div>
      <ul className="mb-6 flex list-none flex-wrap gap-2 p-0">
        {puzzles.map((puzzle, index) => {
          const won = results[index] === true;
          return (
            <li
              key={`${puzzle.answer}-${index}`}
              className={cx(
                "rounded-[4px] border px-3 py-[5px] text-[0.95rem]",
                won ? "border-ok text-ok" : "border-brand-light text-brand-light",
              )}
            >
              {won ? screens.end.wonMark : screens.end.lostMark}
              {puzzle.answer}
            </li>
          );
        })}
      </ul>
      <button type="button" className={btnClass} onClick={onAgain}>
        {screens.end.again}
      </button>
    </section>
  );
}
