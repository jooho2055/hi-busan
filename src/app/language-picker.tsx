'use client';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { languageNames, type Language } from '../data/languages';
import { Icon } from './ui-icon';

export function LanguagePicker({ lang }: { lang: Language }) {
	const router = useRouter(),
		path = usePathname(),
		params = useSearchParams();
	return (
		<label className='language-picker'>
			<Icon name='globe' />
			<span aria-hidden='true'>{languageNames[lang]}</span>
			<Icon name='chevron' />
			<select
				value={lang}
				aria-label={languageNames[lang]}
				onChange={(event) => {
					const query = new URLSearchParams(params.toString());
					const next = event.target.value;
					if (next === 'en') query.delete('lang');
					else query.set('lang', next);
					router.push(query.size ? path + '?' + query : path, {
						scroll: false,
					});
				}}
			>
				{Object.entries(languageNames).map(([id, name]) => (
					<option key={id} lang={id} value={id}>
						{name}
					</option>
				))}
			</select>
		</label>
	);
}
