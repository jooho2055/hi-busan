import Image from 'next/image';

export function BrandLogo() {
	return (
		<Image
			className='brand-logo'
			src='/brand/hi-busan-lighthouse.webp'
			alt='Hi Busan'
			width={1983}
			height={793}
			unoptimized
		/>
	);
}
