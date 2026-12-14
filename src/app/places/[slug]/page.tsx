import { readLanguage } from '../../../data/languages';
import { notFound } from 'next/navigation';
import { places } from '../../../data/places';
import { Guide } from '../../guide';
export default async function Detail({
	params,
	searchParams,
}: PageProps<'/places/[slug]'>) {
	const { slug } = await params;
	const place = places.find((item) => item.slug === slug);
	if (!place) notFound();
	return <Guide place={place} lang={readLanguage((await searchParams).lang)} />;
}
