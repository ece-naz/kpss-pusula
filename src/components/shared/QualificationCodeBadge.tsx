import React, { useState } from 'react';
import { getQualificationCode } from '../../services/dataLoader';

interface Props {
  code: string;
}

export const QualificationCodeBadge: React.FC<Props> = ({ code }) => {
  const [open, setOpen] = useState(false);
  const info = getQualificationCode(code);

  return (
    <span
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-navy-50 dark:bg-slate-800 text-navy-800 dark:text-emerald-300 border border-navy-200/80 dark:border-slate-700 hover:border-emerald-500 transition-colors cursor-help"
      >
        {code}
      </button>

      {open && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 z-40 rounded-xl bg-navy-950 text-white p-3 shadow-xl border border-navy-700 pointer-events-none text-left">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-extrabold text-emerald-400">Kod {code}</span>
            {info && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-slate-300">
                {info.category}
              </span>
            )}
          </div>
          {info ? (
            <>
              <p className="text-xs font-semibold text-white leading-snug">{info.title}</p>
              <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">{info.description}</p>
            </>
          ) : (
            <p className="text-[11px] text-slate-300">
              Bu nitelik kodu için ÖSYM kılavuzu özel şartlar tablosuna bakınız.
            </p>
          )}
        </div>
      )}
    </span>
  );
};
