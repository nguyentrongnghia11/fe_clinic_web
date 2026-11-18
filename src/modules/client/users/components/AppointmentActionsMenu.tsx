"use client";

import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { MoreHorizontal } from 'lucide-react';

export type AppointmentCardAction = {
  label: string;
  href?: string;
  onSelect?: () => void;
  destructive?: boolean;
};

export function AppointmentActionsMenu({ actions, appointmentLabel }: {
  actions: AppointmentCardAction[];
  appointmentLabel: string;
}) {
  const id = useId();
  const popup = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ left: 0, top: 0 });

  useEffect(() => {
    const close = () => popup.current?.hidePopover();
    window.addEventListener('resize', close);
    // Scrolling inside the popup should not close it.
    const onScroll = (event: Event) => {
      if (!(event.target instanceof Node) || !popup.current?.contains(event.target)) close();
    };
    window.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('resize', close);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, []);

  if (!actions.length) return null;

  return <>
    <button
      type="button"
      popoverTarget={id}
      aria-label={`Thao tác khác cho lịch ${appointmentLabel}`}
      title="Thao tác khác"
      onClick={event => {
        const bounds = event.currentTarget.getBoundingClientRect();
        const height = actions.length * 44 + 12;
        setPosition({
          left: Math.max(8, Math.min(bounds.right - 232, window.innerWidth - 240)),
          top: bounds.bottom + height + 8 < window.innerHeight ? bounds.bottom + 6 : Math.max(8, bounds.top - height - 6),
        });
      }}
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
    >
      <MoreHorizontal aria-hidden="true" className="h-5 w-5" />
    </button>
    <div
      ref={popup}
      id={id}
      popover="auto"
      aria-label="Thao tác lịch hẹn"
      style={position}
      className="fixed bottom-auto right-auto m-0 w-[232px] max-w-[calc(100vw-16px)] rounded-xl border-0 bg-white p-1.5 text-sm text-slate-700 shadow-lg ring-1 ring-slate-200"
    >
      {actions.map(action => {
        const className = `flex min-h-11 w-full items-center rounded-lg px-3 py-2 text-left font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-600 ${action.destructive ? 'text-rose-700 hover:bg-rose-50' : 'text-slate-700 hover:bg-slate-100'}`;
        const select = () => {
          popup.current?.hidePopover();
          action.onSelect?.();
        };
        return action.href
          ? <Link key={action.label} href={action.href} onClick={select} className={className}>{action.label}</Link>
          : <button key={action.label} type="button" onClick={select} className={className}>{action.label}</button>;
      })}
    </div>
  </>;
}
