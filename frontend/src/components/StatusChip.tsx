'use client';

import Chip from '@mui/material/Chip';
import type { Project } from '@/lib/api';

const STATUS_COLORS: Record<Project['status'], 'default' | 'primary' | 'secondary' | 'error'> = {
  pending: 'default',
  processing: 'secondary',
  completed: 'primary',
  failed: 'error',
};

export function StatusChip({ status }: { status: Project['status'] }) {
  return <Chip size="small" label={status} color={STATUS_COLORS[status]} variant="outlined" />;
}
