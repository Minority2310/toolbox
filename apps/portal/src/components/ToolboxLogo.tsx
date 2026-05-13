export function ToolboxLogo() {
  return (
    <svg className="toolbox-logo" viewBox="0 0 48 48" role="img" aria-hidden="true">
      <rect className="toolbox-logo__plate" x="2" y="2" width="44" height="44" rx="12" />
      <path className="toolbox-logo__handle" d="M16 17v-3.5C16 11.6 17.6 10 19.5 10h9c1.9 0 3.5 1.6 3.5 3.5V17" />
      <path className="toolbox-logo__box" d="M8 18h32v20H8z" />
      <path className="toolbox-logo__lid" d="M8 18h32v10H8z" />
      <path className="toolbox-logo__line" d="M8 28h32" />
      <path className="toolbox-logo__clasp" d="M17.5 23.5v10" />
      <path className="toolbox-logo__clasp" d="M30.5 23.5v10" />
    </svg>
  );
}
