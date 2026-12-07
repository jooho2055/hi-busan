export default function Home() {
	return (
		<main className='relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden px-5 pb-[15svh] text-center'>
			<p className='text-xs font-bold tracking-[0.28em]'>BUSAN · SOUTH KOREA</p>
			<h1 className='my-5 text-[clamp(3.5rem,14vw,10rem)] leading-none font-bold tracking-[-0.075em]'>
				Hi Busan<span className='text-[#ed623c]'>.</span>
			</h1>
			<p className='text-lg' lang='ko'>
				반가워요, 부산!
			</p>
			<svg
				aria-hidden='true'
				className='absolute bottom-0 -z-10 h-[30svh] w-full'
				viewBox='0 0 1200 300'
				preserveAspectRatio='none'
			>
				<path fill='#67d6da' d='M0 60 Q300 170 600 70 T1200 65 V300 H0Z' />
				<path fill='#147ed2' d='M0 140 Q250 45 600 155 T1200 135 V300 H0Z' />
				<path fill='#074ba1' d='M0 190 Q350 300 710 190 T1200 200 V300 H0Z' />
			</svg>
		</main>
	);
}
