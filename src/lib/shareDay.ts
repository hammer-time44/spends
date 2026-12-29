import { saveFile } from './save';

export function writtenDate(day: string) {
  const [y, m, d] = day.split('-').map(Number);
  const end = d % 100 >= 11 && d % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][d % 10] ?? 'th');
  const month = new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short' });
  return `${d}${end} ${month} ${y}`;
}

export async function shareDay(
  day: string,
  title: string,
  rows: [string, string][],
  total: string,
) {
  const height = 250 + rows.length * 48;
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = height * 2;
  const g = canvas.getContext('2d');
  if (!g) return;
  g.scale(2, 2);
  g.fillStyle = '#17181d';
  g.fillRect(0, 0, 600, height);
  const text = (value: string, x: number, y: number, size = 22, align: CanvasTextAlign = 'left') => {
    g.font = `600 ${size}px "Instrument Sans", sans-serif`;
    g.textAlign = align;
    g.fillStyle = '#f7f8fa';
    g.fillText(value, x, y, align === 'left' ? 360 : 200);
  };
  const tear = (y: number) => {
    g.setLineDash([6, 6]);
    g.strokeStyle = '#ffffff55';
    g.beginPath();
    g.moveTo(32, y);
    g.lineTo(568, y);
    g.stroke();
  };
  text(title, 32, 70, 32);
  tear(104);
  rows.forEach(([name, amount], i) => {
    text(name, 32, 152 + i * 48);
    text(amount, 568, 152 + i * 48, 22, 'right');
  });
  tear(height - 86);
  text('Total', 32, height - 36, 26);
  text(total, 568, height - 36, 30, 'right');
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'));
  if (!blob) return;
  const file = new File([blob], `Spends ${writtenDate(day)}.png`, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (error) {
      if ((error as Error).name === 'AbortError') return;
    }
  }
  await saveFile(file.name, blob);
}
