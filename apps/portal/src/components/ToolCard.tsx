import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

import type { ToolDefinition } from "../data/tools";

type ToolCardProps = {
  tool: ToolDefinition;
};

export function ToolCard({ tool }: ToolCardProps) {
  const Icon = tool.Icon;
  const content = (
    <>
      <div className="tool-card-icon" aria-hidden="true">
        <Icon size={22} />
      </div>
      <div className="tool-card-content">
        <div className="tool-card-meta">{tool.category}</div>
        <h2>{tool.title}</h2>
        <p>{tool.description}</p>
      </div>
      <ArrowUpRight className="tool-card-arrow" size={18} aria-hidden="true" />
    </>
  );

  if (tool.externalApp) {
    return (
      <a className="tool-card" href={tool.route}>
        {content}
      </a>
    );
  }

  return (
    <Link className="tool-card" to={tool.route}>
      {content}
    </Link>
  );
}
