const icons = {
	next: 'm9 5 7 7-7 7',
	sliders:
		'M3 6h10m4 0h4M3 12h4m4 0h10M3 18h12m4 0h2M17 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM11 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM19 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
	lighthouse:
		'M4 21c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0 3 1.5 4.5 0M7 19l2-10h6l2 10M9 9V5h6v4M8 5l4-3 4 3M12 13v2m6-9 3-1m-3 4 3 1',
	food: 'M3 12h18a9 9 0 1 1-18 0Zm6 9h6M4 12c.5-2 3-4 6-3m2 3L21 3m-6 9 8-7',
	coffee: 'M3 10h14v4a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6Zm14 1h2a2.5 2.5 0 0 1 0 5h-2M2 22h18M7 7c-2-2 2-3 0-5m5 5c-2-2 2-3 0-5',
	bus: 'M5 18V6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1ZM5 8h14M5 14h14M7 19v2m10-2v2M3 8v4m18-4v4M8 16.5h.01m7.99 0h.01',
	globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M4 6.5h16M4 17.5h16M12 2C6 7 6 17 12 22C18 17 18 7 12 2Z',
	chevron: 'm5 9 7 7 7-7',
	arrow: 'M3 12h18m-8-8 8 8-8 8',
	home: 'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
	explore: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
	map: 'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2ZM9 3v15m6-12v15',
	saved: 'M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-5Z',
};
export function Icon({ name }: { name: keyof typeof icons }) {
	return (
		<svg
			width='23'
			height='23'
			viewBox='0 0 24 24'
			fill='none'
			stroke='currentColor'
			strokeWidth='1.85'
			strokeLinejoin='round'
			strokeLinecap='round'
			aria-hidden='true'
		>
			<path d={icons[name]} />
		</svg>
	);
}
