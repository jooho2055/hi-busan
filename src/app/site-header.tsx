import type { ReactNode } from 'react';
import Link from 'next/link';
import { suffix, type Language } from '../data/languages';
import { BrandLogo } from './brand-logo';
import { LanguagePicker } from './language-picker';
import { BottomNav } from './navigation';

export function SiteHeader({
	path,
	lang,
	children,
}: {
	path: string;
	lang: Language;
	children?: ReactNode;
}) {
	return (
		<>
			<div className='site-header'>
				<header>
					<Link href={'/home' + suffix(lang)} className='brand'>
						<BrandLogo />
					</Link>
					<LanguagePicker lang={lang} />
				</header>
				{children}
			</div>
			<BottomNav path={path} lang={lang} />
		</>
	);
}
