import { Link } from "react-router-dom";

import { ToolboxLogo } from "./ToolboxLogo";

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand" aria-label="Toolbox 首页">
          <ToolboxLogo />
        </Link>
      </header>
      <main className="main">{children}</main>
    </div>
  );
}
