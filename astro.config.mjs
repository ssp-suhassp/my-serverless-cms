import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

const siteUrl = process.env.SITE_URL || 'http://localhost:4321';
let basePath = process.env.BASE_PATH || '/';

// Normalize Windows MSYS Git bash path conversion if environment variable was translated
if (/^[A-Za-z]:[/\\]/.test(basePath)) {
  const match = basePath.match(/[/\\]Git([/\\][^/\\]+.*)$/i);
  if (match) {
    basePath = match[1].replace(/\\/g, '/');
  }
}

if (!basePath.startsWith('/')) {
  basePath = `/${basePath}`;
}

const cleanBase = basePath.replace(/\/+$/, '');

function remarkPrefixUploads() {
  return (tree) => {
    if (!cleanBase || cleanBase === '/') return;
    const visit = (node) => {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'image' && typeof node.url === 'string') {
        if (node.url.startsWith('/uploads/') && !node.url.startsWith(`${cleanBase}/`)) {
          node.url = `${cleanBase}${node.url}`;
        }
      }
      if (Array.isArray(node.children)) {
        node.children.forEach(visit);
      }
    };
    visit(tree);
  };
}

function rehypePrefixUploads() {
  return (tree) => {
    if (!cleanBase || cleanBase === '/') return;
    const visit = (node) => {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'element' && node.tagName === 'img' && node.properties?.src) {
        const src = String(node.properties.src);
        if (src.startsWith('/uploads/') && !src.startsWith(`${cleanBase}/`)) {
          node.properties.src = `${cleanBase}${src}`;
        }
      }
      if (Array.isArray(node.children)) {
        node.children.forEach(visit);
      }
    };
    visit(tree);
  };
}

export default defineConfig({
  site: siteUrl,
  base: basePath,
  output: 'static',
  markdown: {
    remarkPlugins: [remarkPrefixUploads],
    rehypePlugins: [rehypePrefixUploads],
  },
  integrations: [tailwind()],
});
