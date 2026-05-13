import type { Statistics, StatisticsKeys } from "@/lib/env";

const unlimitedStatistics: Statistics = {
  graphModeView: 0,
  tableModeView: 0,
  textComparison: 0,
  jqExecutions: 0,
};

export async function getCheckoutURL() {
  return "";
}

export async function getCustomerPortalURL() {
  return "";
}

export async function getStatistics(_fallbackKey: string) {
  const expiredAt = new Date();
  expiredAt.setFullYear(expiredAt.getFullYear() + 1);

  return {
    statistics: unlimitedStatistics,
    expiredAt,
  };
}

export async function reportStatistics(_fallbackKey: string, _key: StatisticsKeys) {
  return;
}
