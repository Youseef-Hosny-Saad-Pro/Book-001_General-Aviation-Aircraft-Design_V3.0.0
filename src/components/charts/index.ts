import type { ComponentType } from 'react';
import { chapter01Charts } from './chapter01Charts.tsx';

export const chartRegistry: Record<string, ComponentType<Record<string, unknown>>> = {
  ...chapter01Charts,
};

export { chapter01Charts };
