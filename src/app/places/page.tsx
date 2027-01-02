import { readLanguage } from '../../data/languages';
import { Guide } from '../guide';
export default async function Places({ searchParams }: PageProps<'/places'>) {
	const { lang, view, area, q } = await searchParams;
	return (
		<Guide
			lang={readLanguage(lang)}
			view={typeof view === 'string' ? view : undefined}
			area={typeof area === 'string' ? area : undefined}
			query={typeof q === 'string' ? q.trim() : undefined}
		/>
	);
}
