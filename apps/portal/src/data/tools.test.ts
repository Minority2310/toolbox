import { describe, expect, it } from "vitest";

import { findTool, tools } from "./tools";

describe("tool registry", () => {
  it("contains JSON For You as a routed external app", () => {
    expect(findTool("json-for-you")).toMatchObject({
      externalApp: true,
      route: "/tools/json-for-you/",
    });
  });

  it("uses unique tool ids", () => {
    const ids = tools.map((tool) => tool.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("only exposes JSON For You and Raffle", () => {
    expect(tools.map((tool) => tool.id)).toEqual(["json-for-you", "raffle"]);
  });
});
