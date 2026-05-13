import {
  AlertCircle,
  Copy,
  FileText,
  Minus,
  PlayCircle,
  Plus,
  RotateCcw,
  Square,
  Trash2,
  Trophy,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  drawOnce,
  formatRaffleResult,
  parseParticipants,
  type RaffleResult,
  type RaffleRound,
  type RaffleRoundResult,
} from "./raffleUtils";

type RaffleMode = "once" | "rounds";

const defaultRounds: RaffleRound[] = [
  { id: crypto.randomUUID(), name: "三等奖", count: 1 },
  { id: crypto.randomUUID(), name: "二等奖", count: 1 },
  { id: crypto.randomUUID(), name: "一等奖", count: 1 },
];

export function RaffleTool() {
  const [participantInput, setParticipantInput] = useState("");
  const [winnerCount, setWinnerCount] = useState(1);
  const [mode, setMode] = useState<RaffleMode>("once");
  const [replacement, setReplacement] = useState(false);
  const [rounds, setRounds] = useState<RaffleRound[]>(defaultRounds);
  const [result, setResult] = useState<RaffleResult | null>(null);
  const [error, setError] = useState("");
  const [copyText, setCopyText] = useState("复制结果");
  const [isRolling, setIsRolling] = useState(false);
  const [rollingWinners, setRollingWinners] = useState<string[]>([]);
  const csvInputRef = useRef<HTMLInputElement>(null);
  const txtInputRef = useRef<HTMLInputElement>(null);
  const rollingTimerRef = useRef<number | null>(null);

  const participants = useMemo(() => parseParticipants(participantInput), [participantInput]);
  const participantCount = participants.length;
  const maxSingleCount = Math.max(1, participantCount);
  const totalRoundCount = rounds.reduce((sum, round) => sum + round.count, 0);
  const completedRoundResults = result?.mode === "rounds" ? result.rounds : [];
  const activeRound = mode === "rounds" ? rounds[completedRoundResults.length] : undefined;
  const allRoundsComplete =
    mode === "rounds" && rounds.length > 0 && completedRoundResults.length >= rounds.length;
  const configError = getConfigError({
    participantCount,
    mode,
    winnerCount,
    rounds,
    replacement,
  });

  useEffect(() => {
    return () => stopRollingTimer();
  }, []);

  function stopRollingTimer() {
    if (rollingTimerRef.current) {
      window.clearInterval(rollingTimerRef.current);
      rollingTimerRef.current = null;
    }
  }

  function updateWinnerCount(nextCount: number) {
    setWinnerCount(clampInteger(nextCount, 1, maxSingleCount));
  }

  function updateRound(roundId: string, patch: Partial<RaffleRound>) {
    setRounds((currentRounds) =>
      currentRounds.map((round) => (round.id === roundId ? { ...round, ...patch } : round)),
    );
    resetRaffle();
  }

  function addRound() {
    setRounds((currentRounds) => [
      ...currentRounds,
      {
        id: crypto.randomUUID(),
        name: `第 ${currentRounds.length + 1} 轮`,
        count: 1,
      },
    ]);
    resetRaffle();
  }

  function removeRound(roundId: string) {
    setRounds((currentRounds) => currentRounds.filter((round) => round.id !== roundId));
    resetRaffle();
  }

  function handlePrimaryAction() {
    if (mode === "once") {
      if (isRolling) {
        stopRolling();
      } else {
        startRolling();
      }
      return;
    }

    if (isRolling) {
      stopRoundRolling();
    } else {
      startRoundRolling();
    }
  }

  function startRolling() {
    const nextError = getConfigError({
      participantCount,
      mode,
      winnerCount,
      rounds,
      replacement,
    });

    if (nextError) {
      setError(nextError);
      setResult(null);
      return;
    }

    try {
      setError("");
      setResult(null);
      setRollingWinners(drawOnce(participants, winnerCount));
      stopRollingTimer();
      rollingTimerRef.current = window.setInterval(() => {
        setRollingWinners(drawOnce(participants, winnerCount));
      }, 80);
      setIsRolling(true);
    } catch (unknownError) {
      setResult(null);
      setError(unknownError instanceof Error ? unknownError.message : "抽奖失败。");
    }
  }

  function stopRolling() {
    stopRollingTimer();
    setIsRolling(false);
    setResult({
      mode: "once",
      winners: rollingWinners.length > 0 ? rollingWinners : drawOnce(participants, winnerCount),
    });
  }

  function startRoundRolling() {
    const nextError = getConfigError({
      participantCount,
      mode,
      winnerCount,
      rounds,
      replacement,
    });

    if (nextError) {
      setError(nextError);
      setResult(null);
      return;
    }

    const nextRound = rounds[completedRoundResults.length];
    if (!nextRound) {
      setError("所有轮次已完成，请重置后重新抽奖。");
      return;
    }

    const roundParticipants = getRoundParticipants(participants, completedRoundResults, replacement);
    if (nextRound.count > roundParticipants.length) {
      setError(`${nextRound.name} 的中奖人数不能超过当前可抽取人数。`);
      return;
    }

    try {
      setError("");
      setRollingWinners(drawOnce(roundParticipants, nextRound.count));
      stopRollingTimer();
      rollingTimerRef.current = window.setInterval(() => {
        setRollingWinners(drawOnce(roundParticipants, nextRound.count));
      }, 80);
      setIsRolling(true);
    } catch (unknownError) {
      setError(unknownError instanceof Error ? unknownError.message : "抽奖失败。");
    }
  }

  function stopRoundRolling() {
    const nextRound = rounds[completedRoundResults.length];
    if (!nextRound) {
      stopRollingTimer();
      setIsRolling(false);
      return;
    }

    const roundParticipants = getRoundParticipants(participants, completedRoundResults, replacement);
    const winners = rollingWinners.length > 0 ? rollingWinners : drawOnce(roundParticipants, nextRound.count);

    stopRollingTimer();
    setIsRolling(false);
    setResult({
      mode: "rounds",
      rounds: [
        ...completedRoundResults,
        {
          id: nextRound.id,
          name: nextRound.name.trim() || "未命名轮次",
          winners,
        },
      ],
    });
    setRollingWinners([]);
  }

  function resetRaffle() {
    stopRollingTimer();
    setIsRolling(false);
    setRollingWinners([]);
    setResult(null);
    setError("");
  }

  function resetCurrentRound() {
    stopRollingTimer();
    setIsRolling(false);
    setRollingWinners([]);
    setError("");

    if (result?.mode !== "rounds" || result.rounds.length === 0) return;

    const remainingRounds = result.rounds.slice(0, -1);
    setResult(remainingRounds.length > 0 ? { mode: "rounds", rounds: remainingRounds } : null);
  }

  async function copyResult() {
    if (!result) return;
    const resultText = formatRaffleResult(result);

    try {
      await copyTextToClipboard(resultText);
      setCopyText("已复制");
    } catch {
      setCopyText("复制失败");
    }

    window.setTimeout(() => setCopyText("复制结果"), 1200);
  }

  async function handleFileUpload(file: File | undefined) {
    if (!file) return;
    const content = await file.text();
    setParticipantInput(content);
    resetRaffle();
  }

  return (
    <section className="raffle-page">
      <header className="raffle-hero">
        <h1>🎉 幸运抽奖 🎉</h1>
        <p>从参与者名单中随机抽取中奖者。支持剪贴板粘贴、CSV/TXT 文件上传。</p>
      </header>

      <div className="raffle-config-grid">
        <section className="raffle-card">
          <h2>参与者输入</h2>
          <label className="raffle-label" htmlFor="raffle-participants">
            粘贴参与者名单
          </label>
          <textarea
            id="raffle-participants"
            className="raffle-textarea"
            value={participantInput}
            onChange={(event) => {
              setParticipantInput(event.target.value);
              resetRaffle();
            }}
            placeholder="输入参与者姓名，每行一个或用逗号分隔（CSV 格式）"
          />
          <p className="raffle-helper">手动输入姓名或从剪贴板粘贴（每行一个或 CSV 格式）</p>

          <div className="raffle-upload-grid">
            <button
              type="button"
              className="raffle-upload-card"
              onClick={() => csvInputRef.current?.click()}
            >
              <FileText size={30} />
              <strong>上传 CSV 文件</strong>
              <span>第一列将用作参与者姓名</span>
            </button>
            <button
              type="button"
              className="raffle-upload-card"
              onClick={() => txtInputRef.current?.click()}
            >
              <FileText size={30} />
              <strong>上传 TXT 文件</strong>
              <span>每行一个参与者姓名</span>
            </button>
          </div>
          <input
            ref={csvInputRef}
            className="raffle-file-input"
            type="file"
            accept=".csv,text/csv"
            onChange={(event) => void handleFileUpload(event.target.files?.[0])}
          />
          <input
            ref={txtInputRef}
            className="raffle-file-input"
            type="file"
            accept=".txt,text/plain"
            onChange={(event) => void handleFileUpload(event.target.files?.[0])}
          />

          <div className={participantCount > 0 ? "raffle-alert success" : "raffle-alert warning"}>
            <AlertCircle size={18} />
            <strong>
              {participantCount > 0 ? `已加载 ${participantCount} 名参与者` : "尚未加载参与者"}
            </strong>
          </div>
        </section>

        <section className="raffle-card">
          <h2>中奖者配置</h2>

          <div className="raffle-mode-tabs" aria-label="抽奖模式">
            <button
              type="button"
              className={mode === "once" ? "active" : undefined}
              onClick={() => {
                setMode("once");
                resetRaffle();
              }}
            >
              一次性抽奖
            </button>
            <button
              type="button"
              className={mode === "rounds" ? "active" : undefined}
              onClick={() => {
                setMode("rounds");
                resetRaffle();
              }}
            >
              多轮抽奖
            </button>
          </div>

          {mode === "once" ? (
            <div className="raffle-field-group">
              <label className="raffle-label" htmlFor="winner-count">
                中奖人数
              </label>
              <div className="raffle-stepper">
                <input
                  id="winner-count"
                  type="number"
                  min={1}
                  max={maxSingleCount}
                  value={winnerCount}
                  onChange={(event) => updateWinnerCount(Number(event.target.value))}
                />
                <button type="button" onClick={() => updateWinnerCount(winnerCount - 1)}>
                  <Minus size={18} />
                </button>
                <button type="button" onClick={() => updateWinnerCount(winnerCount + 1)}>
                  <Plus size={18} />
                </button>
              </div>
              <p className="raffle-helper">最大值：{participantCount}（必须小于等于参与者人数）</p>
            </div>
          ) : (
            <div className="raffle-rounds">
              <div className="raffle-switch-row">
                <span>
                  <strong>抽取规则</strong>
                  <small>{replacement ? "每轮从完整名单中抽取" : "中奖者不会进入后续轮次"}</small>
                </span>
                <div className="raffle-replacement-options" aria-label="抽取规则">
                  <button
                    type="button"
                    className={!replacement ? "raffle-switch no-replacement active" : "raffle-switch no-replacement"}
                    onClick={() => {
                      setReplacement(false);
                      resetRaffle();
                    }}
                    aria-pressed={!replacement}
                  >
                    不放回
                  </button>
                  <button
                    type="button"
                    className={replacement ? "raffle-switch replacement active" : "raffle-switch replacement"}
                    onClick={() => {
                      setReplacement(true);
                      resetRaffle();
                    }}
                    aria-pressed={replacement}
                  >
                    放回
                  </button>
                </div>
              </div>

              <div className="raffle-round-list">
                {rounds.map((round) => (
                  <div className="raffle-round-row" key={round.id}>
                    <input
                      aria-label="轮次名称"
                      value={round.name}
                      onChange={(event) => updateRound(round.id, { name: event.target.value })}
                    />
                    <input
                      aria-label="轮次中奖人数"
                      type="number"
                      min={1}
                      max={maxSingleCount}
                      value={round.count}
                      onChange={(event) =>
                        updateRound(round.id, {
                          count: clampInteger(Number(event.target.value), 1, maxSingleCount),
                        })
                      }
                    />
                    <button type="button" aria-label="删除轮次" onClick={() => removeRound(round.id)}>
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
              </div>

              <button type="button" className="raffle-secondary-button" onClick={addRound}>
                <Plus size={16} />
                添加轮次
              </button>
              <p className="raffle-helper">
                当前共 {rounds.length} 轮，计划抽取 {totalRoundCount} 人
              </p>
            </div>
          )}

          {configError || error ? (
            <div className="raffle-alert danger">
              <AlertCircle size={18} />
              <strong>{error || configError}</strong>
            </div>
          ) : null}
        </section>
      </div>

      <section className="raffle-card raffle-draw-card">
        <div className="raffle-draw-header">
          <h2>抽奖</h2>
          <div className="raffle-action-row">
            <button
              type="button"
              className={isRolling ? "raffle-primary-button danger" : "raffle-primary-button"}
              onClick={handlePrimaryAction}
              disabled={Boolean(configError) || allRoundsComplete}
            >
              {isRolling ? <Square size={17} /> : <PlayCircle size={18} />}
              {isRolling ? "停止" : "开始"}
            </button>
            {mode === "rounds" ? (
              <>
                <button
                  type="button"
                  className="raffle-secondary-button"
                  onClick={resetCurrentRound}
                  disabled={!isRolling && completedRoundResults.length === 0}
                >
                  <RotateCcw size={16} />
                  重置本轮
                </button>
                <button
                  type="button"
                  className="raffle-secondary-button"
                  onClick={resetRaffle}
                  disabled={!isRolling && !result}
                >
                  <RotateCcw size={16} />
                  重置全部
                </button>
              </>
            ) : (
              <button type="button" className="raffle-secondary-button" onClick={resetRaffle}>
                <RotateCcw size={16} />
                重置
              </button>
            )}
            <button
              type="button"
              className="raffle-secondary-button"
              onClick={() => void copyResult()}
              disabled={!result}
            >
              <Copy size={16} />
              {copyText}
            </button>
          </div>
        </div>

        <RaffleResultPanel
          isRolling={isRolling}
          participantCount={participantCount}
          result={result}
          rollingRoundName={activeRound?.name}
          rollingWinners={rollingWinners}
        />
      </section>
    </section>
  );
}

function RaffleResultPanel({
  isRolling,
  participantCount,
  result,
  rollingRoundName,
  rollingWinners,
}: {
  isRolling: boolean;
  participantCount: number;
  result: RaffleResult | null;
  rollingRoundName?: string;
  rollingWinners: string[];
}) {
  if (isRolling) {
    return (
      <div className="raffle-rolling">
        <span>{rollingRoundName ? `正在抽取：${rollingRoundName}` : "正在抽取"}</span>
        <div className="raffle-rolling-grid">
          {rollingWinners.map((winner, index) => (
            <strong key={`${winner}-${index}`}>{winner}</strong>
          ))}
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="raffle-empty">
        <PlayCircle size={48} />
        <strong>{participantCount > 0 ? "准备开始" : "暂无参与者"}</strong>
        <span>{participantCount > 0 ? "点击开始滚动参与者名单" : "请添加参与者以开始抽奖"}</span>
      </div>
    );
  }

  if (result.mode === "once") {
    return (
      <div className="raffle-result-grid">
        {result.winners.map((winner, index) => (
          <div className="raffle-winner" key={winner}>
            <Trophy size={18} />
            <span>{index + 1}</span>
            <strong>{winner}</strong>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="raffle-round-result-list">
      {result.rounds.map((round) => (
        <section className="raffle-round-result" key={round.id}>
          <h3>{round.name}</h3>
          <div className="raffle-result-grid">
            {round.winners.map((winner, index) => (
              <div className="raffle-winner" key={`${round.id}-${winner}-${index}`}>
                <Trophy size={18} />
                <span>{index + 1}</span>
                <strong>{winner}</strong>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function getConfigError({
  participantCount,
  mode,
  winnerCount,
  rounds,
  replacement,
}: {
  participantCount: number;
  mode: RaffleMode;
  winnerCount: number;
  rounds: RaffleRound[];
  replacement: boolean;
}) {
  if (participantCount === 0) {
    return "尚未加载参与者，无法设置中奖人数。";
  }

  if (mode === "once") {
    if (winnerCount > participantCount) return "中奖人数不能超过参与者人数。";
    return "";
  }

  if (rounds.length === 0) return "请至少添加一个抽奖轮次。";
  if (rounds.some((round) => round.count > participantCount)) {
    return "每轮中奖人数不能超过参与者人数。";
  }

  const totalRoundCount = rounds.reduce((sum, round) => sum + round.count, 0);
  if (!replacement && totalRoundCount > participantCount) {
    return "不放回模式下，所有轮次中奖人数总和不能超过参与者人数。";
  }

  return "";
}

function clampInteger(value: number, min: number, max: number) {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.trunc(value)));
}

function getRoundParticipants(
  participants: string[],
  completedRounds: RaffleRoundResult[],
  replacement: boolean,
) {
  if (replacement) return participants;

  const previousWinners = new Set(completedRounds.flatMap((round) => round.winners));
  return participants.filter((participant) => !previousWinners.has(participant));
}

async function copyTextToClipboard(text: string) {
  if (navigator.clipboard?.writeText && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fall back to the textarea copy path below. Some embedded browsers expose
      // the Clipboard API but still deny writes.
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  textarea.style.top = "0";
  document.body.append(textarea);
  textarea.select();

  const copied = document.execCommand("copy");
  textarea.remove();

  if (!copied) {
    throw new Error("copy command failed");
  }
}
