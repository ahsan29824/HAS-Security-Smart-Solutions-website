/** Cut-out product photo that stands for each category in menus and tiles. */
const photos: Record<string, string> = {
  cctv: "dome", fire: "firepanel", access: "smartlock", intercom: "video", pos: "pos", gate: "boom", network: "wifi", building: "rack",
  ipcam: "bullet", ptz: "ptz", recorder: "kit", home: "home", dash: "dash", display: "screen", speaker: "speakers", conference: "mics", proaudio: "columns",
};

export const photoName = (icon: string) => photos[icon] ?? "kit";
export const categoryPhoto = (icon: string) => `/cutouts/${photoName(icon)}.webp`;
