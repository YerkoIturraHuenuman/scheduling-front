import type { ReactNode } from 'react';

interface Props {
  etiqueta: string;
  htmlFor: string;
  error?: string;
  ayuda?: string;
  children: ReactNode;
}

/** Etiqueta visible + control + error junto al campo. */
export function Field({ etiqueta, htmlFor, error, ayuda, children }: Props) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-[0.8125rem] font-medium text-ink-2">
        {etiqueta}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs text-bad-600">
          {error}
        </p>
      ) : (
        ayuda && <p className="text-xs text-ink-3">{ayuda}</p>
      )}
    </div>
  );
}
