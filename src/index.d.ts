export interface CompileThemeJsonOptions {
	path?: string;
	dir?: string;
	output?: string;
	schema?: string;
	version?: number;
	indentation?: string;
}

export class CompileThemeJson {
	constructor( options?: CompileThemeJsonOptions );
	apply( compiler: any ): void;
}

export function compileJSON(
	options?: CompileThemeJsonOptions,
	webpackLogger?: any
): void;
