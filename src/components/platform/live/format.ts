/** Date helpers that work on both server and client, in India time. */
const TZ = "Asia/Kolkata";

export const todayIST = () => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());

export const fmtDay = (iso: string | null | undefined) =>
  iso ? new Date(iso.length === 10 ? iso + "T00:00:00+05:30" : iso).toLocaleDateString("en-IN", { timeZone: TZ, weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "Not set";

export const fmtWhen = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString("en-IN", { timeZone: TZ, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "Never";
