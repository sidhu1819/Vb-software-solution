export const SLOT_MINUTES = 30;

// Consultation starts every 30 minutes from 10:00 to 18:30 IST (last slot ends at 19:00).
export const SLOT_STARTS: string[] = Array.from({ length: 18 }, (_, index) => {
  const total = 10 * 60 + index * SLOT_MINUTES;
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
});

export function formatSlot(slot: string): string {
  const [hoursRaw, minutes] = slot.split(":");
  const hours = Number(hoursRaw);
  const suffix = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${minutes} ${suffix}`;
}

export function formatBookingDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function indianToday(): string {
  const indiaOffsetMs = 5.5 * 60 * 60 * 1000;
  return new Date(Date.now() + indiaOffsetMs).toISOString().slice(0, 10);
}

export function isBookableDate(value: string): boolean {
  if (!isValidDateString(value)) return false;
  if (value < indianToday()) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  // Sunday is not a working day.
  return parsed.getUTCDay() !== 0;
}

export function isValidSlot(value: string): boolean {
  return SLOT_STARTS.includes(value);
}
