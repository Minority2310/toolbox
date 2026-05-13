import {
  Dice5,
  GitCompareArrows,
  type LucideIcon,
} from "lucide-react";

export type ToolCategory = "JSON" | "实用";

export type ToolDefinition = {
  id: string;
  title: string;
  category: ToolCategory;
  description: string;
  route: string;
  keywords: string[];
  externalApp?: boolean;
  Icon: LucideIcon;
};

export const tools: ToolDefinition[] = [
  {
    id: "json-for-you",
    title: "JSON For You",
    category: "JSON",
    description: "完整 JSON 可视化、对比、表格视图、校验和 jq 处理工具。",
    route: "/tools/json-for-you/",
    externalApp: true,
    keywords: ["json", "viewer", "compare", "jq", "table", "graph"],
    Icon: GitCompareArrows,
  },
  {
    id: "raffle",
    title: "Raffle",
    category: "实用",
    description: "支持粘贴名单、CSV/TXT 上传、一次性和多轮幸运抽奖。",
    route: "/tools/raffle",
    keywords: ["raffle", "抽奖", "幸运抽奖", "随机", "winner"],
    Icon: Dice5,
  },
];

export const categories = Array.from(new Set(tools.map((tool) => tool.category)));

export function findTool(toolId: string | undefined) {
  return tools.find((tool) => tool.id === toolId);
}
