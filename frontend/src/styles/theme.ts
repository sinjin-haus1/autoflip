// Color theme: Dark theme with car culture aesthetics
export const theme = {
  palette: {
    mode: 'dark',
    primary: {
      main: '#e63946', // Racing red
      light: '#ff6b6b',
      dark: '#c1121f',
    },
    secondary: {
      main: '#c0c0c0', // Chrome silver
      light: '#e0e0e0',
      dark: '#909090',
    },
    background: {
      default: '#1a1a1a', // Deep charcoal
      paper: '#2d2d2d',
    },
    text: {
      primary: '#ffffff',
      secondary: '#b0b0b0',
    },
    error: {
      main: '#ff4444',
    },
    success: {
      main: '#00c853',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 700,
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 600,
    },
    h3: {
      fontSize: '1.5rem',
      fontWeight: 600,
    },
    h4: {
      fontSize: '1.25rem',
      fontWeight: 500,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: '#2d2d2d',
        },
      },
    },
  },
};