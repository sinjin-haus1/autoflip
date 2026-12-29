import type { Metadata } from 'next';
import Providers from './providers';

export const metadata: Metadata = {
  title: 'AutoFlip — Before/After videos for auto detailers',
  description:
    'Turn dirty-to-pristine detailing photos into vertical TikTok, Reels and Shorts videos.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
