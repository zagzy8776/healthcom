import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  HeartPulse, Search, Bell, Plus, Home, Users, Compass, MessageCircle,
  UserRound, Menu, X, Image, Link2, ArrowBigUp, MessageSquare, Share2,
  Bookmark, MoreHorizontal, Droplets, Salad, Dumbbell, Brain, Moon,
  Heart, ShieldCheck, Sparkles, LogIn, LogOut, Settings, Send, Globe2
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from './supabase';
import './styles.css';

const communitySeed = [
  { id:'healthy-food', name:'Healthy Food', icon:'🥗', description:'Recipes, nutrition and everyday food choices.', members:'24.8k', color:'peach' },
  { id:'water', name:'Water & Hydration', icon:'💧', description:'Hydration, drinking water and water quality.', members:'18.2k', color:'blue' },
  { id:'fitness', name:'Fitness & Exercise', icon:'🏃', description:'Movement, training and active living.', members:'31.5k', color:'green' },
  { id:'mental-wellness', name:'Mental Wellness', icon:'🧠', description:'Emotional wellbeing, stress and support.', members:'12.6k', color:'lilac' },
  { id:'sleep', name:'Sleep & Recovery', icon:'🌙', description:'Rest, routines and better sleep habits.', members:'9.4k', color:'navy' },
  { id:'general-health', name:'General Health', icon:'❤️', description:'Health education and healthy living.', members:'42.1k', color:'rose' },
  { id:'skin-care', name:'Skin & Personal Care', icon:'✨', description:'Skin health and evidence-informed care.', members:'8.7k', color:'peach' },
  { id:'healthy-ageing', name:'Healthy Ageing', icon:'🌿', description:'Healthy habits through every life stage.', members:'6.1k', color:'green' }
];

const starterPosts = [
  { id:'p1', author:'Maya Green', handle:'@mayagreen', initials:'MG', community:'Healthy Food', communityId:'healthy-food', created:'18 min ago', title:'What is one simple way you add more vegetables to your meals?', body:'I have started adding spinach, carrots or tomatoes to meals I already enjoy. It makes eating a variety of foods feel easier. What works for you?', votes:42, comments:12, tag:'🥗' },
  { id:'p2', author:'Daniel Okafor', handle:'@danokafor', initials:'DO', community:'Water & Hydration', communityId:'water', created:'46 min ago', title:'A little reminder to keep water nearby 💧', body:'Keeping a reusable water bottle on my desk helps me remember to drink throughout the day. Hydration needs vary from person to person, but this small habit works for me.', votes:28, comments:8, tag:'💧' },
  { id:'p3', author:'Aisha Khan', handle:'@aishak', initials:'AK', community:'Fitness & Exercise', communityId:'fitness', created:'2 hours ago', title:'Enjoyable movement counts too', body:'A walk, dancing to a favourite song or stretching can all be ways to move your body. What kind of movement do you actually look forward to?', votes:76, comments:19, tag:'🏃' },
  { id:'p4', author:'HealthCom Team', handle:'@healthcom', initials:'HC', community:'General Health', communityId:'general-health', created:'4 hours ago', title:'Welcome to HealthCom — let’s learn together', body:'This is a space for respectful conversations about healthy living. Share experiences, ask questions and support one another. Community posts are not a diagnosis or a replacement for professional care.', votes:115, comments:24, tag:'❤️', pinned:true }
];

const readStore = (key, fallback) => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
};

function App() {
  const [posts, setPosts] = useState(() => readStore('hc_posts', starterPosts));
  const [joined, setJoined] = useState(() => readStore('hc_joined', ['healthy-food','water']));
  const [votes, setVotes] = useState(() => readStore('hc_votes', []));
  const [saved, setSaved] = useState(() => readStore('hc_saved', []));
  const [activeNav, setActiveNav] = useState('Home');
  const [feedMode, setFeedMode] = useState('Worldwide');
  const [selectedCommunity, setSelectedCommunity] = useState(null);
  const [query, setQuery] = useState('');
  const [showComposer, setShowComposer] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [toast, setToast] = useState('');
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('signup');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [postCommunity, setPostCommunity] = useState('healthy-food');
  const [commentingOn, setCommentingOn] = useState(null);
  const [commentText, setCommentText] = useState('');

  useEffect(() => { localStorage.setItem('hc_posts', JSON.stringify(posts)); }, [posts]);
  useEffect(() => { localStorage.setItem('hc_joined', JSON.stringify(joined)); }, [joined]);
  useEffect(() => { localStorage.setItem('hc_votes', JSON.stringify(votes)); }, [votes]);
  useEffect(() => { localStorage.setItem('hc_saved', JSON.stringify(saved)); }, [saved]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const filteredPosts = useMemo(() => {
    let result = [...posts];
    if (selectedCommunity) result = result.filter(p => p.communityId === selectedCommunity.id);
    else if (feedMode === 'Following') result = result.filter(p => joined.includes(p.communityId));
    else if (feedMode === 'Popular') result.sort((a,b) => b.votes - a.votes);
    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter(p => [p.title,p.body,p.author,p.community].some(v => v.toLowerCase().includes(q)));
    }
    return result;
  }, [posts, selectedCommunity, feedMode, joined, query]);

  const notify = message => setToast(message);
  const toggleJoin = id => {
    const community = communitySeed.find(c => c.id === id);
    setJoined(current => current.includes(id) ? current.filter(x => x !== id) : [...current,id]);
    notify(joined.includes(id) ? 'You left the community.' : 'You joined ' + community?.name + '.');
  };
  const toggleVote = id => setVotes(current => current.includes(id) ? current.filter(x => x !== id) : [...current,id]);
  const toggleSave = id => setSaved(current => current.includes(id) ? current.filter(x => x !== id) : [...current,id]);
  const createPost = async event => {
    event.preventDefault();
    if (!postTitle.trim() || !postBody.trim()) return notify('Add a title and message before publishing.');
    if (!user && isSupabaseConfigured) return notify('Please sign in to publish a post.');
    const community = communitySeed.find(c => c.id === postCommunity) || communitySeed[0];
    const newPost = {
      id: crypto.randomUUID(), author: user?.user_metadata?.full_name || 'You',
      handle: user?.email ? '@' + user.email.split('@')[0] : '@guest',
      initials: (user?.user_metadata?.full_name || 'You').slice(0,2).toUpperCase(),
      community: community.name, communityId: community.id, created:'Just now',
      title:postTitle.trim(), body:postBody.trim(), votes:0, comments:0, tag:community.icon
    };
    if (supabase) {
      const { error } = await supabase.from('posts').insert({
        id:newPost.id, author_id:user.id, community_id:community.id,
        title:newPost.title, body:newPost.body
      });
      if (error) return notify(error.message);
    }
    setPosts(current => [newPost,...current]);
    setJoined(current => current.includes(community.id) ? current : [...current,community.id]);
    setPostTitle(''); setPostBody(''); setShowComposer(false); setSelectedCommunity(null); setFeedMode('Worldwide');
    notify('Your post is live in the worldwide feed.');
  };

  const submitAuth = async event => {
    event.preventDefault();
    if (!authEmail || !authPassword) return notify('Enter your email and password.');
    if (!supabase) return notify('Connect Supabase in .env to enable real accounts. Demo mode is available without sign-in.');
    const result = authMode === 'signup'
      ? await supabase.auth.signUp({ email:authEmail, password:authPassword, options:{ data:{ full_name:authName } } })
      : await supabase.auth.signInWithPassword({ email:authEmail, password:authPassword });
    if (result.error) return notify(result.error.message);
    setShowAuth(false); notify(authMode === 'signup' ? 'Check your email to confirm your account.' : 'Welcome back to HealthCom.');
  };

  const signOut = async () => { if (supabase) await supabase.auth.signOut(); setUser(null); notify('You have signed out.'); };
  const goHome = () => { setSelectedCommunity(null); setFeedMode('Worldwide'); setActiveNav('Home'); setShowMobileMenu(false); };
  const chooseCommunity = c => { setSelectedCommunity(c); setActiveNav('Communities'); setShowMobileMenu(false); };

  return <div className="app-shell">
    <header className="topbar">
      <div className="topbar-inner">
        <button className="mobile-menu-btn icon-btn" onClick={() => setShowMobileMenu(!showMobileMenu)} aria-label="Open menu">{showMobileMenu ? <X/> : <Menu/>}</button>
        <button className="brand" onClick={goHome}><span className="brand-mark"><HeartPulse size={23}/></span><span>Health<span>Com</span></span></button>
        <label className="searchbox"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search communities, topics and people"/><kbd>⌘ K</kbd></label>
        <div className="top-actions">
          <button className="icon-btn notification-btn" onClick={()=>notify('You’re all caught up!')} aria-label="Notifications"><Bell size={19}/><i/></button>
          {user ? <button className="user-chip" onClick={signOut}><span className="avatar small">{(user.user_metadata?.full_name || user.email || 'U').slice(0,1).toUpperCase()}</span><span>{user.user_metadata?.full_name || 'Account'}</span><LogOut size={15}/></button> : <button className="btn btn-primary sign-in" onClick={()=>setShowAuth(true)}>Log in <span className="login-extra">/ Sign up</span></button>}
        </div>
      </div>
    </header>

    <div className="app-layout">
      <aside className={'left-sidebar ' + (showMobileMenu?'open':'')}>
        <div className="side-nav">
          <button className={'nav-link '+(activeNav==='Home'?'active':'')} onClick={goHome}><Home size={19}/> Home feed</button>
          <button className={'nav-link '+(activeNav==='Communities'?'active':'')} onClick={()=>{setSelectedCommunity(null);setActiveNav('Communities')}}><Users size={19}/> Communities</button>
          <button className="nav-link" onClick={()=>setShowComposer(true)}><Plus size={19}/> Create a post</button>
          <button className="nav-link" onClick={()=>notify('Direct messages are coming in a future release.')}><MessageCircle size={19}/> Messages <span className="soon">Soon</span></button>
          <button className="nav-link" onClick={()=>notify('You’re all caught up!')}><Bell size={19}/> Notifications</button>
        </div>
        <div className="sidebar-heading"><span>YOUR COMMUNITIES</span><button onClick={()=>setActiveNav('Communities')} aria-label="Add community"><Plus size={16}/></button></div>
        <div className="joined-list">
          {communitySeed.filter(c=>joined.includes(c.id)).map(c=><button key={c.id} className={'joined-item '+(selectedCommunity?.id===c.id?'selected':'')} onClick={()=>chooseCommunity(c)}><span className={'community-emoji '+c.color}>{c.icon}</span><span>{c.name}</span></button>)}
          {!joined.length && <p className="muted tiny">Join communities to see them here.</p>}
        </div>
        <div className="sidebar-bottom"><div className="safety-mini"><ShieldCheck size={17}/><span>Kind, helpful and evidence-aware conversations make a healthier community.</span></div><p>About · Guidelines · Privacy</p><small>© 2026 HealthCom</small></div>
      </aside>

      <main className="feed-column">
        <section className="hero-banner">
          <div className="hero-copy"><div className="eyebrow"><Globe2 size={14}/> A HEALTHIER WORLD, TOGETHER</div><h1>Your health.<br/><em>Your community.</em></h1><p>Discover ideas, share experiences and learn healthier ways to live — together.</p><div className="hero-buttons"><button className="btn btn-white" onClick={()=>setActiveNav('Communities')}>Explore communities <Compass size={16}/></button><button className="hero-link" onClick={()=>setShowComposer(true)}>Share your story <Plus size={16}/></button></div></div>
          <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-heart"><HeartPulse size={62}/></div><span className="float-bubble bubble-one">🥗</span><span className="float-bubble bubble-two">💧</span><span className="float-bubble bubble-three">🌿</span><span className="float-bubble bubble-four">💚</span></div>
        </section>

        <div className="feed-heading"><div><div className="section-kicker">THE COMMUNITY</div><h2>{selectedCommunity ? selectedCommunity.name : activeNav==='Communities' ? 'Find your people' : 'Your worldwide feed'}</h2><p>{selectedCommunity ? selectedCommunity.description : 'Fresh conversations from health communities around the world.'}</p></div>{selectedCommunity && <button className="btn btn-outline" onClick={()=>setSelectedCommunity(null)}>Clear filter <X size={15}/></button>}</div>

        {activeNav==='Communities' && !selectedCommunity && <section className="community-grid">{communitySeed.map(c=><article className="community-card" key={c.id}><div className={'community-card-icon '+c.color}>{c.icon}</div><h3>{c.name}</h3><p>{c.description}</p><div className="community-card-foot"><span>{c.members} members</span><button className={'btn '+(joined.includes(c.id)?'btn-joined':'btn-outline')} onClick={()=>toggleJoin(c.id)}>{joined.includes(c.id)?'Joined':'Join community'}</button></div></article>)}</section>}

        <div className="feed-controls"><div className="feed-tabs"><button className={feedMode==='Worldwide'?'active':''} onClick={()=>{setFeedMode('Worldwide');setSelectedCommunity(null)}}><Globe2 size={15}/> Worldwide</button><button className={feedMode==='Following'?'active':''} onClick={()=>{setFeedMode('Following');setSelectedCommunity(null)}}><Users size={15}/> Following</button><button className={feedMode==='Popular'?'active':''} onClick={()=>{setFeedMode('Popular');setSelectedCommunity(null)}}><Sparkles size={15}/> Popular</button></div><button className="btn btn-primary create-btn" onClick={()=>setShowComposer(true)}><Plus size={17}/> Create post</button></div>

        <button className="quick-composer" onClick={()=>setShowComposer(true)}><span className="avatar">HC</span><span>Share something helpful with the community...</span><Image size={18}/></button>

        <div className="posts-list">
          {filteredPosts.length ? filteredPosts.map(post=><article className="post-card" key={post.id}>
            <div className="post-top"><div className="avatar">{post.initials}</div><div className="post-author"><strong>{post.author} {post.pinned && <span className="verified"><ShieldCheck size={13}/> Official</span>}</strong><span>{post.handle} · {post.created}</span></div><button className="icon-btn more-btn" onClick={()=>notify('Post options will be available soon.')}><MoreHorizontal size={20}/></button></div>
            <button className="post-community" onClick={()=>chooseCommunity(communitySeed.find(c=>c.id===post.communityId) || communitySeed[0])}>{post.tag} {post.community} <span>· Community</span></button>
            <h3>{post.title}</h3><p className="post-body">{post.body}</p>
            <div className="post-actions"><button className={votes.includes(post.id)?'voted':''} onClick={()=>toggleVote(post.id)}><ArrowBigUp size={19} fill={votes.includes(post.id)?'currentColor':'none'}/><span>{post.votes+(votes.includes(post.id)?1:0)} Helpful</span></button><button onClick={()=>setCommentingOn(commentingOn===post.id?null:post.id)}><MessageSquare size={17}/><span>{post.comments} Comments</span></button><button onClick={()=>{navigator.clipboard?.writeText(window.location.href);notify('Link copied.')}}><Share2 size={17}/><span>Share</span></button><button className={'save-action '+(saved.includes(post.id)?'saved':'')} onClick={()=>toggleSave(post.id)}><Bookmark size={17} fill={saved.includes(post.id)?'currentColor':'none'}/></button></div>
            {commentingOn===post.id && <div className="comment-box"><input value={commentText} onChange={e=>setCommentText(e.target.value)} placeholder="Add a thoughtful comment..." onKeyDown={e=>{if(e.key==='Enter'&&commentText.trim()){notify('Comments will be saved when the comments service is connected.');setCommentText('')}}}/><button onClick={()=>{if(commentText.trim()){notify('Comments will be saved when the comments service is connected.');setCommentText('')}}}><Send size={16}/></button></div>}
          </article>) : <div className="empty-state"><div>🔎</div><h3>No conversations found</h3><p>Try another search or start a new conversation.</p><button className="btn btn-primary" onClick={()=>setShowComposer(true)}>Create a post</button></div>}
        </div>
        <div className="medical-note"><ShieldCheck size={16}/><span>HealthCom is a community for learning and support, not a substitute for professional medical advice.</span></div>
      </main>

      <aside className="right-sidebar">
        <section className="right-card community-suggestions"><div className="right-card-title"><h3>Discover communities</h3><button onClick={()=>setActiveNav('Communities')}>See all</button></div>{communitySeed.slice(0,5).map(c=><div className="suggestion" key={c.id}><span className={'community-emoji '+c.color}>{c.icon}</span><div className="suggestion-info"><strong>{c.name}</strong><small>{c.members} members</small></div><button className={'join-mini '+(joined.includes(c.id)?'is-joined':'')} onClick={()=>toggleJoin(c.id)}>{joined.includes(c.id)?'✓':'+'}</button></div>)}</section>
        <section className="right-card daily-card"><div className="daily-icon"><Sparkles size={18}/></div><div className="section-kicker">A LITTLE REMINDER</div><h3>Small steps matter.</h3><p>Choose one positive, realistic habit today. Progress is built one step at a time.</p></section>
        <section className="right-card community-rules"><h3><Heart size={17}/> Our community promise</h3><ul><li>Be kind and respectful.</li><li>Share experiences, not diagnoses.</li><li>Check sources before sharing health claims.</li><li>Protect your personal information.</li></ul><button onClick={()=>notify('Community guidelines will be published with the full release.')}>Read community guidelines <span>→</span></button></section>
        <div className="right-footer">About HealthCom · Guidelines · Privacy<br/>© 2026 HealthCom. Built for healthier connections.</div>
      </aside>
    </div>

    <nav className="mobile-nav"><button onClick={goHome} className={activeNav==='Home'?'active':''}><Home/><span>Home</span></button><button onClick={()=>setActiveNav('Communities')} className={activeNav==='Communities'?'active':''}><Users/><span>Groups</span></button><button className="mobile-create" onClick={()=>setShowComposer(true)}><Plus/><span>Create</span></button><button onClick={()=>notify('Messages are coming soon.')}><MessageCircle/><span>Messages</span></button><button onClick={()=>setShowAuth(true)}><UserRound/><span>Profile</span></button></nav>

    {showComposer && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowComposer(false)}}><section className="modal"><div className="modal-header"><div><span className="section-kicker">START A CONVERSATION</span><h2>Create a post</h2></div><button className="icon-btn" onClick={()=>setShowComposer(false)}><X/></button></div><form onSubmit={createPost}><label>Community<select value={postCommunity} onChange={e=>setPostCommunity(e.target.value)}>{communitySeed.map(c=><option value={c.id} key={c.id}>{c.icon} {c.name}</option>)}</select></label><label>Post title<input value={postTitle} onChange={e=>setPostTitle(e.target.value)} placeholder="What would you like to talk about?" maxLength={180} required/></label><label>Your message<textarea value={postBody} onChange={e=>setPostBody(e.target.value)} placeholder="Share a question, helpful tip or personal experience..." rows={5} required/></label><div className="composer-safety"><ShieldCheck size={16}/> Please avoid sharing private medical details or presenting personal experiences as medical advice.</div><div className="modal-footer"><button type="button" className="btn btn-outline" onClick={()=>setShowComposer(false)}>Cancel</button><button className="btn btn-primary" type="submit">Publish post <Send size={16}/></button></div></form></section></div>}

    {showAuth && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowAuth(false)}}><section className="modal auth-modal"><div className="modal-header"><div><span className="section-kicker">WELCOME TO HEALTHCOM</span><h2>{authMode==='signup'?'Join the community':'Welcome back'}</h2><p>{isSupabaseConfigured?'Use your account to join conversations worldwide.':'Demo preview is open. Connect Supabase to enable secure accounts.'}</p></div><button className="icon-btn" onClick={()=>setShowAuth(false)}><X/></button></div><form onSubmit={submitAuth}>{authMode==='signup'&&<label>Your name<input value={authName} onChange={e=>setAuthName(e.target.value)} placeholder="Full name"/></label>}<label>Email address<input type="email" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} placeholder="you@example.com" required/></label><label>Password<input type="password" value={authPassword} onChange={e=>setAuthPassword(e.target.value)} placeholder="At least 8 characters" minLength={8} required/></label><button className="btn btn-primary full-width" type="submit">{authMode==='signup'?'Create free account':'Log in'} <LogIn size={16}/></button></form><p className="auth-switch">{authMode==='signup'?'Already a member?':'New to HealthCom?'} <button onClick={()=>setAuthMode(authMode==='signup'?'login':'signup')}>{authMode==='signup'?'Log in':'Create an account'}</button></p></section></div>}

    {toast && <div className="toast"><span>✓</span>{toast}</div>}
  </div>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);
