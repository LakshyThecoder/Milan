/**
 * Playwright-powered web scraper.
 * Handles SPAs, JS-rendered pages, anti-bot evasion basics.
 * Falls back to fetch+cheerio for simple pages.
 */
import { chromium } from 'playwright';
import * as cheerio from 'cheerio';

let _browser = null;

async function getBrowser() {
  if (!_browser || !_browser.isConnected()) {
    _browser = await chromium.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-blink-features=AutomationControlled',
        '--disable-features=IsolateOrigins,site-per-process',
        '--user-agent=Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      ],
    });
  }
  return _browser;
}

/**
 * Full deep scrape of a URL — returns structured data.
 */
export async function deepScrape(url, options = {}) {
  const { timeout = 15000, waitFor = 'domcontentloaded', screenshot = false } = options;

  try {
    const browser = await getBrowser();
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36',
      extraHTTPHeaders: {
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });

    const page = await ctx.newPage();

    /* Block heavy assets to speed up scraping */
    await page.route('**/*.{png,jpg,jpeg,gif,webp,svg,ico,woff,woff2,ttf,eot,mp4,mp3}', r => r.abort());

    await page.goto(url, { waitUntil: waitFor, timeout });

    /* Wait for meaningful content */
    await page.waitForTimeout(1200);

    const data = await page.evaluate(() => {
      const getText = (sel) => document.querySelector(sel)?.innerText?.trim() || '';
      const getAllText = (sel) => [...document.querySelectorAll(sel)].map(el => el.innerText?.trim()).filter(Boolean);
      const getMeta = (name) =>
        document.querySelector(`meta[name="${name}"]`)?.content ||
        document.querySelector(`meta[property="${name}"]`)?.content || '';

      return {
        title:       document.title,
        description: getMeta('description') || getMeta('og:description'),
        ogTitle:     getMeta('og:title'),
        ogImage:     getMeta('og:image'),
        canonical:   document.querySelector('link[rel="canonical"]')?.href || '',
        h1s:         getAllText('h1').slice(0, 5),
        h2s:         getAllText('h2').slice(0, 10),
        navLinks:    [...document.querySelectorAll('nav a')].map(a => ({ text: a.innerText?.trim(), href: a.href })).filter(a => a.text).slice(0, 20),
        ctaButtons:  [...document.querySelectorAll('a[href*="signup"], a[href*="register"], a[href*="trial"], a[href*="demo"], button')].map(el => el.innerText?.trim()).filter(Boolean).slice(0, 10),
        pricing:     !!document.querySelector('[href*="pricing"], [href*="plans"]'),
        blogLinks:   [...document.querySelectorAll('a[href*="blog"], a[href*="/posts/"]')].map(a => a.href).filter(Boolean).slice(0, 10),
        techStack:   [...document.querySelectorAll('script[src]')].map(s => s.src).filter(Boolean).slice(0, 20),
        bodyText:    document.body?.innerText?.slice(0, 5000) || '',
        wordCount:   document.body?.innerText?.split(/\s+/).length || 0,
        internalLinks: [...document.querySelectorAll('a[href^="/"], a[href^="' + location.origin + '"]')].map(a => a.href).filter(Boolean).slice(0, 30),
      };
    });

    let screenshotB64 = null;
    if (screenshot) {
      screenshotB64 = (await page.screenshot({ type: 'jpeg', quality: 60, fullPage: false })).toString('base64');
    }

    await ctx.close();

    return { ...data, url, screenshotB64, scrapedAt: new Date().toISOString(), method: 'playwright' };
  } catch (err) {
    /* Fallback to lightweight fetch + cheerio */
    return fallbackScrape(url, err.message);
  }
}

async function fallbackScrape(url, playwrightError) {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 CMO-AI-Bot/1.0' },
      signal: AbortSignal.timeout(8000),
    });
    const html = await res.text();
    const $ = cheerio.load(html);

    return {
      url,
      title:       $('title').text().trim(),
      description: $('meta[name="description"]').attr('content') || $('meta[property="og:description"]').attr('content') || '',
      h1s:         $('h1').map((_, el) => $(el).text().trim()).get().slice(0, 5),
      h2s:         $('h2').map((_, el) => $(el).text().trim()).get().slice(0, 10),
      bodyText:    $('body').text().slice(0, 4000),
      scrapedAt:   new Date().toISOString(),
      method:      'cheerio',
      playwrightError,
    };
  } catch (err) {
    return { url, error: err.message, playwrightError, scrapedAt: new Date().toISOString(), method: 'failed' };
  }
}

/**
 * Scrape multiple URLs concurrently (max 3 at a time).
 */
export async function scrapeMany(urls, options = {}) {
  const results = [];
  const concurrency = 3;
  for (let i = 0; i < urls.length; i += concurrency) {
    const batch = urls.slice(i, i + concurrency);
    const batchResults = await Promise.all(batch.map(url => deepScrape(url, options)));
    results.push(...batchResults);
  }
  return results;
}

/**
 * Extract pricing info specifically — high-value for competitor analysis.
 */
export async function scrapePricing(baseUrl) {
  const pricingUrls = [
    baseUrl.replace(/\/$/, '') + '/pricing',
    baseUrl.replace(/\/$/, '') + '/plans',
    baseUrl.replace(/\/$/, '') + '/pricing/',
  ];

  for (const url of pricingUrls) {
    try {
      const browser = await getBrowser();
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 10000 });
      await page.waitForTimeout(1500);

      const pricing = await page.evaluate(() => {
        const prices = [...document.querySelectorAll('[class*="price"], [class*="plan"], [class*="tier"], [class*="cost"]')]
          .map(el => el.innerText?.trim())
          .filter(t => t && /\$|€|£|\d/.test(t))
          .slice(0, 20);

        const planNames = [...document.querySelectorAll('h2, h3, [class*="plan-name"], [class*="tier-name"]')]
          .map(el => el.innerText?.trim())
          .filter(Boolean)
          .slice(0, 10);

        return { prices, planNames, bodyText: document.body?.innerText?.slice(0, 3000) };
      });

      await ctx.close();
      return { url, ...pricing, found: pricing.prices.length > 0 };
    } catch {}
  }
  return { url: baseUrl, found: false, prices: [], planNames: [] };
}

export async function closeBrowser() {
  if (_browser) { await _browser.close(); _browser = null; }
}
