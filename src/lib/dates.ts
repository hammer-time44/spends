export const toKey = (d: Date) => d.toLocaleDateString('en-CA');

export const todayKey = () => toKey(new Date());

export const addDays = (key: string, n: number) => {
  const d = new Date(`${key}T00:00:00`);
  d.setDate(d.getDate() + n);
  return toKey(d);
};

export const weekdayLetter = (key: string) =>
  new Date(`${key}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short' })[0];

export const dayNumber = (key: string) => Number(key.slice(8));
