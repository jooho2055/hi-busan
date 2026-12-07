import js from '@eslint/js';
import next from '@next/eslint-plugin-next';
import ts from 'typescript-eslint';

const config = [
	{ ignores: ['.next/**', 'out/**', 'next-env.d.ts'] },
	js.configs.recommended,
	...ts.configs.recommended,
	{
		files: ['src/**/*.{ts,tsx}'],
		plugins: { '@next/next': next },
		rules: {
			...next.configs.recommended.rules,
			...next.configs['core-web-vitals'].rules,
		},
	},
];
export default config;
