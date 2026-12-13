import Image from 'next/image';

export function BrandLogo() {
	return (
		<Image
			className='brand-logo'
			src='/brand/hi-busan-logo.webp'
			alt='Hi Busan'
			width={776}
			height={160}
			unoptimized
		/>
	);
}
