export function calendarGoals(weekly: number, now: Date, year: number) {
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const yearDays = (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86400000;
  return {
    monthly: Math.round((weekly * days) / 7),
    yearly: Math.round((weekly * yearDays) / 7),
  };
}
