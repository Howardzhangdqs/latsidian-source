#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const postcss = require('postcss');

// Function to resolve @import statements and combine CSS files
function processImports(content, basePath) {
    const importRegex = /@import\s+['"]([^'"]+)['"];?\s*/g;
    let processed = content;
    let imports = [];

    // Extract all imports
    let match;
    while ((match = importRegex.exec(content)) !== null) {
        const importPath = match[1];
        const fullPath = path.resolve(basePath, importPath);

        if (fs.existsSync(fullPath)) {
            const fileContent = fs.readFileSync(fullPath, 'utf8');
            // Recursively process imports in the imported file
            const processedContent = processImports(fileContent, path.dirname(fullPath));
            imports.push(processedContent);
        } else {
            console.warn(`Warning: Could not find imported file: ${fullPath}`);
        }
    }

    // Remove @import statements from original content
    processed = processed.replace(importRegex, '');

    // Combine imports and content
    return imports.join('\n\n') + '\n\n' + processed;
}

// Function to convert a file to base64
function fileToBase64(filePath) {
    try {
        const absolutePath = path.resolve(__dirname, filePath);
        if (!fs.existsSync(absolutePath)) {
            console.warn(`Warning: File not found: ${absolutePath}`);
            return null;
        }

        const fileContent = fs.readFileSync(absolutePath);
        const base64 = fileContent.toString('base64');

        // Get file extension to determine MIME type
        const ext = path.extname(absolutePath).toLowerCase();
        const mimeType = {
            '.woff2': 'font/woff2',
            '.woff': 'font/woff',
            '.ttf': 'font/ttf',
            '.otf': 'font/otf',
            '.eot': 'application/vnd.ms-fontobject',
            '.svg': 'image/svg+xml',
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.gif': 'image/gif',
            '.webp': 'image/webp'
        }[ext] || 'application/octet-stream';

        return `data:${mimeType};base64,${base64}`;
    } catch (error) {
        console.error(`Error converting ${filePath} to base64:`, error);
        return null;
    }
}

// Function to replace all URL references with base64
function convertUrlsToBase64(css, basePath) {
    // Match url() patterns including single and double quotes
    const urlRegex = /url\(\s*['"]?([^'")]+)['"]?\s*\)/g;
    const convertedUrls = new Map();

    return css.replace(urlRegex, (match, urlPath) => {
        // Skip if it's already a data URL
        if (urlPath.startsWith('data:')) {
            return match;
        }

        // Skip external URLs
        if (urlPath.startsWith('http') || urlPath.startsWith('//')) {
            return match;
        }

        // Convert relative path to absolute
        let absolutePath;
        if (path.isAbsolute(urlPath)) {
            absolutePath = urlPath;
        } else {
            absolutePath = path.resolve(basePath, urlPath);
        }

        // Try to find the file in fonts directory if not found
        if (!fs.existsSync(absolutePath)) {
            const fontPath = path.resolve(__dirname, 'fonts', path.basename(urlPath));
            if (fs.existsSync(fontPath)) {
                absolutePath = fontPath;
            }
        }

        // Skip if we've already converted this file
        const urlKey = path.normalize(absolutePath);
        if (convertedUrls.has(urlKey)) {
            const cachedBase64 = convertedUrls.get(urlKey);
            return `url("${cachedBase64}")`;
        }

        // Convert file to base64
        const base64Url = fileToBase64(absolutePath);

        if (base64Url) {
            convertedUrls.set(urlKey, base64Url);
            console.log(`  ✓ Converted: ${urlPath} -> base64 (${base64Url.length} chars)`);
            return `url("${base64Url}")`;
        } else {
            // Keep original URL if conversion failed
            return match;
        }
    });
}

// Main build function
function buildCSS() {
    console.log('Building CSS from src...');

    const entryFile = path.join(__dirname, 'src', 'index.css');

    if (!fs.existsSync(entryFile)) {
        console.error('Error: src/index.css not found!');
        process.exit(1);
    }

    // Read the entry file
    const content = fs.readFileSync(entryFile, 'utf8');

    // Process all imports
    const processedCSS = processImports(content, path.dirname(entryFile));

    // Convert all URLs to base64
    console.log('\nConverting URLs to base64...');
    const cssWithBase64 = convertUrlsToBase64(processedCSS, path.join(__dirname, 'src'));

    // Process CSS with PostCSS to remove comments and format
    postcss([
        require('postcss-discard-comments')({ removeAll: true }),
        require('cssnano')({
            preset: ['default', {
                normalizeWhitespace: false,  // Keep whitespace for readability
                minifySelectors: false,
                minifyParams: false,
                mergeLonghand: false,
                mergeRules: false,
                discardComments: { removeAll: true },
                minifyFontValues: false,
                minifySelectors: false,
                reduceIdents: false,
                zindex: false
            }]
        }),
        require('postcss-prettify')({
            prettier: {
                parser: 'css',
                tabWidth: 2,
                useTabs: false,
                singleQuote: true,
                printWidth: 1000,  // Large value to avoid breaking long lines
                endOfLine: 'lf'
            }
        })
    ])
        .process(cssWithBase64, { from: undefined })
        .then(result => {
            // Write to dist directory
            const distDir = path.join(__dirname, 'dist');
            if (!fs.existsSync(distDir)) {
                fs.mkdirSync(distDir, { recursive: true });
            }

            fs.writeFileSync(path.join(distDir, 'theme.css'), result.css);
            console.log('\n✓ CSS built successfully to dist/theme.css (comments removed, formatted, and URLs converted to base64)');

            // Read manifest.json, update version with timestamp, then copy to dist/
            const manifestPath = path.join(__dirname, 'manifest.json');
            const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

            // Get current timestamp in YYYYMMDDHHMMSS format
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const hours = String(now.getHours()).padStart(2, '0');
            const minutes = String(now.getMinutes()).padStart(2, '0');
            const seconds = String(now.getSeconds()).padStart(2, '0');
            const timestamp = `${year}${month}${day}`;

            // Append timestamp to version number
            manifest.version = `${manifest.version}.${timestamp}`;

            // Write updated manifest to dist/
            fs.writeFileSync(
                path.join(distDir, 'manifest.json'),
                JSON.stringify(manifest, null, 2)
            );
            console.log('✓ manifest.json with timestamp copied to dist/');

        })
        .catch(error => {
            console.error('Error processing CSS:', error);
            process.exit(1);
        });
}

// Run the build
buildCSS();