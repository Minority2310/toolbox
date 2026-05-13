export type RaffleRound = {
  id: string;
  name: string;
  count: number;
};

export type RaffleRoundResult = {
  id: string;
  name: string;
  winners: string[];
};

export type RaffleResult =
  | { mode: "once"; winners: string[] }
  | { mode: "rounds"; rounds: RaffleRoundResult[] };

export type RandomInt = (maxExclusive: number) => number;

export function parseParticipants(input: string) {
  const normalizedInput = input.trim();
  if (!normalizedInput) return [];

  const lines = normalizedInput
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const names =
    lines.length === 1
      ? splitCommaSeparatedLine(lines[0])
      : lines.map((line) => parseCsvFirstField(line)).filter(Boolean);

  return uniqueNames(names);
}

export function drawOnce(participants: string[], count: number, rng: RandomInt = secureRandomInt) {
  validateDrawCount(participants, count);
  return drawUnique(participants, count, rng);
}

export function drawRounds(
  participants: string[],
  rounds: RaffleRound[],
  replacement: boolean,
  rng: RandomInt = secureRandomInt,
): RaffleRoundResult[] {
  if (rounds.length === 0) {
    throw new Error("请至少添加一个抽奖轮次。");
  }

  for (const round of rounds) {
    validateDrawCount(participants, round.count, round.name);
  }

  const totalWinners = rounds.reduce((sum, round) => sum + round.count, 0);
  if (!replacement && totalWinners > participants.length) {
    throw new Error("不放回模式下，所有轮次中奖人数总和不能超过参与者人数。");
  }

  let remainingParticipants = [...participants];
  return rounds.map((round) => {
    const source = replacement ? participants : remainingParticipants;
    const winners = drawUnique(source, round.count, rng);

    if (!replacement) {
      const winnerSet = new Set(winners);
      remainingParticipants = remainingParticipants.filter((participant) => !winnerSet.has(participant));
    }

    return {
      id: round.id,
      name: round.name.trim() || "未命名轮次",
      winners,
    };
  });
}

export function secureRandomInt(maxExclusive: number) {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
    throw new Error("随机范围无效。");
  }

  const limit = Math.floor(0xffffffff / maxExclusive) * maxExclusive;
  const buffer = new Uint32Array(1);

  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);

  return buffer[0] % maxExclusive;
}

export function formatRaffleResult(result: RaffleResult) {
  if (result.mode === "once") {
    return result.winners.join("\n");
  }

  return [
    ["轮次", "序号", "中奖者"],
    ...result.rounds.flatMap((round) =>
      round.winners.map((winner, index) => [round.name, String(index + 1), winner]),
    ),
  ]
    .map((row) => row.map(formatCsvCell).join(","))
    .join("\n")
    .trim();
}

function drawUnique(participants: string[], count: number, rng: RandomInt) {
  const pool = [...participants];
  const winners: string[] = [];

  while (winners.length < count) {
    const index = rng(pool.length);
    const [winner] = pool.splice(index, 1);
    winners.push(winner);
  }

  return winners;
}

function validateDrawCount(participants: string[], count: number, label = "中奖人数") {
  if (participants.length === 0) {
    throw new Error("尚未加载参与者，无法抽奖。");
  }

  if (!Number.isInteger(count) || count < 1) {
    throw new Error(`${label}必须大于 0。`);
  }

  if (count > participants.length) {
    throw new Error(`${label}不能超过参与者人数。`);
  }
}

function splitCommaSeparatedLine(line: string) {
  return line
    .split(",")
    .map((name) => trimCsvValue(name))
    .filter(Boolean);
}

function parseCsvFirstField(line: string) {
  const trimmedLine = line.trim();
  if (!trimmedLine) return "";

  if (!trimmedLine.startsWith('"')) {
    return trimCsvValue(trimmedLine.split(",")[0] ?? "");
  }

  let field = "";
  for (let index = 1; index < trimmedLine.length; index += 1) {
    const char = trimmedLine[index];
    const nextChar = trimmedLine[index + 1];

    if (char === '"' && nextChar === '"') {
      field += '"';
      index += 1;
    } else if (char === '"') {
      break;
    } else {
      field += char;
    }
  }

  return field.trim();
}

function trimCsvValue(value: string) {
  const trimmedValue = value.trim();
  if (trimmedValue.startsWith('"') && trimmedValue.endsWith('"')) {
    return trimmedValue.slice(1, -1).replaceAll('""', '"').trim();
  }

  return trimmedValue;
}

function uniqueNames(names: string[]) {
  const seen = new Set<string>();
  const participants: string[] = [];

  for (const name of names) {
    const trimmedName = name.trim();
    if (!trimmedName || seen.has(trimmedName)) continue;
    seen.add(trimmedName);
    participants.push(trimmedName);
  }

  return participants;
}

function formatCsvCell(value: string) {
  if (!/[",\n\r]/.test(value)) return value;
  return `"${value.replace(/"/g, '""')}"`;
}
