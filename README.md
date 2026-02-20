# LaTeX Theme for Obsidian

A clean LaTeX-style theme for Obsidian based on [LaTeX.css](https://latex.vercel.app/).

## Features

- **LaTeX-inspired Design**: Clean, academic look inspired by LaTeX documents
- **Multiple Font Options**:
  - Latin Modern (default)
  - Libertinus
  - Times New Roman
  - SimKai (楷体)
- **Text Justification**: Optional text justification for LaTeX-like appearance
- **Paragraph Indentation**: Configurable paragraph indentation
- **Light & Dark Mode**: Full support for both light and dark themes
- **Embedded Fonts**: All fonts are embedded for offline use

## Installation

1. Download the latest release from the [Releases](https://github.com/yourusername/obsidian-latex-theme/releases) page
2. Extract the zip file to your Obsidian vault's themes directory
3. Enable the theme in Obsidian Settings > Appearance > Themes

## Development

### Build Requirements

- [pnpm](https://pnpm.io/) package manager

## Project Structure

```
src/
├── components/          # UI component styles
│   ├── base.css         # Base body styles
│   ├── headings.css     # H1-H6 heading styles
│   ├── text.css         # Text and link styles
│   ├── code.css         # Code blocks and inline code
│   ├── blockquote.css   # Blockquote styling
│   ├── lists.css        # List styles
│   ├── tables.css       # Table styling
│   └── latex-elements.css # LaTeX-specific elements
├── fonts/               # Font face definitions
│   ├── latin-modern.css # Latin Modern font
│   ├── libertinus.css   # Libertinus font
│   └── additional.css   # Times New Roman, SimSun, etc.
├── layouts/             # Layout-specific styles
│   ├── preview.css      # Preview view layout
│   └── source.css       # Source mode layout
├── themes/              # Theme-specific styles
│   ├── scrollbar.css    # Custom scrollbar
│   └── print.css        # Print media queries
├── variables/           # CSS variables
│   ├── light.css        # Light theme variables
│   ├── dark.css         # Dark theme variables
│   └── typography.css   # Font and typography variables
└── index.css            # Main entry file
```

## Development

### Build Requirements

- [pnpm](https://pnpm.io/) package manager

### Build Steps

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Build from source (modular):
   ```bash
   pnpm run build:src
   ```
   This combines all CSS files from the `src/` directory.

3. Build with embedded fonts (recommended):
   ```bash
   pnpm run build:embedded
   ```
   This embeds all font files directly into the CSS using base64 encoding.

4. Production build with embedded fonts:
   ```bash
   pnpm run build:prod
   ```
   This will:
   - Combine all CSS files from src/
   - Embed all fonts as base64 in the CSS file
   - Copy manifest.json and README.md

The compiled theme will be in the `dist` directory with a single `theme.css` file containing all embedded fonts.

### Watch Mode

To automatically rebuild when files change:
```bash
   pnpm run dev
```

### Clean Build Directory

```bash
   pnpm run clean
```

### Note on Font Embedding

According to Obsidian's official documentation, all assets (fonts, icons, images) must be embedded directly in the CSS file using data URLs. This theme automatically handles this by converting all font files to base64 and embedding them in the CSS, ensuring the theme works perfectly offline without any external dependencies.

## Customization

The theme includes many customizable options in Obsidian's Settings:

- Font family selection
- Theme mode (light/dark)
- Text justification
- Paragraph indentation
- Line height
- Font size

## LaTeX Elements

The theme supports LaTeX-like elements:

- **Theorem**: `> [!theorem] Content`
- **Lemma**: `> [!lemma] Content`
- **Definition**: `> [!definition] Content`
- **Proof**: `> [!proof] Content`
- **Abstract**: Use `.abstract` class
- **Author**: Use `.author` class

## Credits

- Based on [LaTeX.css](https://github.com/vincentdoerig/latex-css) by Vincent Doerig
- Inspired by [Typomagical](https://github.com/hungsu/Typomagical) theme

## License

MIT License - see [LICENSE](LICENSE) file for details.