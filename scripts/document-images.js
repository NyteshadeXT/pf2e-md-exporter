/** Queue portraits and optionally concrete prototype-token images. Folder names are not
 * evidence that an image is a placeholder: custom modules also use icons/.
 * Return the portrait link by default, or token link when explicitly included.
 */
export function exportDocumentImages(doc, enabled, addImage, warn = console.warn, mappedArt, includeTokens = false) {
    if (!enabled) return undefined;
    const portraitSource = mappedArt?.img ?? doc.img;
    const tokenSource = includeTokens ? mappedArt?.prototypeToken?.texture?.src ?? doc.prototypeToken?.texture?.src : '';
    const portrait = typeof portraitSource === 'string' ? portraitSource : '';
    const token = typeof tokenSource === 'string' ? tokenSource : '';
    const links = new Map();
    for (const path of new Set([portrait, token].filter(Boolean))) {
        if (path.includes('*')) {
            warn(`Wildcard image requires a concrete file and was skipped: ${path}`);
            continue;
        }
        links.set(path, addImage(path));
    }
    const placeholder = path => /(?:\/default-icons\/npc\.svg|(?:^|\/)icons\/svg\/mystery-man\.svg)(?:[?#].*)?$/.test(path);
    if (links.has(token) && !placeholder(token)) return links.get(token);
    return links.get(portrait) ?? links.get(token);
}

/** Keep download URLs separate from extractable filenames and Markdown links. */
export function imageArchivePath(source) {
    if (typeof source !== 'string' || !source.trim()) return '';
    let path = source;
    if (/^https?:\/\//i.test(source)) {
        try {
            const url = new URL(source);
            path = `remote/${url.host}${url.pathname}`;
        } catch { return ''; }
    }
    return path.split('/').filter(Boolean).map(part => {
        try { part = decodeURIComponent(part); } catch { /* Preserve malformed escapes. */ }
        return part === '.' || part === '..' ? '_' : part.replace(/[<>:"/\\|?*\x00-\x1f]/g, '_');
    }).join('/');
}
