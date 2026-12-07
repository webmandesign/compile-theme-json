/**
 * Theme.JSON file compiler.
 */

const
	{ compileJSON } = require( 'compile-theme-json' ),
	{ argv }        = require( 'node:process' ),
	param           = argv[2] ?? '';

compileJSON( {
	schema      : 'https://schemas.wp.org/trunk/theme.json',
	version     : 3,
	indentation : ( '--min' === param ) ? ( 0 ) : ( '\t' ),
	dir         : 'includes/json/theme',
} );
