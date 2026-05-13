"use client";

import { type Config, defaultConfig } from "@/lib/db/config";
import { tryCatch } from "@/lib/utils";

export function useConfigFromCookies() {
  return tryCatch<Config>(() => {
    const configCookie = document.cookie
      .split("; ")
      .find((cookie) => cookie.startsWith("config="))
      ?.slice("config=".length);

    return JSON.parse(decodeURIComponent(configCookie ?? ""))["state"];
  }, defaultConfig);
}
