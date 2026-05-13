import { describe, expect, it } from "vitest";

import { drawOnce, drawRounds, formatRaffleResult, parseParticipants, type RandomInt } from "./raffleUtils";

const firstIndex: RandomInt = () => 0;
const lastIndex: RandomInt = (maxExclusive) => maxExclusive - 1;

describe("raffle utilities", () => {
  it("parses line based participant input", () => {
    expect(parseParticipants("Alice\nBob\nAlice\n\nCarol")).toEqual(["Alice", "Bob", "Carol"]);
  });

  it("parses comma separated participant input", () => {
    expect(parseParticipants("Alice, Bob, Carol")).toEqual(["Alice", "Bob", "Carol"]);
  });

  it("parses the first CSV column from multi-line input", () => {
    expect(parseParticipants('"Alice, A",team1\nBob,team2\nCarol,team3')).toEqual(["Alice, A", "Bob", "Carol"]);
  });

  it("draws one batch without duplicate winners", () => {
    expect(drawOnce(["Alice", "Bob", "Carol"], 2, firstIndex)).toEqual(["Alice", "Bob"]);
  });

  it("draws multiple rounds without replacement", () => {
    const results = drawRounds(
      ["Alice", "Bob", "Carol"],
      [
        { id: "1", name: "一等奖", count: 1 },
        { id: "2", name: "二等奖", count: 2 },
      ],
      false,
      firstIndex,
    );

    expect(results).toEqual([
      { id: "1", name: "一等奖", winners: ["Alice"] },
      { id: "2", name: "二等奖", winners: ["Bob", "Carol"] },
    ]);
  });

  it("allows winners to appear in different rounds with replacement", () => {
    const results = drawRounds(
      ["Alice", "Bob", "Carol"],
      [
        { id: "1", name: "第一轮", count: 1 },
        { id: "2", name: "第二轮", count: 1 },
      ],
      true,
      lastIndex,
    );

    expect(results[0].winners).toEqual(["Carol"]);
    expect(results[1].winners).toEqual(["Carol"]);
  });

  it("rejects counts larger than the participant size", () => {
    expect(() => drawOnce(["Alice"], 2, firstIndex)).toThrow("不能超过参与者人数");
  });

  it("rejects total round counts larger than the participant size without replacement", () => {
    expect(() =>
      drawRounds(
        ["Alice", "Bob"],
        [
          { id: "1", name: "第一轮", count: 1 },
          { id: "2", name: "第二轮", count: 2 },
        ],
        false,
        firstIndex,
      ),
    ).toThrow("所有轮次中奖人数总和不能超过参与者人数");
  });

  it("formats one batch winners as one name per line", () => {
    expect(formatRaffleResult({ mode: "once", winners: ["Alice", "Bob"] })).toBe("Alice\nBob");
  });

  it("formats round winners as CSV text", () => {
    expect(
      formatRaffleResult({
        mode: "rounds",
        rounds: [
          { id: "1", name: "三等奖", winners: ["Alice", "Bob"] },
          { id: "2", name: "二,等奖", winners: ['Carol "C"'] },
        ],
      }),
    ).toBe('轮次,序号,中奖者\n三等奖,1,Alice\n三等奖,2,Bob\n"二,等奖",1,"Carol ""C"""');
  });
});
