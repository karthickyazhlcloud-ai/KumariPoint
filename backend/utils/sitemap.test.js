const test = require('node:test');
const assert = require('node:assert/strict');
const { buildSitemap, sitemapHandler } = require('./sitemap');

test('sitemap lists canonical business and discovery pages once', () => {
  const business = { businessName: 'Sun & Moon Cafe', category: 'Food & Drinks', location: 'Nagercoil' };
  const xml = buildSitemap([business, business, { businessName: '', category: 'Food', location: 'Nagercoil' }]);
  assert.match(xml, /<loc>https:\/\/kumaripoint\.com\/food-drinks\/nagercoil\/sun-moon-cafe<\/loc>/);
  assert.equal((xml.match(/<url>/g) || []).length, 5);
  assert.doesNotMatch(xml, /firebase|undefined/);
});

test('sitemap handler fetches only active listings and serves XML', async () => {
  let query;
  const pool = { query: async (...args) => { query = args; return { rows: [{ businessName: 'Test Cafe', category: 'Cafe', location: 'Nagercoil' }] }; } };
  const response = { set() { return this; }, type(value) { this.contentType = value; return this; }, send(value) { this.body = value; return this; } };
  await sitemapHandler(pool)({}, response);
  assert.deepEqual(query[1], ['active']);
  assert.equal(response.contentType, 'application/xml');
  assert.match(response.body, /cafe\/nagercoil\/test-cafe/);
});
