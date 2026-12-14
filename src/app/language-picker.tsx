'use client';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { languageNames, type Language } from '../data/languages';
export function LanguagePicker({ lang }: { lang: Language }) {
	const router = useRouter(),
		path = usePathname(),
		params = useSearchParams();
	return (
		<select
			className='language-picker'
			value={lang}
			aria-label={languageNames[lang]}
			onChange={(event) => {
				const query = new URLSearchParams(params.toString());
				const next = event.target.value;
				if (next === 'en') query.delete('lang');
				else query.set('lang', next);
				router.push(query.size ? path + '?' + query : path, { scroll: false });
			}}
		>
			{Object.entries(languageNames).map(([id, name]) => (
				<option key={id} lang={id} value={id}>
					{name}
				</option>
			))}
		</select>
	);
}
