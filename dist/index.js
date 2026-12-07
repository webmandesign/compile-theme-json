var fs = require('fs');
var module$1 = require('module');
var path = require('path');

function _interopDefaultLegacy (e) { return e && typeof e === 'object' && 'default' in e ? e : { 'default': e }; }

var fs__default = /*#__PURE__*/_interopDefaultLegacy(fs);
var path__default = /*#__PURE__*/_interopDefaultLegacy(path);

const defaults = {
  path: addTrailingSlash(path__default["default"].resolve('./')),
  dir: 'src/theme-json',
  output: 'theme.json',
  schema: 'https://schemas.wp.org/trunk/theme.json',
  version: 3,
  indentation: '\t'
};

/**
 * WebPack plugin class to create file from sources.
 *
 * @see https://webpack.js.org/contribute/writing-a-plugin/
 */
class CompileThemeJson {
  constructor(options) {
    this.name = 'theme-json-compiler';
    this.options = options;
  }
  apply(compiler) {
    compiler.hooks.done.tap('CompileThemeJson', () => {
      const logger = compiler.getInfrastructureLogger(this.name);
      compileJSON(this.options, logger);
    });
  }
} // /CompileThemeJson

/**
 * Compile Theme JSON from directory structure.
 *
 * @param {object|Array} options       Array or object of config entries.
 * @param {object}       webpackLogger Optional WebPack logger.
 */
function compileJSON(options, webpackLogger = false) {
  const params = {
      ...defaults,
      ...options
    },
    // Exit if required param is missing or path is referencing an outside directory.
    validPaths = validatePaths(params, webpackLogger);
  if (!validPaths) {
    return;
  }

  // Validate the file paths.
  const paths = generatePaths(params);

  // Confirm file paths exists.
  if (fileExists(paths == null ? void 0 : paths.dir) && paths != null && paths.output) {
    console.log(`Compiling JSON from ${paths.dir}`);
    const output = walkDirectory(paths.dir, ''),
      data = {
        $schema: params.schema,
        version: params.version,
        ...output
      };
    try {
      fs__default["default"].writeFileSync(paths.output, JSON.stringify(data, null, params.indentation));
      console.log(`✅ Successfully compiled ${params.output}`);
    } catch (err) {
      console.error(`❌ Error writing output file:`, err.message);
    }
  } else {
    if (webpackLogger) {
      webpackLogger.error('Unable to locate source files. Use the `dir` option to specify the relative path to the config file and the `output` option to specify the output file.');
    }
  }
} // /compileJSON

/**
 * Recursively walk directory and compile JSON files.
 *
 * @param {string} dir     The directory to walk.
 * @param {string} baseDir The base directory.
 * @returns {object}       The compiled JSON object.
 */
function walkDirectory(dir, baseDir = null) {
  if (!baseDir) {
    baseDir = dir;
  }
  let result = {};
  try {
    const relativeDir = baseDir === dir ? '' : dir.replace(path__default["default"].join(baseDir), ''),
      currentDir = relativeDir.split(/[\\/]/).pop(),
      entries = fs__default["default"].readdirSync(dir, {
        withFileTypes: true
      }),
      // Sort entries to process directories first, then files.
      sorted = entries.sort((a, b) => b.isDirectory() - a.isDirectory());
    for (const entry of sorted) {
      const {
          name
        } = entry,
        filePath = path__default["default"].join(dir, name),
        key = name.split('.')[0],
        extension = name.includes('.') ? name.split('.').pop() : null,
        type = entry.isDirectory() ? 'directory' : extension;
      switch (type) {
        case 'directory':
          // Recursively compile sub-directories.
          const subResult = walkDirectory(filePath, baseDir);
          if (relativeDir.includes('blocks')) {
            // If blocks are set, spread them into the current level
            // while allowing block namespace sub-directories.
            result = {
              ...result,
              ...subResult
            };
          } else {
            result[replaceDashes(key)] = subResult;
          }
          break;
        case 'js':
        case 'jsx':
        case 'ts':
        case 'tsx':
        case 'json':
          try {
            const content = 'json' === type ? JSON.parse(fs__default["default"].readFileSync(filePath, 'utf-8')) : importUncached(filePath);
            if (key.startsWith('_')) {
              // If file name (key) starts with `_`, spread it into the current level.
              result = {
                ...result,
                ...content
              };
            } else {
              if (relativeDir.includes('blocks') && 'blocks' !== currentDir) {
                // Build the correct reference for blocks.
                result[currentDir + '/' + key] = content;
              } else {
                result[replaceDashes(key)] = content;
              }
            }
          } catch (err) {
            console.error(`Error reading/parsing ${filePath}:`, err.message);
          }
          break;
        default:
          console.warn(`Unsupported file type: ${name}`);
          break;
      }
    }
  } catch (err) {
    console.error(`Error reading directory ${dir}:`, err.message);
  }
  return result;
} // /walkDirectory

/**
 * Add trailing slash to a string if not present.
 *
 * The regex /\/?$/ matches an optional (zero or one) trailing slash
 * at the end of the string ($ anchor) and replaces it with a single slash.
 *
 * @param {string} str The string to modify.
 * @returns {string}   The modified string.
 */
function addTrailingSlash(str) {
  return str.replace(/\/?$/, '/');
} // /addTrailingSlash

/**
 * Replace double dashes with slashes in a string.
 *
 * @param {string} name The string to modify.
 * @returns {string} The modified string.
 */
function replaceDashes(name) {
  return name.replace(/--/g, '/');
} // /replaceDashes

/**
 * Check if a file exists.
 *
 * @param {string} path The file and/or directory path to check.
 * @return {boolean}
 */
function fileExists(path) {
  return fs__default["default"].existsSync(path);
} // /fileExists

/**
 * Validate the paths do not contain `./`.
 *
 * @param {object} options WebPack config options.
 * @return {object}        Modified file and out parameters.
 */
function generatePaths(params) {
  let {
    dir,
    output,
    path
  } = params;

  // Validate the `dir` path:
  // Remove `//`, from string.
  dir = dir.replace(/\/\//g, '/');
  // Remove leading `.` from string.
  dir = '.' === dir.charAt(0) ? dir.substring(1) : dir;
  // Remove leading `/` from string.
  dir = dir.startsWith('/') ? dir.substring(1) : dir;

  // Validate the `output` path:
  // Remove // from string.
  output = output.replace(/\/\//g, '/');
  // Remove leading `.` from string.
  output = '.' === output.charAt(0) ? output.substring(1) : output;
  // Remove leading `/` from string.
  output = output.startsWith('/') ? output.substring(1) : output;
  return {
    dir: path + dir,
    output: path + output
  };
} // /generatePaths

/**
 * Validate paths to file and out parameters do not try to back out of the current .
 *
 * @param {object} options       WebPack config options.
 * @param {object} webpackLogger Optional WebPack logger.
 * @return {boolean}             True if paths are valid.
 */
function validatePaths(params, webpackLogger = false) {
  const {
    path,
    dir,
    output
  } = params;

  // Exit if any required parameter is empty or missing.
  if (!path || !dir || !output) {
    const missing = 'Missing required parameters to generate theme.json file.';
    if (webpackLogger) {
      webpackLogger.error(missing);
    } else {
      console.warn(missing);
    }
    return false;
  }

  // Exit if any path is outside current directory.
  if (dir.includes('../') || output.includes('../')) {
    const msg = 'The directory paths cannot reference a directory outside of the current working directory.';
    if (webpackLogger) {
      webpackLogger.error(msg);
    } else {
      console.warn(msg);
    }
    return false;
  }
  return true;
} // /validatePaths

/**
 * Load a module using require (works for CommonJS modules).
 *
 * @param {string} filePath The file path to require.
 */
function importUncached(filePath) {
  try {
    const require$1 = module$1.createRequire((typeof document === 'undefined' ? new (require('u' + 'rl').URL)('file:' + __filename).href : (document.currentScript && document.currentScript.tagName.toUpperCase() === 'SCRIPT' && document.currentScript.src || new URL('index.js', document.baseURI).href))),
      resolvedPath = path__default["default"].resolve(filePath);

    // Clear from cache
    delete require$1.cache[resolvedPath];

    // Use require directly
    const result = require$1(resolvedPath);
    return result;
  } catch (err) {
    console.error(`Error loading ${filePath}:`, err.message);
    console.error('Stack:', err.stack);
    return {};
  }
} // /importUncached

exports.CompileThemeJson = CompileThemeJson;
exports.compileJSON = compileJSON;
//# sourceMappingURL=index.js.map
