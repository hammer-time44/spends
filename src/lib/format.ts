export const rupees = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

export const dayLabel = (d: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

export const monthLabel = (key: string) => {
  return new Date(`${key}-01T00:00:00`).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  });
};
