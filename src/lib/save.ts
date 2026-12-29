interface Downloads {
  save(file: { filename: string; data: Blob }): Promise<unknown>;
}

export async function saveFile(filename: string, data: string | Blob, type = 'application/json') {
  const blob = typeof data === 'string' ? new Blob([data], { type }) : data;
  const host = (window as { claude?: { use?(name: string): Promise<Downloads | null> } }).claude;
  try {
    const downloads = await host?.use?.('downloads');
    if (downloads) {
      await downloads.save({ filename, data: blob });
      return true;
    }
  } catch {
    return false;
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  return true;
}
