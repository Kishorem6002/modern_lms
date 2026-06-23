import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

// ─── Platform Registry ────────────────────────────────────────────────────────
const PLATFORMS = {
  // Internships
  internshala:  { name: 'Internshala',   url: 'https://internshala.com',          logo: 'https://internshala.com/static/images/internshala_og_logo.jpg',           color: '#00a550' },
  linkedin:     { name: 'LinkedIn',      url: 'https://linkedin.com/jobs',         logo: 'https://cdn-icons-png.flaticon.com/512/174/174857.png',                    color: '#0a66c2' },
  naukri:       { name: 'Naukri',        url: 'https://naukri.com',                logo: 'https://static.naukimg.com/s/4/100/i/naukri_Logo.png',                    color: '#ff7555' },
  letsintern:   { name: "Let's Intern",  url: 'https://letsintern.com',            logo: 'https://letsintern.com/favicon.ico',                                      color: '#6c63ff' },
  // Hackathons
  devfolio:     { name: 'Devfolio',      url: 'https://devfolio.co/hackathons',    logo: 'https://assets.devfolio.co/company/e6b7f0b8e5b04e9d9f5e5b5e5b5e5b5e/assets/favicon.png', color: '#3770ff' },
  unstop:       { name: 'Unstop',        url: 'https://unstop.com',                logo: 'https://d8it4huxumps7.cloudfront.net/uploads/images/unstop/svg/unstop-logo.svg', color: '#ff5722' },
  devpost:      { name: 'Devpost',       url: 'https://devpost.com/hackathons',    logo: 'https://devpost.com/favicon.ico',                                         color: '#003e54' },
  mlh:          { name: 'MLH',           url: 'https://mlh.io/seasons',            logo: 'https://mlh.io/favicon.ico',                                              color: '#e94a4a' },
  // Contests
  codechef:     { name: 'CodeChef',      url: 'https://codechef.com/contests',     logo: 'https://cdn.codechef.com/images/cc-logo.svg',                             color: '#5b4638' },
  codeforces:   { name: 'Codeforces',    url: 'https://codeforces.com/contests',   logo: 'https://codeforces.org/s/0/favicon-96x96.png',                            color: '#1a73e8' },
  leetcode:     { name: 'LeetCode',      url: 'https://leetcode.com/contest',      logo: 'https://leetcode.com/favicon-96x96.png',                                  color: '#ffa116' },
  hackerrank:   { name: 'HackerRank',    url: 'https://hackerrank.com/contests',   logo: 'https://hrcdn.net/fcore/assets/favicon-ddc852f75a.png',                   color: '#00ea64' },
  // Mentorship
  adplist:      { name: 'ADPList',       url: 'https://adplist.org',               logo: 'https://adplist.org/favicon.ico',                                         color: '#6c47ff' },
  topmate:      { name: 'Topmate',       url: 'https://topmate.io',                logo: 'https://topmate.io/favicon.ico',                                          color: '#ff6b35' },
  growthschool: { name: 'GrowthSchool',  url: 'https://growthschool.io',           logo: 'https://growthschool.io/favicon.ico',                                     color: '#7c3aed' },
  // Jobs
  wellfound:    { name: 'Wellfound',     url: 'https://wellfound.com/jobs',        logo: 'https://wellfound.com/favicon.ico',                                       color: '#000000' },
  glassdoor:    { name: 'Glassdoor',     url: 'https://glassdoor.com',             logo: 'https://www.glassdoor.com/favicon.ico',                                   color: '#0caa41' },
  indeed:       { name: 'Indeed',        url: 'https://indeed.com',                logo: 'https://www.indeed.com/images/favicon.ico',                               color: '#2164f3' },
};

// ─── Static Platform Cards per Category ──────────────────────────────────────
const STATIC_PLATFORMS = {
  internship: [
    { key: 'internshala', tag: 'Most Popular', desc: '50,000+ internships across tech, marketing & design' },
    { key: 'linkedin',    tag: 'Professional', desc: 'Connect with top companies and apply directly' },
    { key: 'naukri',      tag: 'Fresher Friendly', desc: 'India\'s largest job & internship portal' },
    { key: 'letsintern',  tag: 'Startup Focused', desc: 'Curated internships at high-growth startups' },
  ],
  hackathon: [
    { key: 'unstop',   tag: 'India #1',       desc: '1000+ hackathons, competitions & challenges' },
    { key: 'devfolio', tag: 'Web3 & Tech',    desc: 'Premier hackathon platform for builders' },
    { key: 'devpost',  tag: 'Global',         desc: 'World\'s largest hackathon community' },
    { key: 'mlh',      tag: 'Student League', desc: 'Official student hackathon league worldwide' },
  ],
  contest: [
    { key: 'codechef',   tag: 'Competitive',   desc: 'Weekly & monthly coding contests with prizes' },
    { key: 'codeforces', tag: 'ICPC Prep',     desc: 'Rated contests for serious competitive coders' },
    { key: 'leetcode',   tag: 'Interview Prep',desc: 'Biweekly contests + company-specific challenges' },
    { key: 'hackerrank', tag: 'Skill Certs',   desc: 'Contests with verified skill certificates' },
  ],
  mentorship: [
    { key: 'adplist',      tag: 'Free Sessions', desc: '10,000+ mentors from Google, Meta, Amazon' },
    { key: 'topmate',      tag: '1:1 Calls',     desc: 'Book sessions with industry professionals' },
    { key: 'growthschool', tag: 'Cohorts',       desc: 'Live cohort-based learning with mentors' },
  ],
  job: [
    { key: 'wellfound',  tag: 'Startup Jobs',  desc: 'Equity-first jobs at funded startups' },
    { key: 'linkedin',   tag: 'All Roles',     desc: 'Largest professional network for job seekers' },
    { key: 'glassdoor',  tag: 'Salary Insights',desc: 'Jobs with company reviews & salary data' },
    { key: 'indeed',     tag: 'Volume',        desc: 'Millions of jobs across all industries' },
  ],
};

const TABS = [
  { id: 'internship', label: 'Internships',  icon: '🎓', color: '#00a550', bg: '#f0fdf4' },
  { id: 'hackathon',  label: 'Hackathons',   icon: '⚡', color: '#3770ff', bg: '#eff6ff' },
  { id: 'contest',    label: 'Contests',     icon: '🏆', color: '#f59e0b', bg: '#fffbeb' },
  { id: 'mentorship', label: 'Mentorship',   icon: '🤝', color: '#7c3aed', bg: '#f5f3ff' },
  { id: 'job',        label: 'Jobs',         icon: '💼', color: '#0a66c2', bg: '#eff6ff' },
];

// ─── Profile Platforms (Web Profiles section) ─────────────────────────────────
const WEB_PROFILES = [
  { name: 'GitHub',      url: 'https://github.com',      logo: 'https://github.com/favicon.ico',                                  color: '#24292e', desc: 'Showcase your code & projects' },
  { name: 'LeetCode',    url: 'https://leetcode.com',    logo: 'https://leetcode.com/favicon-96x96.png',                          color: '#ffa116', desc: 'DSA problem solving profile' },
  { name: 'Codeforces',  url: 'https://codeforces.com',  logo: 'https://codeforces.org/s/0/favicon-96x96.png',                    color: '#1a73e8', desc: 'Competitive programming rating' },
  { name: 'LinkedIn',    url: 'https://linkedin.com',    logo: 'https://cdn-icons-png.flaticon.com/512/174/174857.png',            color: '#0a66c2', desc: 'Professional network & resume' },
  { name: 'Devfolio',    url: 'https://devfolio.co',     logo: 'https://assets.devfolio.co/company/e6b7f0b8e5b04e9d9f5e5b5e5b5e5b5e/assets/favicon.png', color: '#3770ff', desc: 'Hackathon portfolio & projects' },
  { name: 'Unstop',      url: 'https://unstop.com',      logo: 'https://d8it4huxumps7.cloudfront.net/uploads/images/unstop/svg/unstop-logo.svg', color: '#ff5722', desc: 'Competitions & achievements' },
  { name: 'HackerRank',  url: 'https://hackerrank.com',  logo: 'https://hrcdn.net/fcore/assets/favicon-ddc852f75a.png',            color: '#00ea64', desc: 'Skill badges & certifications' },
  { name: 'Kaggle',      url: 'https://kaggle.com',      logo: 'https://www.kaggle.com/favicon.ico',                              color: '#20beff', desc: 'Data science competitions' },
];

// ─── Component ────────────────────────────────────────────────────────────────
const StudentOpportunities = () => {
  const [activeTab, setActiveTab]     = useState('internship');
  const [dbOpps, setDbOpps]           = useState([]);
  const [loading, setLoading]         = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeModal, setActiveModal] = useState(null);

  useEffect(() => { fetchOpportunities(); }, []);

  const fetchOpportunities = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/opportunities/recommended');
      setDbOpps(data);
    } catch { /* silently fail — static cards still show */ }
    setLoading(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const tab = TABS.find(t => t.label.toLowerCase().includes(searchQuery.toLowerCase()));
    if (tab) setActiveTab(tab.id);
  };

  const handleApply = async (opp) => {
    if (opp.isVirtual || opp.externalUrl) {
      window.open(opp.externalUrl, '_blank');
      return;
    }
    try {
      const { data } = await API.post(`/opportunities/${opp._id}/register-click`);
      window.open(data.redirectUrl, '_blank');
      setActiveModal(opp);
    } catch { toast.error('Redirect failed'); }
  };

  const confirmRegistration = async (id) => {
    try {
      await API.post(`/opportunities/${id}/mark-registered`);
      toast.success('Registration confirmed!');
      setActiveModal(null);
      fetchOpportunities();
    } catch { toast.error('Update failed'); }
  };

  const currentTab   = TABS.find(t => t.id === activeTab);
  const staticCards  = STATIC_PLATFORMS[activeTab] || [];
  const dbFiltered   = dbOpps.filter(o =>
    activeTab === 'internship' ? o.type === 'Internship' :
    activeTab === 'hackathon'  ? o.type === 'Hackathon'  :
    activeTab === 'job'        ? o.type === 'Job'        : false
  );

  return (
    <div style={s.page}>

      {/* ── Header ── */}
      <div style={s.header}>
        <div>
          <h1 style={s.headerTitle}>Opportunity Hub</h1>
          <p style={s.headerSub}>Discover internships, hackathons, contests, mentorship & jobs</p>
        </div>
        <form onSubmit={handleSearch} style={s.searchForm}>
          <div style={s.searchBox}>
            <svg width="16" height="16" fill="none" stroke="#94a3b8" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input
              style={s.searchInput}
              placeholder="Search opportunities..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            <button type="submit" style={s.searchBtn}>Search</button>
          </div>
        </form>
      </div>

      {/* ── Tab Bar ── */}
      <div style={s.tabBar}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{ ...s.tab, ...(activeTab === tab.id ? { ...s.tabActive, borderColor: tab.color, color: tab.color, background: tab.bg } : {}) }}
          >
            <span style={s.tabIcon}>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Platform Cards Grid ── */}
      <div style={s.sectionLabel}>
        <span style={{ ...s.dot, background: currentTab.color }} />
        Top Platforms for {currentTab.label}
      </div>

      <div style={s.grid}>
        {staticCards.map(({ key, tag, desc }) => {
          const p = PLATFORMS[key];
          return (
            <a key={key} href={p.url} target="_blank" rel="noreferrer" style={s.card} className="opp-card">
              <div style={s.cardTop}>
                <div style={s.logoWrap}>
                  <img
                    src={p.logo}
                    alt={p.name}
                    style={s.logo}
                    onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                  />
                  <div style={{ ...s.logoFallback, background: p.color, display: 'none' }}>
                    {p.name[0]}
                  </div>
                </div>
                <span style={{ ...s.tag, background: currentTab.bg, color: currentTab.color }}>{tag}</span>
              </div>
              <div style={s.cardName}>{p.name}</div>
              <div style={s.cardDesc}>{desc}</div>
              <div style={{ ...s.visitBtn, borderColor: currentTab.color, color: currentTab.color }}>
                Visit Platform →
              </div>
            </a>
          );
        })}
      </div>

      {/* ── DB Opportunities (if any) ── */}
      {!loading && dbFiltered.length > 0 && (
        <>
          <div style={{ ...s.sectionLabel, marginTop: 40 }}>
            <span style={{ ...s.dot, background: '#64748b' }} />
            Live Opportunities
          </div>
          <div style={s.grid}>
            {dbFiltered.map(opp => (
              <DbCard key={opp._id} opp={opp} onApply={handleApply} tabColor={currentTab.color} tabBg={currentTab.bg} />
            ))}
          </div>
        </>
      )}

      {/* ── Web Profiles Section ── */}
      <div style={s.profileSection}>
        <div style={s.profileHeader}>
          <div>
            <div style={s.sectionLabel}><span style={{ ...s.dot, background: '#6366f1' }} />Build Your Web Presence</div>
            <p style={s.profileSub}>Maintain active profiles on these platforms to stand out to recruiters</p>
          </div>
        </div>
        <div style={s.profileGrid}>
          {WEB_PROFILES.map(p => (
            <a key={p.name} href={p.url} target="_blank" rel="noreferrer" style={s.profileCard} className="opp-profile-card">
              <div style={{ ...s.profileLogoWrap, borderColor: p.color + '33' }}>
                <img
                  src={p.logo}
                  alt={p.name}
                  style={s.profileLogo}
                  onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                />
                <div style={{ ...s.logoFallback, background: p.color, display: 'none', width: 32, height: 32, fontSize: 14 }}>
                  {p.name[0]}
                </div>
              </div>
              <div style={s.profileName}>{p.name}</div>
              <div style={s.profileDesc}>{p.desc}</div>
            </a>
          ))}
        </div>
      </div>

      {/* ── Confirm Modal ── */}
      {activeModal && (
        <div style={s.overlay}>
          <div style={s.modal}>
            <div style={s.modalIcon}>🎯</div>
            <h3 style={s.modalTitle}>Confirm Registration</h3>
            <p style={s.modalText}>Did you complete registration for <strong>{activeModal.title}</strong>?</p>
            <div style={s.modalActions}>
              <button style={s.btnSecondary} onClick={() => setActiveModal(null)}>Not Yet</button>
              <button style={s.btnPrimary} onClick={() => confirmRegistration(activeModal._id)}>Yes, Registered</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── DB Opportunity Card ──────────────────────────────────────────────────────
const DbCard = ({ opp, onApply, tabColor, tabBg }) => (
  <div style={s.card}>
    <div style={s.cardTop}>
      <div style={{ ...s.logoWrap, background: tabBg }}>
        <span style={{ fontSize: 18 }}>
          {opp.type === 'Hackathon' ? '⚡' : opp.type === 'Internship' ? '🎓' : '💼'}
        </span>
      </div>
      {opp.matchScore && (
        <span style={{ ...s.tag, background: opp.matchScore >= 80 ? '#dcfce7' : '#fef9c3', color: opp.matchScore >= 80 ? '#166534' : '#854d0e' }}>
          {opp.matchScore}% Match
        </span>
      )}
    </div>
    <div style={s.cardName}>{opp.title}</div>
    <div style={s.cardDesc}>
      {opp.platform && <span style={{ color: tabColor, fontWeight: 600 }}>{opp.platform} · </span>}
      {opp.deadline && `Deadline: ${new Date(opp.deadline).toLocaleDateString()}`}
    </div>
    {opp.reward && <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>💰 {opp.reward}</div>}
    <button
      style={{ ...s.visitBtn, borderColor: tabColor, color: 'white', background: tabColor, marginTop: 12, cursor: 'pointer', border: 'none', borderRadius: 8, padding: '8px 16px', fontWeight: 600, fontSize: 13 }}
      onClick={() => onApply(opp)}
    >
      Apply Now →
    </button>
  </div>
);

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = {
  page:         { padding: '24px', fontFamily: "'Inter', -apple-system, sans-serif", color: '#1e293b', maxWidth: 1200, margin: '0 auto' },
  header:       { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, flexWrap: 'wrap', gap: 16 },
  headerTitle:  { fontSize: 26, fontWeight: 800, margin: 0, color: '#0f172a' },
  headerSub:    { fontSize: 14, color: '#64748b', margin: '4px 0 0' },
  searchForm:   { flexShrink: 0 },
  searchBox:    { display: 'flex', alignItems: 'center', gap: 10, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: '8px 12px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
  searchInput:  { border: 'none', outline: 'none', fontSize: 14, color: '#1e293b', width: 220, background: 'transparent' },
  searchBtn:    { background: '#6366f1', color: '#fff', border: 'none', borderRadius: 7, padding: '6px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer' },

  tabBar:       { display: 'flex', gap: 8, marginBottom: 28, flexWrap: 'wrap' },
  tab:          { display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px', background: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 10, fontSize: 14, fontWeight: 600, color: '#64748b', cursor: 'pointer', transition: 'all 0.15s' },
  tabActive:    { fontWeight: 700 },
  tabIcon:      { fontSize: 16 },

  sectionLabel: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 16 },
  dot:          { width: 8, height: 8, borderRadius: '50%', flexShrink: 0 },

  grid:         { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 },
  card:         { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 20, textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', gap: 8, transition: 'box-shadow 0.2s, transform 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', cursor: 'pointer' },
  cardTop:      { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  logoWrap:     { width: 44, height: 44, borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 },
  logo:         { width: 28, height: 28, objectFit: 'contain' },
  logoFallback: { width: 28, height: 28, borderRadius: 6, alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 16 },
  tag:          { fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 6, whiteSpace: 'nowrap' },
  cardName:     { fontSize: 15, fontWeight: 700, color: '#0f172a' },
  cardDesc:     { fontSize: 13, color: '#64748b', lineHeight: 1.5, flexGrow: 1 },
  visitBtn:     { display: 'inline-block', marginTop: 8, fontSize: 13, fontWeight: 600, border: '1.5px solid', borderRadius: 8, padding: '7px 14px', textAlign: 'center', textDecoration: 'none', transition: 'background 0.15s' },

  profileSection: { marginTop: 48, background: '#f8fafc', borderRadius: 16, padding: 28, border: '1px solid #e2e8f0' },
  profileHeader:  { marginBottom: 20 },
  profileSub:     { fontSize: 13, color: '#64748b', margin: '4px 0 0' },
  profileGrid:    { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 },
  profileCard:    { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '16px 12px', textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center', transition: 'box-shadow 0.15s', boxShadow: '0 1px 2px rgba(0,0,0,0.04)' },
  profileLogoWrap:{ width: 48, height: 48, borderRadius: 12, background: '#f8fafc', border: '1.5px solid', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  profileLogo:    { width: 30, height: 30, objectFit: 'contain' },
  profileName:    { fontSize: 13, fontWeight: 700, color: '#0f172a' },
  profileDesc:    { fontSize: 11, color: '#94a3b8', lineHeight: 1.4 },

  overlay:      { position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' },
  modal:        { background: '#fff', borderRadius: 16, padding: 32, maxWidth: 400, width: '90%', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.15)' },
  modalIcon:    { fontSize: 40, marginBottom: 12 },
  modalTitle:   { fontSize: 20, fontWeight: 800, margin: '0 0 8px', color: '#0f172a' },
  modalText:    { fontSize: 14, color: '#64748b', margin: '0 0 24px' },
  modalActions: { display: 'flex', gap: 12, justifyContent: 'center' },
  btnPrimary:   { background: '#6366f1', color: '#fff', border: 'none', borderRadius: 9, padding: '10px 24px', fontWeight: 700, fontSize: 14, cursor: 'pointer' },
  btnSecondary: { background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: 9, padding: '10px 24px', fontWeight: 700, fontSize: 14, cursor: 'pointer' },
};

export default StudentOpportunities;
