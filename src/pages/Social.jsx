import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarDays, Zap, Edit2, CheckCircle2, Share2, MessageCircle, Heart, ThumbsUp, Loader2 } from 'lucide-react';
import { social as socialApi } from '../lib/api.js';
const Linkedin = Share2;
const Twitter = MessageCircle;
const Instagram = Heart;
const Facebook = ThumbsUp;

const pv = { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0, transition: { duration: 0.4 } }, exit: { opacity: 0 } };

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const PLATFORM_COLORS = { linkedin: '#0a66c2', twitter: '#1da1f2', instagram: '#e1306c', facebook: '#1877f2' };
const PLATFORM_ICONS  = { linkedin: Linkedin, twitter: Twitter, instagram: Instagram, facebook: Facebook };

const posts = [
  { id: 1, day: 1, week: 0, platform: 'linkedin', title: 'AI in B2B Sales',      copy: 'The future of B2B sales isn\'t reps — it\'s AI + reps. Here\'s how we\'re seeing top teams win in 2026...', status: 'approved' },
  { id: 2, day: 2, week: 0, platform: 'twitter',  title: 'CRM Hot Take',          copy: 'Hot take: Most CRMs are data graveyards. You dump leads in, nothing comes out. Here\'s what actually works 🧵', status: 'approved' },
  { id: 3, day: 4, week: 0, platform: 'instagram',title: 'Team Culture',           copy: 'Behind the scenes of how we built our AI-first sales process ✨', status: 'draft' },
  { id: 4, day: 0, week: 1, platform: 'linkedin', title: 'Customer Success Story', copy: 'How Acme Corp increased qualified pipeline by 340% using our AI agents...', status: 'approved' },
  { id: 5, day: 2, week: 1, platform: 'twitter',  title: 'Product Update',         copy: 'NEW: Our AI now auto-qualifies inbound leads in real-time. No more manual scoring. 🚀', status: 'draft' },
  { id: 6, day: 3, week: 1, platform: 'facebook', title: 'Webinar Promo',          copy: 'Join us Thursday for a live demo of CMO.AI — see how we automate an entire marketing function...', status: 'approved' },
  { id: 7, day: 1, week: 2, platform: 'linkedin', title: 'Thought Leadership',     copy: 'I\'ve talked to 200+ founders this year. The #1 mistake they make with marketing: starting too late.', status: 'draft' },
  { id: 8, day: 4, week: 2, platform: 'instagram',title: 'Data Visualization',     copy: '📊 The marketing stack of the fastest growing B2B startups in 2026. Swipe to see the breakdown →', status: 'approved' },
  { id: 9, day: 0, week: 3, platform: 'linkedin', title: 'Month Recap',            copy: 'May in numbers: 12 blog posts, 34 social posts, 2.1K new organic visitors. AI did 80% of the work.', status: 'scheduled' },
];

const statusColor = { approved: 'success', draft: 'warning', scheduled: 'blue' };

export default function Social() {
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState('calendar');
  const [generating, setGenerating] = useState(false);
  const [calPosts, setCalPosts] = useState(posts);
  const [rewriting, setRewriting] = useState(false);
  const [editCopy, setEditCopy] = useState('');

  async function generateMonth() {
    setGenerating(true);
    try {
      const stored = JSON.parse(localStorage.getItem('cmo-strategy') || '{}');
      const res = await socialApi.calendar({
        business:   stored.businessName || 'our business',
        audience:   stored.industry || 'B2B SaaS professionals',
        brandVoice: stored.strategy?.brandVoice?.tone || 'professional',
        platforms:  ['linkedin', 'twitter', 'instagram'],
      });
      if (res.calendar && Array.isArray(res.calendar)) {
        const mapped = res.calendar.map((p, i) => ({
          id: 100 + i, day: i % 7, week: Math.floor(i / 7) % 4,
          platform: p.platform || 'linkedin',
          title: p.title || p.topic || `Post ${i+1}`,
          copy: p.copy || p.content || p.caption || '',
          status: 'draft',
        }));
        setCalPosts(mapped);
      }
    } catch (err) {
      console.error('Generate calendar error:', err);
    } finally {
      setGenerating(false);
    }
  }

  async function rewritePost() {
    if (!selected) return;
    setRewriting(true);
    try {
      const res = await socialApi.post({
        platform: selected.platform,
        topic: selected.title,
        brandVoice: 'professional and engaging',
        action: 'rewrite',
      });
      setEditCopy(res.copy || res.content || editCopy);
    } catch (err) {
      console.error(err);
    } finally {
      setRewriting(false);
    }
  }

  function approvePost() {
    setCalPosts(prev => prev.map(p => p.id === selected.id ? { ...p, status: 'approved' } : p));
    setSelected(null);
  }

  return (
    <motion.div {...pv} className="page-shell">
      <div className="page-header">
        <div className="page-title">
          <p className="eyebrow">AI Agent · Social Calendar</p>
          <h1 className="heading-display">Social Calendar</h1>
          <p className="lead-copy">30-day content calendar with AI-generated copy, hashtags, and optimal posting times.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div className="tabs" style={{ width: 'fit-content' }}>
            <button className={`tab-btn${view === 'calendar' ? ' active' : ''}`} onClick={() => setView('calendar')}>Calendar</button>
            <button className={`tab-btn${view === 'list' ? ' active' : ''}`} onClick={() => setView('list')}>List</button>
          </div>
          <button className="btn btn-primary" style={{ gap: 6 }} onClick={generateMonth} disabled={generating}>
            {generating ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Zap size={14} />}
            {generating ? 'Generating…' : 'Generate Month'}
          </button>
        </div>
      </div>

      {/* Platform stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {[
          { platform: 'linkedin',  posts: 12, eng: '4.2%' },
          { platform: 'twitter',   posts: 8,  eng: '2.8%' },
          { platform: 'instagram', posts: 6,  eng: '6.1%' },
          { platform: 'facebook',  posts: 4,  eng: '1.9%' },
        ].map(p => {
          const Icon = PLATFORM_ICONS[p.platform];
          return (
            <div key={p.platform} className="kpi-card" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <Icon size={18} color={PLATFORM_COLORS[p.platform]} />
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', textTransform: 'capitalize' }}>{p.platform}</span>
              </div>
              <div className="metric" style={{ fontSize: '1.6rem', color: PLATFORM_COLORS[p.platform] }}>{p.posts}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 4 }}>posts · {p.eng} avg engagement</div>
            </div>
          );
        })}
      </div>

      {view === 'calendar' && (
        <div className="section-card" style={{ overflowX: 'auto' }}>
          <h2 style={{ marginBottom: 20 }}>May 2026</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1, minWidth: 700 }}>
            {DAYS.map(d => (
              <div key={d} style={{ padding: '8px 10px', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', textAlign: 'center', borderBottom: '1px solid var(--border-color)' }}>
                {d}
              </div>
            ))}
            {Array.from({ length: 4 }).map((_, week) =>
              Array.from({ length: 7 }).map((_, day) => {
                const dayPosts = calPosts.filter(p => p.week === week && p.day === day);
                const dateNum = week * 7 + day + 1;
                return (
                  <div
                    key={`${week}-${day}`}
                    style={{ minHeight: 90, padding: '8px 8px', background: 'var(--surface-2)', borderRadius: 6, margin: 2, cursor: 'pointer', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-3)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'var(--surface-2)'}
                  >
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>{dateNum}</div>
                    {dayPosts.map(post => {
                      const Icon = PLATFORM_ICONS[post.platform];
                      return (
                        <div
                          key={post.id}
                          onClick={() => setSelected(post)}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 5,
                            padding: '4px 7px', borderRadius: 5, marginBottom: 3,
                            background: `${PLATFORM_COLORS[post.platform]}18`,
                            border: `1px solid ${PLATFORM_COLORS[post.platform]}30`,
                            cursor: 'pointer'
                          }}
                        >
                          <Icon size={10} color={PLATFORM_COLORS[post.platform]} />
                          <span style={{ fontSize: '0.68rem', color: 'var(--text-primary)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 70 }}>
                            {post.title}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {view === 'list' && (
        <div className="section-card">
          <h2 style={{ marginBottom: 16 }}>All Scheduled Posts</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {calPosts.map(post => {
              const Icon = PLATFORM_ICONS[post.platform];
              return (
                <div key={post.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 14, padding: '14px 18px', background: 'var(--surface-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <Icon size={16} color={PLATFORM_COLORS[post.platform]} style={{ marginTop: 2, flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.88rem', marginBottom: 4 }}>{post.title}</div>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{post.copy}</p>
                  </div>
                  <span className={`badge ${statusColor[post.status]}`} style={{ flexShrink: 0 }}>{post.status}</span>
                  <button className="btn btn-ghost btn-icon" style={{ flexShrink: 0 }} onClick={() => setSelected(post)}>
                    <Edit2 size={14} color="var(--text-secondary)" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Post detail drawer */}
      {selected && (
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          style={{
            position: 'fixed', top: 0, right: 0, bottom: 0, width: 400,
            background: 'var(--surface-1)', borderLeft: '1px solid var(--border-color)',
            padding: 28, zIndex: 100, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 20
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Edit Post</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => setSelected(null)}>✕</button>
          </div>
          {(() => { const Icon = PLATFORM_ICONS[selected.platform]; return <Icon size={20} color={PLATFORM_COLORS[selected.platform]} />; })()}
          <div>
            <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>Post Copy</label>
            <textarea className="input-field" value={editCopy || selected.copy} onChange={e => setEditCopy(e.target.value)} style={{ minHeight: 160 }} />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center', gap: 6 }} onClick={approvePost}>
              <CheckCircle2 size={14} /> Approve
            </button>
            <button className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center', gap: 6 }} onClick={rewritePost} disabled={rewriting}>
              {rewriting ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Zap size={14} />}
              {rewriting ? 'Rewriting…' : 'Rewrite'}
            </button>
          </div>
        </motion.div>
      )}
      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </motion.div>
  );
}
