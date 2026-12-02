import { Marked, type Tokens } from 'marked';

export function withBase(path: string = ''): string {
  if (!path) {
    return '';
  }

  if (/^(?:https?:|\/\/|mailto:|#)/i.test(path)) {
    return path;
  }

  const rawBase = import.meta.env.BASE_URL || '/';
  const cleanBase = rawBase.replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;

  if (!cleanBase) {
    return cleanPath;
  }

  // Avoid double prefixing
  if (cleanPath === cleanBase || cleanPath.startsWith(`${cleanBase}/`)) {
    return cleanPath;
  }

  if (cleanPath === '/') {
    return `${cleanBase}/`;
  }

  return `${cleanBase}${cleanPath}`;
}

export function rewriteHtmlSubpaths(html: string): string {
  if (!html) return '';
  const rawBase = import.meta.env.BASE_URL || '/';
  const cleanBase = rawBase.replace(/\/+$/, '');
  if (!cleanBase) {
    return html;
  }

  const cleanBaseNoLeadingSlash = cleanBase.replace(/^\//, '');

  return html.replace(/(src|href)=["']\/([^"']+)["']/g, (match, attr, targetPath) => {
    if (targetPath.startsWith(cleanBaseNoLeadingSlash)) {
      return match;
    }
    return `${attr}="${cleanBase}/${targetPath}"`;
  });
}

export function createMarkedInstance(): Marked {
  const instance = new Marked();
  instance.use({
    renderer: {
      image(token: Tokens.Image): string {
        const resolvedHref = withBase(token.href);
        const titleAttr = token.title ? ` title="${token.title}"` : '';
        const altAttr = token.text ? ` alt="${token.text}"` : ' alt=""';
        return `<img src="${resolvedHref}"${altAttr}${titleAttr} loading="lazy" class="rounded-xl border border-stone-800 max-w-full h-auto my-6" />`;
      },
    },
  });
  return instance;
}
