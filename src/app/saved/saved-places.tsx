'use client';
import { useSyncExternalStore, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { places } from '../../data/places';
import { suffix, type Language } from '../../data/languages';
import { Icon } from '../ui-icon';
import { navigation } from '../navigation';

const key = 'hi-busan-saved-places';
function read() {
	try {
		return localStorage.getItem(key) ?? '';
	} catch {
		return null;
	}
}
function subscribe(update: () => void) {
	window.addEventListener('storage', update);
	window.addEventListener('saved-change', update);
	return () => {
		window.removeEventListener('storage', update);
		window.removeEventListener('saved-change', update);
	};
}
function useSaved() {
	return useSyncExternalStore(subscribe, read, () => undefined);
}
export function SavePlace({
	slug,
	lang,
	iconLabel,
}: {
	slug: string;
	lang: Language;
	iconLabel?: string;
}) {
	const saved = useSaved();
	const [error, setError] = useState(false);
	const selected = saved?.split(',').includes(slug) ?? false;
	function toggle() {
		try {
			const ids = new Set(read()?.split(',').filter(Boolean));
			if (ids.has(slug)) ids.delete(slug);
			else ids.add(slug);
			localStorage.setItem(key, [...ids].join(','));
			window.dispatchEvent(new Event('saved-change'));
			setError(false);
		} catch {
			setError(true);
		}
	}
	return (
		<>
			<button
				className='save-place'
				aria-label={
					iconLabel ? `${navigation[lang][4]} · ${iconLabel}` : undefined
				}
				aria-pressed={selected}
				disabled={saved == null}
				onClick={toggle}
			>
				<Icon name='saved' />
				{!iconLabel && navigation[lang][selected ? 3 : 4]}
			</button>
			{(error || saved === null) && <p role='alert'>{navigation[lang][6]}</p>}
		</>
	);
}
export function SavedPlaces({ lang }: { lang: Language }) {
	const saved = useSaved();
	if (saved === undefined) return null;
	if (saved === null) return <p>{navigation[lang][6]}</p>;
	const ids = new Set(saved.split(','));
	const list = places.filter((p) => ids.has(p.slug));
	if (!list.length)
		return (
			<div className='saved-empty'>
				<Icon name='saved' />
				<p>{navigation[lang][5]}</p>
				<Link href={'/places' + suffix(lang)}>{navigation[lang][1]} →</Link>
			</div>
		);
	return (
		<div>
			{list.map((place) => (
				<div className='saved-row' key={place.slug}>
					<Link href={'/places/' + place.slug + suffix(lang)}>
						<Image
							src={'/places/' + place.slug + '.webp'}
							alt=''
							width={84}
							height={64}
						/>
						{place.title[lang]}
					</Link>
					<SavePlace slug={place.slug} lang={lang} />
				</div>
			))}
		</div>
	);
}
