const fs = require('fs');
const path = require('path');
const { marked } = require('marked');

const contentDir = './content';
const srcDir = './src';
const distDir = './dist';

// Start from an empty dist so removed pages and files never linger
fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

// Read template
const template = fs.readFileSync(path.join(srcDir, 'template.html'), 'utf-8');

// Copy CSS and JS to dist
fs.copyFileSync(path.join(srcDir, 'style.css'), path.join(distDir, 'style.css'));
fs.copyFileSync(path.join(srcDir, 'trainer.js'), path.join(distDir, 'trainer.js'));

// Copy profile photo
fs.copyFileSync('./profile.jpeg', path.join(distDir, 'profile.jpeg'));

// Copy CNAME file for custom domain
const cnameContent = 'lohpaul.me';
fs.writeFileSync(path.join(distDir, 'CNAME'), cnameContent);

// Parse front matter and content
function parseMd(content) {
    const frontMatterRegex = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;
    const match = content.match(frontMatterRegex);

    if (match) {
        const frontMatter = {};
        const frontMatterContent = match[1];
        const markdownContent = match[2];

        // Simple YAML parsing
        frontMatterContent.split('\n').forEach(line => {
            if (line.includes(':')) {
                const [key, ...valueParts] = line.split(':');
                const value = valueParts.join(':').trim();

                if (key.trim() === 'navigation') {
                    // Parse navigation array
                    frontMatter[key.trim()] = value.replace(/[\[\]]/g, '').split(',').map(s => s.trim());
                } else if (key.trim() === 'social') {
                    frontMatter.social = {};
                } else if (line.startsWith('  ') && frontMatter.social) {
                    // Parse social links
                    const colonIndex = line.trim().indexOf(':');
                    if (colonIndex > 0) {
                        const socialKey = line.trim().substring(0, colonIndex);
                        const socialValue = line.trim().substring(colonIndex + 1);
                        frontMatter.social[socialKey.trim()] = socialValue.trim();
                    }
                } else {
                    frontMatter[key.trim()] = value;
                }
            }
        });

        return {
            frontMatter,
            content: markdownContent
        };
    }

    return {
        frontMatter: {},
        content
    };
}

// Generate navigation HTML
function generateNavigation(pages, currentPage) {
    return pages.map(page => {
        const isHome = page === 'home';
        const href = isHome ? 'index.html' : `${page}.html`;
        const text = isHome ? 'home' : page;
        return `<a href="${href}">${text}</a>`;
    }).join('');
}

// Generate sidebar HTML
function generateSidebar(pages, currentPage, social, content) {
    let sidebar = '';


    // Navigation section
    const navigationLinks = pages.map(page => {
        const isHome = page === 'home';
        const href = isHome ? 'index.html' : `${page}.html`;
        const text = isHome ? 'home' : page;
        return `<li><a href="${href}">${text}</a></li>`;
    }).join('');

    // Only show page links when there is more than one page to move between
    if (pages.length > 1) {
        sidebar += `
        <div class="sidebar-section">
            <ul class="sidebar-links">
                ${navigationLinks}
            </ul>
        </div>`;
    }

    // Jump-to section, built from the page's <h2 id="..."> headings
    const headings = [...content.matchAll(/<h2 id="([^"]+)">([^<]+)<\/h2>/g)];
    if (headings.length > 1) {
        const jumpToLinks = headings
            .map(([, id, text]) => `<li><a href="#${id}">${text}</a></li>`)
            .join('');

        sidebar += `
        <div class="sidebar-section">
            <h3>Jump to</h3>
            <ul class="sidebar-links">
                ${jumpToLinks}
            </ul>
        </div>`;
    }

    // Contact section
    if (social) {
        const socialLinks = [];

        if (social.email) socialLinks.push(`<li><a href="mailto:${social.email}">email</a></li>`);

        if (social.linkedin) {
            const linkedinUrl = social.linkedin.startsWith('http') ? social.linkedin : `https://linkedin.com/in/${social.linkedin}`;
            socialLinks.push(`<li><a href="${linkedinUrl}">linkedin</a></li>`);
        }

        if (social.github) {
            const githubUrl = social.github.startsWith('http') ? social.github : `https://github.com/${social.github.replace('github.com/', '')}`;
            socialLinks.push(`<li><a href="${githubUrl}">github</a></li>`);
        }

        if (social.twitter) {
            const twitterUrl = social.twitter.startsWith('http') ? social.twitter : `https://twitter.com/${social.twitter}`;
            socialLinks.push(`<li><a href="${twitterUrl}">twitter</a></li>`);
        }

        if (socialLinks.length > 0) {
            sidebar += `
        <div class="sidebar-section">
            <h3>Contact</h3>
            <ul class="sidebar-links">
                ${socialLinks.join('')}
            </ul>
        </div>`;
        }
    }

    return sidebar;
}

// Main build function
async function build() {
    // Process markdown files
    const markdownFiles = fs.readdirSync(contentDir).filter(file => file.endsWith('.md'));

    // First pass: collect all social links from about.md
    let globalSocial = {};
    const aboutFile = markdownFiles.find(file => file === 'about.md');
    if (aboutFile) {
        const aboutContent = fs.readFileSync(path.join(contentDir, aboutFile), 'utf-8');
        const { frontMatter } = parseMd(aboutContent);
        globalSocial = frontMatter.social || {};
    }

    markdownFiles.forEach(file => {
        const filePath = path.join(contentDir, file);
        const fileContent = fs.readFileSync(filePath, 'utf-8');
        const { frontMatter, content } = parseMd(fileContent);

        // Convert markdown to HTML
        const htmlContent = marked(content);

        // Get current page name
        const currentPage = path.basename(file, '.md');

        // Generate sidebar
        const sidebar = frontMatter.navigation ?
            generateSidebar(frontMatter.navigation, currentPage, globalSocial, content) : '';

        // Replace placeholders in template
        let html = template
            .replace('{{title}}', frontMatter.title || 'Personal Website')
            .replace('{{description}}', frontMatter.description || '')
            .replace('{{sidebar}}', sidebar)
            .replace('{{content}}', htmlContent);

        // Pages without navigation get a plain single-column layout
        if (!sidebar) {
            html = html
                .replace(/\s*<aside class="sidebar">[\s\S]*?<\/aside>/, '')
                .replace(/\s*<script src="trainer.js"><\/script>/, '')
                .replace('<body>', '<body class="no-sidebar">');
        }

        // Determine output filename
        const outputName = file === 'about.md' ? 'index.html' : file.replace('.md', '.html');
        const outputPath = path.join(distDir, outputName);

        fs.writeFileSync(outputPath, html);
        console.log(`Generated: ${outputName}`);
    });

    console.log('Build complete!');
}

// Run build
build().catch(error => {
    console.error('Build failed:', error);
    process.exit(1);
});