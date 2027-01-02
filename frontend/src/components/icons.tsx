const paths: Record<string, React.ReactNode> = {
  cctv: <><path d="M3 7.5 16 4l2 6.5L5 14z" /><path d="M18 6.5 21 6l.8 3-3.3.8M9 13l1.5 4H15" /><path d="M15 14.5V21" /><circle cx="6.8" cy="10.2" r="1.2" /></>,
  fire: <><path d="M12 3c.5 3.5 5 5.5 5 10.5a5 5 0 0 1-10 0c0-2 1-3 1.8-4 .3 1.5 1 2 1.7 2C11.5 9 10.5 6 12 3z" /><path d="M4 21h16" /></>,
  access: <><path d="M6.5 11a5.5 5.5 0 0 1 11 0v2c0 2-.3 4-1 6" /><path d="M9.5 20c.7-2 1-4.5 1-7v-1.5a1.5 1.5 0 0 1 3 0V13c0 3-.4 5.5-1.2 8" /><path d="M6.5 14c0 1.5-.2 3-.7 4.3M4 7.5a9 9 0 0 1 16 0" /></>,
  intercom: <><rect x="3" y="4" width="11" height="13" rx="2" /><rect x="5.5" y="6.5" width="6" height="5" rx=".5" /><path d="M7 14.5h3" /><rect x="17" y="6" width="4" height="14" rx="1.5" /><circle cx="19" cy="9.5" r=".9" /><path d="M18.5 16h1" /></>,
  pos: <><path d="M5 3h14v10H5z" /><path d="M9 13l-1 4h8l-1-4M4 17h16v4H4zM8 6.5h4M8 9.5h2M15 6.5v3" /></>,
  gate: <><path d="M4 21V9h4v12M2.5 21h7M6 9V6" /><path d="M6 11.5 21.5 7l.5 2L8 13.5M12 10l.8 2M16 8.8l.8 2" /></>,
  network: <><rect x="9" y="3" width="6" height="5" rx="1" /><rect x="2.5" y="16" width="6" height="5" rx="1" /><rect x="15.5" y="16" width="6" height="5" rx="1" /><path d="M12 8v4M5.5 16v-4h13v4" /></>,
  building: <><path d="M4 21V6l8-3v18M12 9h8v12M2.5 21h19" /><path d="M7 9h2M7 13h2M7 17h2M15 13h2M15 17h2" /></>,
  ipcam: <><path d="M4 6h11l4 3v3l-4 1H4z" /><circle cx="15.5" cy="9.5" r="1.5" /><path d="M8 13v4H4v3" /></>,
  ptz: <><path d="M7 3h10v4H7zM6 7h12v5a6 6 0 0 1-12 0z" /><circle cx="12" cy="12.5" r="2.5" /><path d="M8 21h8" /></>,
  recorder: <><rect x="3" y="7" width="18" height="9" rx="1.5" /><path d="M6 16v2M18 16v2M6.5 11.5h6" /><circle cx="17" cy="11.5" r="1.2" /></>,
  home: <><path d="M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5" /><circle cx="12" cy="13.5" r="2.5" /></>,
  dash: <><path d="M10 3h4v4h-4z" /><rect x="3.5" y="7" width="17" height="10" rx="2" /><circle cx="12" cy="12" r="3" /><path d="M17.5 10h.01" /></>,
  display: <><rect x="2.5" y="4" width="19" height="13" rx="1.5" /><path d="M12 17v3M8 20h8" /></>,
  speaker: <><path d="M4 9.5h4L15 5v14l-7-4.5H4z" /><path d="M18 9a4.5 4.5 0 0 1 0 6" /></>,
  conference: <><path d="M4 20h16l-2-5H6zM12 15c0-5 1-7 4-8.5" /><circle cx="17.5" cy="5.5" r="2" /></>,
  proaudio: <><rect x="6" y="3" width="12" height="18" rx="1.5" /><circle cx="12" cy="14.5" r="3.5" /><circle cx="12" cy="7" r="1.5" /></>,
  facebook: <path d="M14 21v-7h2.8l.5-3.3H14V8.6c0-1 .5-1.7 1.8-1.7h1.6V4a15 15 0 0 0-2.5-.2c-2.6 0-4.2 1.6-4.2 4.4v2.5H7.9V14h2.8v7z" />,
  instagram: <><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" /><circle cx="12" cy="12" r="4" /><path d="M16.8 7.2h.01" /></>,
  shield: <path d="M12 3 5 5.5V11c0 4.5 3 8 7 10 4-2 7-5.5 7-10V5.5z" />,
  phone: <path d="M6 3h3l1.5 5L8 9.5a12 12 0 0 0 6.5 6.5L16 13.5l5 1.5v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 7 8.5 6 8.5-6" /></>,
  pin: <><path d="M12 21s7-6 7-11.5a7 7 0 0 0-14 0C5 15 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7" /></>,
  cart: <><path d="M2.5 4H5l2.5 11.5h10.5L20.5 7H6" /><circle cx="9" cy="19.5" r="1.5" /><circle cx="16.5" cy="19.5" r="1.5" /></>,
  heart: <path d="M12 20.5C6 16 3 12.7 3 9.2A4.7 4.7 0 0 1 12 7a4.7 4.7 0 0 1 9 2.2c0 3.5-3 6.8-9 11.3z" />,
  list: <path d="M4 6h16M4 12h16M4 18h16" />,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  close: <path d="M5 5l14 14M19 5 5 19" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  chat: <><path d="M4 5h16v11H11l-4.5 4v-4H4z" /><path d="M8 9h8M8 12.3h5" /></>,
  cash: <><rect x="2.5" y="6" width="19" height="12" rx="1.5" /><circle cx="12" cy="12" r="2.7" /><path d="M6 9.5v5M18 9.5v5" /></>,
  bank: <><path d="M3.5 9.5 12 4l8.5 5.5zM3.5 20h17M6 9.5V17M10 9.5V17M14 9.5V17M18 9.5V17" /></>,
  check: <path d="m4.5 12.5 5 5 10-11" />,
  grid: <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />,
  filter: <path d="M4 6h16M7 12h10M10 18h4" />,
};

export function Icon({ name, className = "size-5" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`icon shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name] ?? paths.shield}
    </svg>
  );
}

export function WhatsAppIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`icon shrink-0 ${className}`} fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.6-6.1c-.3-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.1 5 5 0 0 0 1.1 2.7 11.5 11.5 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.3-.2-.5-.3z" />
    </svg>
  );
}

/** The HAS logo from the company posters, drawn with few shapes and flat colours so it stays sharp when small. */
export function Logo({ light = false }: { light?: boolean }) {
  const letters = light ? "#ffffff" : "#0b192c";
  const gold = light ? "#f5c542" : "#dba520";
  return (
    <span className="flex items-center gap-2 sm:gap-2.5" aria-hidden="true">
      <svg viewBox="4 2 298 124" className="h-[1.9rem] w-auto shrink-0 sm:h-10">
        <path d="M8 60 94 5l68 44h-20L94 18z" fill={gold} />
        <path d="M121 6h15v25l-15-10z" fill={gold} />
        <path d="M44 48l18-11v33h32V50h18v54H94V86H62v18H44z" fill={letters} />
        <path d="M150 50h20l34 54h-21l-23-38-23 38h-21z" fill={letters} />
        <path d="M288 50l-5 13h-44c-6 0-6 8 0 8h24c26 0 24 33-2 33h-53l5-13h45c7 0 7-8 0-8h-23c-26 0-25-33 2-33z" fill={letters} />
        <path d="M14 100c34 24 102 16 154-9 46-22 88-25 132-19-50 4-82 15-122 34-56 26-134 26-164-6z" fill={gold} stroke={light ? "#0b192c" : "#ffffff"} strokeWidth="5" />
      </svg>
      <svg viewBox="0 0 100 32" className="h-[1.45rem] w-auto shrink-0 font-display sm:h-[1.85rem]">
        <text x="0" y="16" textLength="99" fontSize="22.5" fontWeight="600" fill={letters}>Security</text>
        <text x="0.5" y="29.5" textLength="98.5" fontSize="11.5" fontWeight="500" fill={light ? "#f5c542" : "#7d5f08"}>Smart Solutions</text>
      </svg>
    </span>
  );
}
