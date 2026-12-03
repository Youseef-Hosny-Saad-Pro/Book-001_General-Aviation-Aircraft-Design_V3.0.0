import katex from 'katex';
import 'katex/dist/katex.min.css';
import { useMemo } from 'react';

/** KaTeX wrapper. Equations are always LTR and isolated from the RTL flow. */
export function EquationRenderer({
  tex,
  display = true,
  className = '',
}: {
  tex: string;
  display?: boolean;
  className?: string;
}) {
  const html = useMemo(
    () =>
      katex.renderToString(tex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        trust: false,
      }),
    [tex, display],
  );
  return (
    <span
      dir="ltr"
      className={`eq-render ${display ? 'eq-display' : 'eq-inline'} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
