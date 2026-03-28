import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(priceInCents: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
  }).format(priceInCents / 100);
}

export function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat("es-AR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(timestamp));
}

type ScheduleDay = {
  day: string;
  isOpen: boolean;
  openTime?: string;
  closeTime?: string;
};

const dayNames = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];

export function isStoreOpenNow(schedule: ScheduleDay[] | undefined): boolean {
  if (!schedule) return true;

  const now = new Date();
  const dayName = dayNames[now.getDay()];

  const todaySchedule = schedule.find((s) => s.day === dayName);

  if (!todaySchedule?.isOpen) return false;

  const currentTime = now.getHours() * 60 + now.getMinutes();

  const openTime = todaySchedule.openTime;
  const closeTime = todaySchedule.closeTime;

  if (!openTime || !closeTime) return true;

  const [openHour, openMin] = openTime.split(":").map(Number);
  const [closeHour, closeMin] = closeTime.split(":").map(Number);

  const openMinutes = openHour * 60 + openMin;
  const closeMinutes = closeHour * 60 + closeMin;

  return currentTime >= openMinutes && currentTime <= closeMinutes;
}

export function getCurrentTimeInfo(): { dayIndex: number; currentMinutes: number } {
  const now = new Date();
  return {
    dayIndex: now.getDay(),
    currentMinutes: now.getHours() * 60 + now.getMinutes(),
  };
}
