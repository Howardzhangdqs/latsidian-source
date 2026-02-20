const fs = require('fs');
const path = require('path');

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

module.exports = { convertUrlsToBase64 };