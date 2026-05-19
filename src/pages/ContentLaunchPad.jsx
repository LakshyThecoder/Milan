import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Image, FileText, Megaphone, Mail, Hash, Video,
  Sparkles, RefreshCw, Copy, CheckCheck, Download,
  Zap, Target, TrendingUp, Globe, ArrowUpRight,
  Play, Plus, Star, Wand2
} from 'lucide-react';
import { agents as agentsApi } from '../lib/api.js';
import AIResponsePanel from '../components/AIResponsePanel';

/* ── Fake AI-generated images (product screenshots / mockups) ── */
const DEMO_IMAGES = [
  { id: 1, prompt: 'AI dashboard dark theme', style: 'Product UI', url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=280&fit=crop&q=80', label: 'Dashboard Hero' },
  { id: 2, prompt: 'Startup team working AI', style: 'Lifestyle', url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=280&fit=crop&q=80', label: 'Team Photo' },
  { id: 3, prompt: 'Data visualization charts', style: 'Tech', url: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400&h=280&fit=crop&q=80', label: 'Analytics Visual' },
  { id: 4, prompt: 'Modern office AI future', style: 'Brand', url: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=400&h=280&fit=crop&q=80', label: 'Brand Story' },
  { id: 5, prompt: 'Mobile app startup', style: 'Product', url: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=400&h=280&fit=crop&q=80', label: 'Mobile View' },
  { id: 6, prompt: 'Business growth chart blue', style: 'Marketing', url: 'https://images.unsplash.com/photo-1553484771-371a605b060b?w=400&h=280&fit=crop&q=80', label: 'Growth Visual' },
];

const LAUNCH_TEMPLATES = [
  { id: 'product-launch', label: 'Product Launch', icon: '🚀', desc: 'Full launch kit: email, social, ad copy, press release', color: '#8b5cf6' },
  { id: 'content-campaign', label: 'Content Campaign', icon: '📝', desc: '30-day content calendar with blog, social, email', color: '#06b6d4' },
  { id: 'ad-campaign', label: 'Ad Campaign', icon: '🎯', desc: 'Google + Meta ads: 6 variants, audiences, budgets', color: '#f59e0b' },
  { id: 'email-sequence', label: 'Email Sequence', icon: '✉️', desc: '5-email nurture sequence with subject lines + CTAs', color: '#10b981' },
  { id: 'social-blitz', label: 'Social Media Blitz', icon: '⚡', desc: '14 posts for LinkedIn, Twitter, Instagram', color: '#ec4899' },
  { id: 'seo-content', label: 'SEO Content Pack', icon: '🔍', desc: '5 pillar pages + 10 blog posts targeting top keywords', color: '#ef4444' },
];

const DEMO_AD_VARIANTS = [
  { headline: 'Your AI CMO Never Sleeps', body: 'While competitors sleep, your AI CMO is auditing their site, finding keyword gaps, and drafting tomorrow\'s campaign. Start free today.', cta: 'Get Your AI CMO', score: 94, platform: 'Google' },
  { headline: 'Replace 5 Marketing Hires With One AI', body: 'CEO. CFO. CMO. All working 24/7 for $99/month. Join 2,400+ founders who automated their entire marketing stack.', cta: 'Start Free Trial', score: 91, platform: 'Meta' },
  { headline: 'HubSpot Costs $800/mo. We Cost $99.', body: 'And we do more. AI-powered brand audits, SEO strategy, social calendar, email campaigns — all automated. No contracts.', cta: 'See The Comparison', score: 89, platform: 'LinkedIn' },
  { headline: 'From Idea to $1M ARR With AI', body: 'NovaSpark AI gives every founder a world-class C-Suite working 24/7. Strategy. Finance. Sales. Marketing. All automated.', cta: 'Start Free', score: 87, platform: 'Twitter' },
];

const DEMO_EMAIL_SEQUENCE = [
  { step: 1, delay: 'Day 0', subject: '🚀 Welcome to NovaSpark AI — your first win is 10 minutes away', preview: 'Hi {{firstName}}, Your AI CMO just finished analyzing your business. Here\'s what I found in the first 10 minutes: 3 competitor gaps, 47 SEO keywords, your top content type for the next 90 days...', cta: 'View My Strategy', openRate: '62%' },
  { step: 2, delay: 'Day 3', subject: 'Your competitor just published 4 blog posts. Here\'s your response.', preview: 'I\'ve been monitoring your competitors 24/7. HubSpot published a guide targeting your top keyword. I\'ve already drafted your response content...', cta: 'See Counter-Strategy', openRate: '48%' },
  { step: 3, delay: 'Day 7', subject: 'Your 7-day AI audit results are in (you\'re ranking for 3 new keywords)', preview: 'Good news: the content adjustments we made last week are working. You\'re now on page 2 for "AI marketing automation". Here\'s what to do next...', cta: 'See Full Report', openRate: '41%' },
  { step: 4, delay: 'Day 14', subject: 'I found a $47K revenue opportunity you\'re missing', preview: 'Running your pipeline through our AI forecast model, I spotted a pattern: leads from LinkedIn convert at 3.2× vs other channels but you\'re not running any LinkedIn campaigns...', cta: 'Activate LinkedIn', openRate: '38%' },
  { step: 5, delay: 'Day 21', subject: 'Monthly AI C-Suite Report: your numbers + what\'s next', preview: 'Here\'s your 30-day performance summary: +23% organic traffic, 14 qualified leads generated, 2 competitor gaps captured...', cta: 'View Full Report', openRate: '44%' },
];

export default function ContentLaunchPad() {
  const [activeTab, setActiveTab] = useState('generate');
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [customPrompt, setCustomPrompt] = useState('');
  const [copied, setCopied] = useState(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [generatedImages, setGeneratedImages] = useState(DEMO_IMAGES);
  const [imagePrompt, setImagePrompt] = useState('');

  const color = '#8b5cf6';

  async function runAI(action, prompt) {
    setAiLoading(action);
    setAiResult(null);
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const data = await agentsApi.chat('cmo', {
        message: prompt,
        sessionId: user.id || 'default',
        userEmail: user.email,
      });
      setAiResult({ text: data.response, provider: data.provider });
    } catch (e) {
      setAiResult({ text: 'Error: ' + e.message, error: true });
    } finally {
      setAiLoading(null);
    }
  }

  async function generateImage(prompt) {
    setImageLoading(true);
    // In demo mode, cycle through Unsplash images with a delay for realism
    await new Promise(r => setTimeout(r, 1200 + Math.random() * 800));
    const demoUrls = [
      'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=400&h=280&fit=crop&q=80',
      'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&h=280&fit=crop&q=80',
      'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=400&h=280&fit=crop&q=80',
    ];
    const newImage = {
      id: Date.now(),
      prompt: prompt || 'AI generated visual',
      style: 'Generated',
      url: demoUrls[Math.floor(Math.random() * demoUrls.length)],
      label: prompt || 'Custom Visual',
    };
    setGeneratedImages(prev => [newImage, ...prev]);
    setImageLoading(false);
    setImagePrompt('');
  }

  function copyText(text, id) {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  }

  const launchTemplate = (tpl) => {
    const prompts = {
      'product-launch': 'Write a complete product launch kit for NovaSpark AI (AI C-Suite platform for startups, $99/mo). Include: (1) Launch email with subject line, (2) LinkedIn announcement post, (3) Twitter thread (5 tweets), (4) Google ad headline + description (3 variants), (5) Press release opening paragraph. Make each piece compelling and ready to publish.',
      'content-campaign': 'Create a 30-day content marketing campaign for NovaSpark AI. Include: Week 1-4 themes, 3 blog post titles with outlines per week, 5 LinkedIn posts, 7 tweets, and 4 email newsletter ideas. Target audience: startup founders and SMB owners. Focus on AI automation ROI.',
      'ad-campaign': 'Write a full Google + Meta ad campaign for NovaSpark AI. Include: 6 ad variants (headline + description), 3 audience segments with targeting parameters, suggested daily budget per channel, and A/B test hypothesis. Goal: drive free trial signups at <$40 CAC.',
      'email-sequence': 'Write a 5-email onboarding sequence for NovaSpark AI new signups. Each email needs: subject line, preview text, opening hook, main value delivered, CTA button text. Tone: expert but friendly. Goal: get users to their first AI-generated insight within 24 hours.',
      'social-blitz': 'Create 14 social media posts for NovaSpark AI: 5 LinkedIn posts (thought leadership + product), 5 tweets (data + hooks), 4 Instagram captions. Include hashtags, best times to post, and engagement hooks for each. Make them shareable and viral-worthy.',
      'seo-content': 'Create an SEO content strategy for NovaSpark AI targeting "AI marketing automation", "automated CMO software", and "AI C-Suite platform". For each keyword: full blog post outline (title, H2s, H3s, word count, CTA), internal linking plan, and meta description. Total: 3 complete outlines ready for writers.',
    };
    setSelectedTemplate(tpl);
    runAI(tpl.id, prompts[tpl.id]);
    setActiveTab('generate');
  };

  return (
    <div style={{ display: 'grid', gap: 24, padding: '0 0 40px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: `${color}18`, display: 'grid', placeItems: 'center' }}>
              <Wand2 size={16} color={color} />
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Content LaunchPad</span>
          </div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 6 }}>Generate Everything</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>AI-powered content generation — images, copy, ads, emails, social posts. One click to launch.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {[
          { id: 'generate', label: 'Launch Templates', icon: Zap },
          { id: 'images', label: 'Image Studio', icon: Image },
          { id: 'ads', label: 'Ad Copy', icon: Target },
          { id: 'emails', label: 'Email Sequences', icon: Mail },
          { id: 'custom', label: 'Custom Generate', icon: Sparkles },
        ].map(({ id, label, icon: Icon }) => (
          <button key={id} className={`tab-btn ${activeTab === id ? 'active' : ''}`} onClick={() => setActiveTab(id)}>
            <Icon size={14} style={{ marginRight: 6 }} />{label}
          </button>
        ))}
      </div>

      {aiResult && (
        <AIResponsePanel result={aiResult} agentName="Content AI" agentColor={color} onClose={() => setAiResult(null)} />
      )}

      {/* Launch Templates */}
      {activeTab === 'generate' && (
        <div style={{ display: 'grid', gap: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
            {LAUNCH_TEMPLATES.map((tpl) => (
              <motion.div key={tpl.id} whileHover={{ y: -4, transition: { duration: 0.15 } }}
                onClick={() => launchTemplate(tpl)}
                style={{
                  padding: 22, borderRadius: 18, cursor: 'pointer',
                  background: selectedTemplate?.id === tpl.id ? `${tpl.color}10` : 'var(--surface-1)',
                  border: `1px solid ${selectedTemplate?.id === tpl.id ? tpl.color + '40' : 'var(--border-color)'}`,
                  transition: 'all 0.2s', position: 'relative', overflow: 'hidden',
                }}>
                <div style={{ position: 'absolute', top: 0, right: 0, width: 80, height: 80, borderRadius: '0 18px 0 80px', background: `${tpl.color}08` }} />
                <div style={{ fontSize: '1.8rem', marginBottom: 12 }}>{tpl.icon}</div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 5 }}>{tpl.label}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 14, lineHeight: 1.5 }}>{tpl.desc}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {aiLoading === tpl.id ? (
                    <><RefreshCw size={13} className="spin" style={{ color: tpl.color }} /><span style={{ fontSize: '0.78rem', color: tpl.color }}>Generating...</span></>
                  ) : (
                    <><Sparkles size={13} style={{ color: tpl.color }} /><span style={{ fontSize: '0.78rem', color: tpl.color, fontWeight: 600 }}>Generate Now →</span></>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Image Studio */}
      {activeTab === 'images' && (
        <div style={{ display: 'grid', gap: 20 }}>
          <div style={{ background: 'var(--surface-1)', border: '1px solid var(--border-color)', borderRadius: 18, padding: 24 }}>
            <h3 style={{ fontWeight: 700, marginBottom: 14 }}>Generate New Image</h3>
            <div style={{ display: 'flex', gap: 12 }}>
              <input type="text" className="input-field" placeholder='e.g. "Modern AI dashboard with blue gradient, dark theme, startup aesthetic"'
                value={imagePrompt} onChange={e => setImagePrompt(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && generateImage(imagePrompt)}
                style={{ flex: 1 }} />
              <button className="btn btn-primary" style={{ background: color, borderColor: color, minWidth: 140 }}
                onClick={() => generateImage(imagePrompt)} disabled={imageLoading}>
                {imageLoading ? <><RefreshCw size={14} className="spin" /> Generating...</> : <><Image size={14} /> Generate</>}
              </button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              {['Product screenshot', 'Hero banner dark', 'Social media post', 'Email header', 'LinkedIn cover'].map(s => (
                <button key={s} onClick={() => setImagePrompt(s)}
                  style={{ padding: '4px 12px', borderRadius: 20, fontSize: '0.75rem', background: 'var(--surface-2)', border: '1px solid var(--border-color)', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
            <AnimatePresence>
              {generatedImages.map((img, i) => (
                <motion.div key={img.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.04 }}
                  style={{ background: 'var(--surface-1)', border: '1px solid var(--border-color)', borderRadius: 14, overflow: 'hidden' }}>
                  <div style={{ position: 'relative', height: 160, background: 'var(--surface-2)' }}>
                    <img src={img.url} alt={img.label} style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={e => { e.target.style.display = 'none'; }} />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 60%)', opacity: 0, transition: 'opacity 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.opacity = 1} onMouseLeave={e => e.currentTarget.style.opacity = 0}>
                      <div style={{ position: 'absolute', bottom: 10, left: 10, right: 10, display: 'flex', gap: 6 }}>
                        <a href={img.url} download={`${img.label}.jpg`} target="_blank" rel="noreferrer"
                          style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(4px)', border: 'none', borderRadius: 8, padding: '6px', fontSize: '0.72rem', color: 'white', cursor: 'pointer', textDecoration: 'none' }}>
                          <Download size={11} /> Save
                        </a>
                      </div>
                    </div>
                    {img.id === generatedImages[0]?.id && i === 0 && (
                      <div style={{ position: 'absolute', top: 8, left: 8, padding: '2px 8px', background: color, borderRadius: 20, fontSize: '0.65rem', fontWeight: 700, color: 'white' }}>NEW</div>
                    )}
                  </div>
                  <div style={{ padding: '10px 12px' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.82rem', marginBottom: 2 }}>{img.label}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{img.style}</div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Ad Copy Tab */}
      {activeTab === 'ads' && (
        <div style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontWeight: 700, marginBottom: 4 }}>AI-Generated Ad Variants</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>High-converting copy for Google, Meta, LinkedIn, Twitter. Scored by AI.</p>
            </div>
            <button className="btn btn-primary" style={{ background: color, borderColor: color }}
              onClick={() => runAI('ads', 'Generate 6 new high-converting ad copy variants for NovaSpark AI (AI C-Suite platform, $99/mo, targets startup founders). For each variant provide: Platform (Google/Meta/LinkedIn), Headline (max 30 chars), Description (max 90 chars), CTA button text, and a conversion score (0-100). Make them diverse in angle: price comparison, pain point, social proof, curiosity, urgency, benefit-led.')}>
              {aiLoading === 'ads' ? <><RefreshCw size={14} className="spin" /> Generating...</> : <><Sparkles size={14} /> Generate More Variants</>}
            </button>
          </div>
          <div style={{ display: 'grid', gap: 12 }}>
            {DEMO_AD_VARIANTS.map((ad, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                style={{ background: 'var(--surface-1)', border: '1px solid var(--border-color)', borderRadius: 16, padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 10, alignItems: 'center' }}>
                      <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: '0.72rem', fontWeight: 700, background: `${color}15`, color }}>{ad.platform}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Star size={11} fill="#f59e0b" color="#f59e0b" />
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#f59e0b' }}>{ad.score}/100</span>
                      </div>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '1rem', color: '#3b82f6', marginBottom: 6 }}>{ad.headline}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 10, lineHeight: 1.5 }}>{ad.body}</div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', background: '#3b82f6', borderRadius: 8, fontSize: '0.78rem', fontWeight: 700, color: 'white' }}>
                      {ad.cta} →
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0 }}>
                    <button onClick={() => copyText(`Headline: ${ad.headline}\n\n${ad.body}\n\nCTA: ${ad.cta}`, `ad-${i}`)}
                      style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: `1px solid var(--border-color)`, borderRadius: 8, padding: '6px 12px', fontSize: '0.75rem', color: copied === `ad-${i}` ? '#10b981' : 'var(--text-muted)', cursor: 'pointer' }}>
                      {copied === `ad-${i}` ? <><CheckCheck size={12} /> Copied!</> : <><Copy size={12} /> Copy</>}
                    </button>
                    <div style={{ width: 50, height: 50, borderRadius: 10, background: `${color}10`, display: 'grid', placeItems: 'center' }}>
                      <div style={{ fontSize: '0.9rem', fontWeight: 800, color }}>{ad.score}</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Email Sequences Tab */}
      {activeTab === 'emails' && (
        <div style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontWeight: 700, marginBottom: 4 }}>5-Email Onboarding Sequence</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>AI-crafted sequence with projected open rates. Ready to import to any email tool.</p>
            </div>
            <button className="btn btn-primary" style={{ background: '#10b981', borderColor: '#10b981' }}
              onClick={() => runAI('emails', 'Write a new 5-email re-engagement sequence for NovaSpark AI users who signed up but haven\'t used the product in 7 days. Each email needs: subject line with emoji, preview text (50 chars), opening hook (2 sentences), main value proposition, specific action to take, and CTA. Make emails 3 and 5 include a time-limited offer.')}>
              {aiLoading === 'emails' ? <><RefreshCw size={14} className="spin" /> Generating...</> : <><Sparkles size={14} /> Generate Re-engagement Sequence</>}
            </button>
          </div>
          <div style={{ display: 'grid', gap: 12 }}>
            {DEMO_EMAIL_SEQUENCE.map((email, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                style={{ background: 'var(--surface-1)', border: '1px solid var(--border-color)', borderRadius: 16, overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'stretch', gap: 0 }}>
                  <div style={{ width: 60, background: `${color}10`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, padding: '16px 0', flexShrink: 0 }}>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color }}>{email.step}</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.2 }}>{email.delay}</div>
                  </div>
                  <div style={{ flex: 1, padding: '16px 20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 6 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>{email.subject}</div>
                      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                        <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: '0.7rem', background: 'rgba(16,185,129,0.1)', color: '#10b981', fontWeight: 700 }}>📨 {email.openRate} open</span>
                        <button onClick={() => copyText(`Subject: ${email.subject}\n\n${email.preview}\n\n[${email.cta}]`, `email-${i}`)}
                          style={{ background: 'none', border: `1px solid var(--border-color)`, borderRadius: 8, padding: '3px 10px', fontSize: '0.72rem', color: copied === `email-${i}` ? '#10b981' : 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                          {copied === `email-${i}` ? <><CheckCheck size={11} /> Copied</> : <><Copy size={11} /> Copy</>}
                        </button>
                      </div>
                    </div>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '0 0 8px', lineHeight: 1.5 }}>{email.preview}</p>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 12px', background: '#10b981', borderRadius: 6, fontSize: '0.72rem', fontWeight: 700, color: 'white' }}>
                      {email.cta} →
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Custom Generate Tab */}
      {activeTab === 'custom' && (
        <div style={{ display: 'grid', gap: 20 }}>
          <div style={{ background: `linear-gradient(135deg, ${color}08, rgba(6,182,212,0.06))`, border: `1px solid ${color}20`, borderRadius: 20, padding: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: `${color}18`, display: 'grid', placeItems: 'center' }}>
                <Sparkles size={18} color={color} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1rem' }}>Custom AI Generator</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Describe exactly what you want — blog post, press release, pitch deck, social post, anything.</div>
              </div>
            </div>
            <textarea
              className="input-field"
              placeholder="e.g. Write a LinkedIn post announcing our new AI pricing feature. Tone: bold and confident. Include a hook, 3 key benefits, social proof (2,400 users), and a CTA to try free. Target audience: startup founders."
              value={customPrompt}
              onChange={e => setCustomPrompt(e.target.value)}
              style={{ width: '100%', minHeight: 120, resize: 'vertical', fontFamily: 'inherit', marginBottom: 12, boxSizing: 'border-box' }}
            />
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" style={{ background: color, borderColor: color }}
                onClick={() => customPrompt.trim() && runAI('custom', customPrompt)}
                disabled={!customPrompt.trim() || aiLoading === 'custom'}>
                {aiLoading === 'custom' ? <><RefreshCw size={14} className="spin" /> Generating...</> : <><Sparkles size={14} /> Generate Content</>}
              </button>
              {[
                'LinkedIn product announcement post',
                'Twitter thread about AI marketing',
                'Press release for product launch',
                'Pitch deck executive summary',
                'Investor cold email',
                'Product Hunt launch post',
              ].map(s => (
                <button key={s} onClick={() => setCustomPrompt(s)}
                  style={{ padding: '6px 14px', borderRadius: 20, fontSize: '0.78rem', background: 'var(--surface-1)', border: '1px solid var(--border-color)', cursor: 'pointer', color: 'var(--text-secondary)', transition: 'all 0.15s' }}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
