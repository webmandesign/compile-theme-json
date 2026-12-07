# Compile Theme JSON

_**Compile Theme JSON** is a fork of [`theme-json-compiler`](https://github.com/dcooney/theme-json-compiler) created by Darren Cooney and licensed under MIT._

Build WordPress [`theme.json`](https://developer.wordpress.org/block-editor/how-to-guides/themes/global-settings-and-styles/) by organizing your configuration files in a logical directory structure. The **Compile Theme JSON** recursively merges JSON and JavaScript files into a single `theme.json` file.


## What It Does

This tool takes a structured directory of JavaScript or JSON files and compiles them into a single, unified `theme.json` file. Instead of maintaining one large JSON file, you can organize your theme configuration across multiple smaller files for better maintainability.

**Key Features:**

- 🗂️ Organize theme configuration in a logical directory structure.
- 📦 Automatically compiles multiple JS/JSON files into a single `theme.json`.
- 🔄 Recursively processes all sub-directories.
- 💾 Use JavaScript to leverage variables, functions, and dynamic values instead of static JSON.
- ⚙️ Works as a standalone Node.js script or as a WebPack plugin.


## Installation & Setup

(In the examples below we presume your `theme.json` source files are stored in `my-theme/includes/json/theme` folder within your WordPress theme.)

1. Install the NPM package:
```console
npm install https://github.com/webmandesign/compile-theme-json
```
or:
```console
npm install https://github.com/webmandesign/compile-theme-json --allow-git=all
```

2. Create JavaScript compiler file:
```js
// my-theme/includes/json/theme/theme.json.js
const
	{ compileJSON } = require( '@webmandesign/compile-theme-json' ),
	{ argv }        = require( 'node:process' ),
	param           = argv[2] ?? '';

compileJSON( {
	schema      : 'https://schemas.wp.org/trunk/theme.json',
	version     : 3,
	indentation : ( '--min' === param ) ? ( 0 ) : ( '\t' ),
	dir         : 'includes/json/theme',
} );
```

3. Set up `scripts` in your `package.json` file:
```json
// my-theme/package.json
{
	...
	"scripts": {
		"build:json": "node includes/json/theme.json.js",
		"build:json.min": "node includes/json/theme.json.js --min"
	},
	...
}
```

4. In terminal window run one of the commands set in `package.json`:
```console
npm run build:json.min
```


## Source Files

Organize your `theme.json` source files like this:

```
my-theme/includes/json/theme/
├── settings/
│   ├── _index.js # Spreads into parent level
│   ├── layout.js
│   └── color/
│       ├── _index.js
│       └── palette.js
└── styles/
    └── color.js
    └── typography.js
    └── blocks/
        └── core/
            └── cover.js
            └── group.js
            └── paragraph.js
```

The compiler supports **JavaScript** and **JSON** files (`.json`, `.js`, `ts`).
JavaScript files allows you to use dynamic values, import external configs, or leverage JavaScript logic in your theme configuration, or simply provide code comments.

Example of a partial source JavaScript file content:

```js
// my-theme/includes/json/theme/styles/color.js
module.exports = {
	background : "var(--wp--preset--color--base)",
	text       : "var(--wp--preset--color--contrast)",
};
```

**Note**: JavaScript files must export a valid object using `module.exports`.


## File Naming Rules

- **Regular files** (e.g., `color.js`): Becomes a key with that name (minus `.js`).
- **Underscore files** (e.g., `_index.js`): Properties are spread into the parent object level.
- **Directories**: Become nested keys in the output structure.
- **`blocks` Sub-directories**: Become block namespace, not nested keys.


## Configuration

| Option        | Description                                  | Default                                   | Type     |
|---------------|----------------------------------------------|-------------------------------------------|----------|
| `dir`         | The relative directory path of source files. | `src/theme-json`                          | `string` |
| `output`      | The output filename.                         | `theme.json`                              | `string` |
| `schema`      | The schema URL.                              | `https://schemas.wp.org/trunk/theme.json` | `string` |
| `version`     | The schema version.                          | `3`                                       | `number` |
| `indentation` | The output file indentation.                 | `\t`                                      | `string` |
