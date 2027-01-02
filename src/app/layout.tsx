import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import './design.css';

export const viewport: Viewport = { viewportFit: 'cover' };

export const metadata: Metadata = {
	title: 'Hi Busan',
	description: 'A travel guide to Busan, South Korea.',
};

export default function Layout({ children }: { children: ReactNode }) {
	return (
		<html lang='en'>
			<body>{children}</body>
		</html>
	);
}
