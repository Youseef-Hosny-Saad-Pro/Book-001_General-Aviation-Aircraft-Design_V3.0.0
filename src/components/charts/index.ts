import type { ComponentType } from 'react';
import { chapter01Charts } from './chapter01Charts.tsx';
import { chapter02Charts } from './chapter02Charts.tsx';

export const chartRegistry: Record<string, ComponentType<Record<string, unknown>>> = {
  ...chapter01Charts,
  ...chapter02Charts,
};

export { chapter01Charts, chapter02Charts };
