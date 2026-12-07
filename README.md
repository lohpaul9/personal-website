# Personal Website

A minimalist personal website inspired by [Max Mynter's design](https://www.maxmynter.com/pages/about).

## Quick Start

```bash
npm install
npm run dev    # Build and serve at http://localhost:3000
```

## Content Management

Edit the markdown files in the `content/` directory to update your website:

### `content/about.md` (Landing Page)
Your main about page that serves as the homepage. Edit the front matter to configure:
- Navigation links
- Social media links
- Page title and description

### `content/work.md`
Your projects and professional experience.

## File Structure

```
content/           # Markdown content files
├── about.md       # Landing page (becomes index.html)
└── work.md        # Work/projects page

src/               # Source templates and styles
├── template.html  # HTML template
└── style.css      # Minimalist CSS styling

dist/              # Generated static site
├── index.html     # Generated from about.md
├── work.html      # Generated from work.md
└── style.css      # Copied from src/
```

## Editing Content

Each markdown file has front matter (YAML) at the top:

```yaml
---
title: Page Title
description: Page description for SEO
navigation: [home, work]
social:
  email: your.email@example.com
  github: yourusername
  linkedin: yourusername
  twitter: yourusername
---

# Your content starts here
```

### Navigation
The `navigation` array controls which pages appear in the nav. Use:
- `home` for the landing page
- `work` for work.html

### Social Links
Add your social profiles in the `social` section. Supported platforms:
- `email` - Creates mailto: link
- `github` - Links to github.com/yourusername
- `linkedin` - Links to linkedin.com/in/yourusername
- `twitter` - Links to twitter.com/yourusername

## Deployment

The `dist/` folder contains your static site. Deploy it to any static hosting service:

- **Netlify**: Drag and drop the `dist` folder
- **Vercel**: Deploy the `dist` folder
- **GitHub Pages**: Automatically deployed via GitHub Actions to gh-pages branch
- **Any static host**: Upload the `dist` folder contents

## Development Workflow

1. **Start the server once:**
   ```bash
   npm run dev
   ```
   This builds the site and starts serving at http://localhost:3000

2. **Make changes to markdown files** in the `content/` directory

3. **Rebuild when you make changes:**
   ```bash
   npm run build
   ```
   Then refresh your browser to see updates

## Commands

```bash
npm run build      # Build the static site
npm run serve      # Just serve the dist folder
npm run dev        # Build and serve locally
```