'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { places } from '../../data/places';
import { copy, suffix, type Language } from '../../data/languages';
export function Picks({ lang }: { lang: Language }) {
	const track = useRef<HTMLDivElement>(null);
	function stride(el: HTMLDivElement) {
		return (
			(el.children[1] as HTMLElement).offsetLeft -
			(el.children[0] as HTMLElement).offsetLeft
		);
	}
	useEffect(() => {
		const el = track.current;
		if (!el) return;
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
		let timer: number;
		let touching = false;
		function schedule() {
			window.clearTimeout(timer);
			if (
				!el ||
				touching ||
				document.hidden ||
				motion.matches ||
				el.matches(':focus-within')
			)
				return;
			timer = window.setTimeout(() => {
				const width = stride(el);
				const next = (Math.round(el.scrollLeft / width) + 1) % places.length;
				el.scrollTo({
					left: next * width,
					behavior: next === 0 ? 'instant' : 'smooth',
				});
				schedule();
			}, 5000);
		}
		function touchStart() {
			touching = true;
			schedule();
		}
		function touchEnd(event: TouchEvent) {
			touching = event.touches.length > 0;
			schedule();
		}
		el.addEventListener('touchstart', touchStart, { passive: true });
		el.addEventListener('touchend', touchEnd);
		el.addEventListener('touchcancel', touchEnd);
		el.addEventListener('scroll', schedule, { passive: true });
		el.addEventListener('focusin', schedule);
		el.addEventListener('focusout', scheduleAfterFocus);
		function scheduleAfterFocus() {
			window.clearTimeout(timer);
			timer = window.setTimeout(schedule, 0);
		}
		document.addEventListener('visibilitychange', schedule);
		motion.addEventListener('change', schedule);
		schedule();
		return () => {
			window.clearTimeout(timer);
			el.removeEventListener('touchstart', touchStart);
			el.removeEventListener('touchend', touchEnd);
			el.removeEventListener('touchcancel', touchEnd);
			el.removeEventListener('scroll', schedule);
			el.removeEventListener('focusin', schedule);
			el.removeEventListener('focusout', scheduleAfterFocus);
			document.removeEventListener('visibilitychange', schedule);
			motion.removeEventListener('change', schedule);
		};
	}, []);
	return (
		<section aria-label={copy[lang].first}>
			<h1 className='picks-heading'>{copy[lang].first}</h1>
			<div className='picks' ref={track}>
				{places.map((place) => (
					<Link
						className='pick'
						key={place.slug}
						href={'/places/' + place.slug + suffix(lang)}
					>
						<Image
							src={'/places/' + place.featured + '.webp'}
							alt=''
							width={451}
							height={250}
						/>
						<span>{place.headline[lang]}</span>
					</Link>
				))}
			</div>
		</section>
	);
}
