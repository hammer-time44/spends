import type { CSSProperties } from 'react';

export const tint = (color: string) => ({ '--c': color }) as CSSProperties;
