import logo from '../../public/icons/spend-logo.svg?inline';
import JsBarcode from 'jsbarcode';
import { saveFile } from './save';

export function writtenDate(day: string) {
  const [y, m, d] = day.split('-').map(Number);
  const end = d % 100 >= 11 && d % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][d % 10] ?? 'th');
  const month = new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short' });
  return `${d}${end} ${month} ${y}`;
}

export interface BillRow {
  name: string;
  category: string;
  color: string;
  amount: string;
  value: number;
}

export async function shareDay(day: string, rows: BillRow[], total: string) {
  const height = 700 + rows.length * 76;
  const canvas = document.createElement('canvas');
  canvas.width = 1440;
  canvas.height = height * 2;
  const g = canvas.getContext('2d');
  if (!g) return;
  g.scale(2, 2);
  const mark = new Image();
  mark.src = logo;
  await Promise.all([mark.decode().catch(() => {}), document.fonts.ready]);

  const theme = getComputedStyle(document.documentElement);
  const paint = (color: string) =>
    color.startsWith('var(') ? theme.getPropertyValue(color.slice(4, -1)).trim() : color;

  const back = g.createLinearGradient(0, 0, 720, height);
  back.addColorStop(0, '#1d4ed8');
  back.addColorStop(1, '#0b1026');
  g.fillStyle = back;
  g.fillRect(0, 0, 720, height);

  g.beginPath();
  g.moveTo(60, 60);
  for (let x = 60; x < 660; x += 24) {
    g.lineTo(x + 12, 48);
    g.lineTo(x + 24, 60);
  }
  g.lineTo(660, height - 60);
  for (let x = 660; x > 60; x -= 24) {
    g.lineTo(x - 12, height - 48);
    g.lineTo(x - 24, height - 60);
  }
  g.closePath();
  g.shadowColor = '#0009';
  g.shadowBlur = 60;
  g.shadowOffsetY = 30;
  g.fillStyle = '#fbfaf6';
  g.fill();
  g.shadowColor = '#0000';

  const text = (
    value: string,
    x: number,
    y: number,
    size: number,
    color = '#15161b',
    align: CanvasTextAlign = 'left',
    weight = 600,
    width = 360,
  ) => {
    g.font = `${weight} ${size}px "Instrument Sans", sans-serif`;
    g.textAlign = align;
    g.fillStyle = color;
    g.fillText(value, x, y, width);
  };
  const tear = (y: number) => {
    g.setLineDash([8, 8]);
    g.lineWidth = 2;
    g.strokeStyle = '#c9c6bc';
    g.beginPath();
    g.moveTo(104, y);
    g.lineTo(616, y);
    g.stroke();
    g.setLineDash([]);
  };

  const date = new Date(`${day}T00:00:00`);
  g.drawImage(mark, 104, 100, 48, 48);
  text('Spends', 166, 133, 26);
  text(date.toLocaleDateString('en-GB', { weekday: 'long' }), 616, 133, 22, '#77756d', 'right');
  text(writtenDate(day), 104, 214, 46, '#15161b', 'left', 700, 512);
  text(`${rows.length} ${rows.length === 1 ? 'spend' : 'spends'}`, 104, 248, 20, '#77756d');
  tear(278);

  rows.forEach((row, i) => {
    const y = 326 + i * 76;
    g.fillStyle = paint(row.color);
    g.beginPath();
    g.arc(112, y, 8, 0, Math.PI * 2);
    g.fill();
    text(row.name, 136, y + 2, 26);
    const kind = row.category[0].toUpperCase() + row.category.slice(1);
    text(kind, 136, y + 28, 18, '#8a877e', 'left', 500);
    text(row.amount, 616, y + 10, 28, '#15161b', 'right', 600, 180);
  });

  const end = 298 + rows.length * 76;
  tear(end);
  text('Total', 104, end + 78, 28, '#77756d');
  text(total, 616, end + 86, 64, '#15161b', 'right', 700);

  const sum = rows.reduce((all, row) => all + row.value, 0) || 1;
  let x = 104;
  g.save();
  g.beginPath();
  g.roundRect(104, end + 128, 512, 18, 9);
  g.clip();
  rows.forEach((row) => {
    const width = (row.value / sum) * 512;
    g.fillStyle = paint(row.color);
    g.fillRect(x, end + 128, width, 18);
    x += width;
  });
  g.restore();

  // A barcode holds only short plain text: the date and the day's total.
  const code = document.createElement('canvas');
  JsBarcode(code, `${day} Rs${rows.reduce((all, row) => all + row.value, 0)}`, {
    format: 'CODE128',
    width: 4,
    height: 180,
    margin: 0,
    displayValue: false,
    background: '#fbfaf6',
    lineColor: '#15161b',
  });
  const wide = Math.min(code.width / 2, 512);
  g.imageSmoothingEnabled = false;
  g.drawImage(code, 360 - wide / 2, end + 180, wide, 90);
  text('Scan for date and total', 360, end + 306, 18, '#8a877e', 'center', 500);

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
