/**
 * Real-world intelligence APIs:
 * - SerpAPI       → real Google SERP rankings, keyword data
 * - NewsAPI       → competitor news monitoring, trending topics
 * - Reddit API    → audience intelligence, pain points
 * - Google Places → local business intel, competitor locations
 * - Pexels        → AI-matched images for content
 */
import axios from 'axios';

/* ─── SerpAPI ─────────────────────────────────────────────────────────────── */

export async function serpSearch(query, options = {}) {
  const key = process.env.SERPAPI_KEY;
  if (!key) return { error: 'SERPAPI_KEY not set', organic: [], relatedSearches: [] };

  try {
    const { data } = await axios.get('https://serpapi.com/search', {
      params: {
        api_key:  key,
        q:        query,
        num:      options.num || 10,
        gl:       options.country || 'us',
        hl:       options.lang    || 'en',
        engine:   'google',
      },
      timeout: 10000,
    });

    return {
      organic: (data.organic_results || []).map(r => ({
        position:  r.position,
        title:     r.title,
        url:       r.link,
        domain:    r.displayed_link,
        snippet:   r.snippet,
        sitelinks: r.sitelinks?.list?.length || 0,
      })),
      relatedSearches: (data.related_searches || []).map(r => r.query),
      peopleAlsoAsk:   (data.people_also_ask  || []).map(r => r.question),
      totalResults:    data.search_information?.total_results,
      searchedAt:      new Date().toISOString(),
    };
  } catch (err) {
    return { error: err.message, organic: [], relatedSearches: [] };
  }
}

export async function serpKeywordRankings(domain, keywords = []) {
  const results = [];
  for (const kw of keywords.slice(0, 5)) {
    const serp = await serpSearch(kw, { num: 20 });
    const rank = serp.organic?.findIndex(r => r.url?.includes(domain)) + 1 || 0;
    results.push({ keyword: kw, rank: rank || 'Not in top 20', competitors: serp.organic?.slice(0, 3) });
  }
  return results;
}

/* ─── NewsAPI ─────────────────────────────────────────────────────────────── */

export async function getNews(query, options = {}) {
  const key = process.env.NEWS_API_KEY;
  if (!key) return { error: 'NEWS_API_KEY not set', articles: [] };

  try {
    const { data } = await axios.get('https://newsapi.org/v2/everything', {
      params: {
        apiKey:   key,
        q:        query,
        language: options.lang     || 'en',
        sortBy:   options.sortBy   || 'publishedAt',
        pageSize: options.pageSize || 10,
        from:     options.from     || new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0],
      },
      timeout: 8000,
    });

    return {
      articles: (data.articles || []).map(a => ({
        title:       a.title,
        source:      a.source?.name,
        url:         a.url,
        publishedAt: a.publishedAt,
        description: a.description,
        sentiment:   null, /* enriched separately */
      })),
      totalResults: data.totalResults,
    };
  } catch (err) {
    return { error: err.message, articles: [] };
  }
}

export async function monitorCompetitors(competitorNames = [], industry = '') {
  const queries = [
    ...competitorNames.slice(0, 3).map(name => name),
    industry ? `${industry} marketing news` : null,
    industry ? `${industry} product launch 2026` : null,
  ].filter(Boolean);

  const results = await Promise.all(queries.map(q => getNews(q)));
  const allArticles = results.flatMap((r, i) => (r.articles || []).map(a => ({ ...a, query: queries[i] })));

  /* Deduplicate by URL */
  const seen = new Set();
  return allArticles.filter(a => {
    if (seen.has(a.url)) return false;
    seen.add(a.url);
    return true;
  }).slice(0, 20);
}

/* ─── Reddit ─────────────────────────────────────────────────────────────── */

export async function redditInsights(topic, subreddits = []) {
  const defaultSubs = ['entrepreneur', 'marketing', 'smallbusiness', 'startups', 'digitalnomad', 'SEO'];
  const subs = subreddits.length ? subreddits : defaultSubs;
  const results = [];

  for (const sub of subs.slice(0, 3)) {
    try {
      const { data } = await axios.get(`https://www.reddit.com/r/${sub}/search.json`, {
        params: { q: topic, sort: 'top', t: 'month', limit: 8, restrict_sr: 1 },
        headers: { 'User-Agent': 'CMO-AI-Bot/1.0 (hackathon project)' },
        timeout: 8000,
      });

      const posts = (data?.data?.children || []).map(p => ({
        title:     p.data.title,
        score:     p.data.score,
        comments:  p.data.num_comments,
        url:       `https://reddit.com${p.data.permalink}`,
        selftext:  p.data.selftext?.slice(0, 300),
        subreddit: p.data.subreddit,
        flair:     p.data.link_flair_text,
      }));

      results.push(...posts);
    } catch {}
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 15);
}

/* ─── Google Places ───────────────────────────────────────────────────────── */

export async function placesSearch(businessName, location = '') {
  const key = process.env.GOOGLE_PLACES_KEY;
  if (!key) return { error: 'GOOGLE_PLACES_KEY not set', places: [] };

  try {
    const { data: searchData } = await axios.get('https://maps.googleapis.com/maps/api/place/textsearch/json', {
      params: { query: `${businessName} ${location}`, key },
      timeout: 8000,
    });

    const places = (searchData.results || []).slice(0, 5).map(p => ({
      name:     p.name,
      address:  p.formatted_address,
      rating:   p.rating,
      reviews:  p.user_ratings_total,
      types:    p.types,
      placeId:  p.place_id,
      location: p.geometry?.location,
    }));

    return { places, status: searchData.status };
  } catch (err) {
    return { error: err.message, places: [] };
  }
}

export async function competitorPlacesAnalysis(competitorNames = [], industry = '', location = '') {
  const results = await Promise.all(
    competitorNames.slice(0, 4).map(name => placesSearch(name, location))
  );
  return competitorNames.map((name, i) => ({ name, ...results[i] }));
}

/* ─── Pexels Images ───────────────────────────────────────────────────────── */

export async function findImages(query, count = 3) {
  const key = process.env.PEXELS_API_KEY;
  if (!key) return { error: 'PEXELS_API_KEY not set', photos: [] };

  try {
    const { data } = await axios.get('https://api.pexels.com/v1/search', {
      params: { query, per_page: count, orientation: 'landscape' },
      headers: { Authorization: key },
      timeout: 8000,
    });

    return {
      photos: (data.photos || []).map(p => ({
        id:          p.id,
        url:         p.src.large,
        thumbnail:   p.src.medium,
        photographer: p.photographer,
        alt:         p.alt,
        width:       p.width,
        height:      p.height,
      })),
    };
  } catch (err) {
    return { error: err.message, photos: [] };
  }
}

/* ─── Trend Aggregator ────────────────────────────────────────────────────── */

export async function getTrendingTopics(industry) {
  const [news, reddit] = await Promise.all([
    getNews(`${industry} trends 2026`, { pageSize: 5, sortBy: 'popularity' }),
    redditInsights(industry),
  ]);

  return {
    newsTopics:   (news.articles || []).map(a => a.title),
    redditTopics: (reddit || []).slice(0, 8).map(r => r.title),
    fetchedAt:    new Date().toISOString(),
  };
}
