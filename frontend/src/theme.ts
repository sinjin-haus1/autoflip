'use client';

import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#00E5C7' },
    secondary: { main: '#FF6B35' },
    background: { default: '#0B0F14', paper: '#131A22' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 800 },
    h5: { fontWeight: 700 },
  },
  shape: { borderRadius: 12 },
});
