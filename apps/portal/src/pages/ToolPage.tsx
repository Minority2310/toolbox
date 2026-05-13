import { Navigate, useParams } from "react-router-dom";

import { findTool } from "../data/tools";
import { RaffleTool } from "../tools/raffle/RaffleTool";
import { NotFoundPage } from "./NotFoundPage";

const toolComponents = {
  raffle: RaffleTool,
};

export function ToolPage() {
  const { toolId } = useParams();
  const tool = findTool(toolId);

  if (tool?.externalApp) {
    return <Navigate to={tool.route} replace />;
  }

  if (!toolId || !(toolId in toolComponents)) {
    return <NotFoundPage />;
  }

  const Component = toolComponents[toolId as keyof typeof toolComponents];
  return <Component />;
}
