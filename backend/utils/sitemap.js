const SITE_ORIGIN = 'https://kumaripoint.com';

const slug = (value = '') => String(value).toLowerCase().trim()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const escapeXml = (value) => String(value).replace(/[<>&'"]/g, (character) => ({
  '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;',
}[character]));

function buildSitemap(businesses) {
  const urls = new Set([`${SITE_ORIGIN}/`]);
  for (const business of businesses) {
    const category = slug(business.category);
    const location = slug(business.location);
    const name = slug(business.businessName);
    if (!category || !location || !name) continue;
    urls.add(`${SITE_ORIGIN}/${category}`);
    urls.add(`${SITE_ORIGIN}/location/${location}`);
    urls.add(`${SITE_ORIGIN}/${category}/${location}`);
    urls.add(`${SITE_ORIGIN}/${category}/${location}/${name}`);
  }
  const entries = [...urls].map((url) => `<url><loc>${escapeXml(url)}</loc></url>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>\n`;
}

function sitemapHandler(pool) {
  return async (_req, res) => {
    try {
      const result = await pool.query('SELECT "businessName", category, location FROM businesses WHERE status = $1', ['active']);
      res.set('Cache-Control', 'public, max-age=300');
      res.type('application/xml').send(buildSitemap(result.rows));
    } catch (error) {
      console.error('Could not generate sitemap:', error.message);
      res.status(503).type('text/plain').send('Sitemap temporarily unavailable');
    }
  };
}

module.exports = { buildSitemap, sitemapHandler };
