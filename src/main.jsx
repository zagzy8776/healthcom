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
  const [postImage, setPostImage] = useState(null);
  const [uploadingPost, setUploadingPost] = useState(false);
  const [commentingOn, setCommentingOn] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState({});
  const [loadingFeed, setLoadingFeed] = useState(false);
  const [profile, setProfile] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileUsername, setProfileUsername] = useState('');
  const [profileBio, setProfileBio] = useState('');
  const [showMessages, setShowMessages] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messageRows, setMessageRows] = useState([]);
  const [messageDraft, setMessageDraft] = useState('');
  const [notificationRows, setNotificationRows] = useState([]);
  const [messageLoading, setMessageLoading] = useState(false);
  const [userRoles, setUserRoles] = useState([]);
  const [moderationReports, setModerationReports] = useState([]);
  const [expertApplications, setExpertApplications] = useState([]);
  const [showModeration, setShowModeration] = useState(false);
  const [showExpertForm, setShowExpertForm] = useState(false);
  const [expertCredentials, setExpertCredentials] = useState('');
  const [expertCountry, setExpertCountry] = useState('');
  const [expertRegistration, setExpertRegistration] = useState('');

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
    if (!supabase) return;
    let cancelled = false;
    const loadRemote = async () => {
      setLoadingFeed(true);
      const { data: rows, error } = await supabase.from('posts')
        .select('id,author_id,community_id,title,body,image_url,created_at')
        .eq('status','published').order('created_at',{ascending:false}).limit(60);
      if (!cancelled && !error && rows) {
        const authorIds = [...new Set(rows.map(row => row.author_id))];
        const { data: people } = authorIds.length
          ? await supabase.from('profiles').select('id,full_name,username,avatar_url').in('id',authorIds)
          : { data: [] };
        const peopleById = Object.fromEntries((people || []).map(person => [person.id,person]));
        const postIds = rows.map(row => row.id);
        const [{ data: voteRows }, { data: commentRows }, { data: saveRows }] = await Promise.all([
          supabase.from('post_votes').select('post_id,user_id').in('post_id',postIds),
          supabase.from('comments').select('post_id').eq('status','published').in('post_id',postIds),
          user ? supabase.from('post_saves').select('post_id').eq('user_id',user.id).in('post_id',postIds) : Promise.resolve({data:[]})
        ]);
        const countByPost = {};
        (commentRows || []).forEach(item => countByPost[item.post_id]=(countByPost[item.post_id]||0)+1);
        const voteCount = {};
        (voteRows || []).forEach(item => voteCount[item.post_id]=(voteCount[item.post_id]||0)+1);
        const communityMap = Object.fromEntries(communitySeed.map(c=>[c.id,c]));
        const mapped = rows.map(row => {
          const person = peopleById[row.author_id] || {};
          const community = communityMap[row.community_id] || communitySeed[0];
          const name = person.full_name || 'HealthCom member';
          return {id:row.id,author:name,handle:person.username?'@'+person.username:'@member',initials:name.slice(0,2).toUpperCase(),community:community.name,communityId:row.community_id,created:new Date(row.created_at).toLocaleString(),title:row.title,body:row.body,imageUrl:row.image_url||null,votes:Math.max(0,(voteCount[row.id]||0)-((voteRows||[]).some(v=>v.post_id===row.id && v.user_id===user?.id)?1:0)),comments:countByPost[row.id]||0,tag:community.icon};
        });
        setPosts(mapped);
        setVotes((voteRows||[]).filter(v=>v.user_id===user?.id).map(v=>v.post_id));
        setSaved((saveRows||[]).map(v=>v.post_id));
      }
      if (!cancelled) setLoadingFeed(false);
    };
    loadRemote();
    return () => { cancelled=true; };
  }, [user?.id]);

  useEffect(() => {
    if (!supabase || !user) { setProfile(null); return; }
    supabase.from('profiles').select('*').eq('id',user.id).maybeSingle().then(({data})=>{setProfile(data||null);setProfileName(data?.full_name||user.user_metadata?.full_name||'');setProfileUsername(data?.username||'');setProfileBio(data?.bio||'');});
    supabase.from('community_members').select('community_id').eq('user_id',user.id).then(({data})=>{
      if (data) setJoined(data.map(row=>row.community_id));
    });
  }, [user?.id]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const filteredPosts = useMemo(() => {
    let result = [...posts];
    if (activeNav === 'Saved') result = result.filter(p => saved.includes(p.id));
    else if (selectedCommunity) result = result.filter(p => p.communityId === selectedCommunity.id);
    else if (feedMode === 'Following') result = result.filter(p => joined.includes(p.communityId));
    else if (feedMode === 'Popular') result.sort((a,b) => b.votes - a.votes);
    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter(p => [p.title,p.body,p.author,p.community].some(v => v.toLowerCase().includes(q)));
    }
    return result;
  }, [posts, selectedCommunity, feedMode, joined, query, activeNav, saved]);

  const notify = message => setToast(message);
  useEffect(() => {
    if (!supabase || !user) { setConversations([]); setNotificationRows([]); setUserRoles([]); setModerationReports([]); setExpertApplications([]); return; }
    let cancelled=false;
    const loadInbox=async()=>{
      const [{data:memberships},{data:alerts},{data:roles}]=await Promise.all([
        supabase.from('conversation_members').select('conversation_id').eq('user_id',user.id),
        supabase.from('notifications').select('id,kind,title,body,link,read_at,created_at').eq('user_id',user.id).order('created_at',{ascending:false}).limit(40),
        supabase.from('user_roles').select('role').eq('user_id',user.id)
      ]);
      if(cancelled)return;
      setNotificationRows(alerts||[]);
      const rolesList=(roles||[]).map(x=>x.role);
      setUserRoles(rolesList);
      if(rolesList.includes('admin')||rolesList.includes('moderator')){
        const [{data:reports},{data:applications}]=await Promise.all([
          supabase.from('reports').select('id,post_id,comment_id,reason,status,created_at').in('status',['open','reviewing']).order('created_at',{ascending:false}).limit(100),
          rolesList.includes('admin') ? supabase.from('expert_applications').select('id,user_id,full_name,credentials,registration_number,country,status,created_at').eq('status','pending').order('created_at',{ascending:false}).limit(100) : Promise.resolve({data:[]})
        ]);
        if(!cancelled){setModerationReports(reports||[]);setExpertApplications(applications||[]);}
      }
      const ids=[...new Set((memberships||[]).map(x=>x.conversation_id))];
      if(!ids.length){setConversations([]);return;}
      const {data:threads}=await supabase.from('conversations').select('id,title,is_group,updated_at').in('id',ids).order('updated_at',{ascending:false});
      if(cancelled)return;
      const {data:members}=await supabase.from('conversation_members').select('conversation_id,user_id').in('conversation_id',ids);
      const otherIds=[...new Set((members||[]).filter(x=>x.user_id!==user.id).map(x=>x.user_id))];
      const {data:people}=otherIds.length?await supabase.from('profiles').select('id,full_name,username').in('id',otherIds):{data:[]};
      const byId=Object.fromEntries((people||[]).map(p=>[p.id,p]));
      setConversations((threads||[]).map(t=>{const other=(members||[]).filter(x=>x.conversation_id===t.id&&x.user_id!==user.id).map(x=>byId[x.user_id]?.full_name||byId[x.user_id]?.username||'HealthCom member');return {...t,label:t.title||other.join(', ')||'Conversation'};}));
    };
    loadInbox();
    const channel=supabase.channel('healthcom-inbox-'+user.id).on('postgres_changes',{event:'*',schema:'public',table:'notifications',filter:'user_id=eq.'+user.id},()=>loadInbox()).subscribe();
    return ()=>{cancelled=true;supabase.removeChannel(channel);};
  },[user?.id]);

  useEffect(() => {
    if(!supabase||!activeConversation||!user)return;
    let cancelled=false;
    setMessageRows([]);
    const load=async()=>{
      setMessageLoading(true);
      const {data,error}=await supabase.from('messages').select('id,sender_id,body,created_at').eq('conversation_id',activeConversation.id).order('created_at',{ascending:true}).limit(150);
      if(!cancelled){if(error)notify(error.message);else setMessageRows(data||[]);setMessageLoading(false);}
    };
    load();
    const channel=supabase.channel('healthcom-chat-'+activeConversation.id).on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:'conversation_id=eq.'+activeConversation.id},payload=>setMessageRows(current=>current.some(x=>x.id===payload.new.id)?current:[...current,payload.new])).subscribe();
    return ()=>{cancelled=true;supabase.removeChannel(channel);};
  },[activeConversation?.id,user?.id]);

  useEffect(() => { const onKeyDown = event => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); document.querySelector('.searchbox input')?.focus(); } if (event.key === 'Escape') { setShowComposer(false); setShowAuth(false); setShowMobileMenu(false); setCommentingOn(null); } }; window.addEventListener('keydown',onKeyDown); return () => window.removeEventListener('keydown',onKeyDown); }, []);
  const reportPost = async postId => { if (!user) { setShowAuth(true); return notify('Sign in to report a post.'); } const reason = window.prompt('Tell us why you are reporting this post:'); if (!reason || reason.trim().length < 3) return; const {error} = await supabase.from('reports').insert({reporter_id:user.id,post_id:postId,reason:reason.trim()}); if (error) return notify(error.message); notify('Thank you. Your report has been sent to the moderation team.'); };
  const reportComment = async commentId => { if(!user){setShowAuth(true);return notify('Sign in to report a comment.');} const reason=window.prompt('Why are you reporting this comment?'); if(!reason||reason.trim().length<3)return; const {error}=await supabase.from('reports').insert({reporter_id:user.id,comment_id:commentId,reason:reason.trim()}); if(error)return notify(error.message);notify('Comment report sent to the moderation team.'); };
  const toggleJoin = async id => {
    const community = communitySeed.find(c => c.id === id);
    const alreadyJoined = joined.includes(id);
    if (supabase && user) {
      const result = alreadyJoined
        ? await supabase.from('community_members').delete().eq('community_id',id).eq('user_id',user.id)
        : await supabase.from('community_members').insert({community_id:id,user_id:user.id});
      if (result.error) return notify(result.error.message);
    } else if (isSupabaseConfigured) return setShowAuth(true), notify('Sign in to join communities.');
    setJoined(current => alreadyJoined ? current.filter(x => x !== id) : [...current,id]);
    notify(alreadyJoined ? 'You left the community.' : 'You joined ' + community?.name + '.');
  };
  const toggleVote = async id => {
    const alreadyVoted = votes.includes(id);
    if (supabase && user) {
      const result = alreadyVoted
        ? await supabase.from('post_votes').delete().eq('post_id',id).eq('user_id',user.id)
        : await supabase.from('post_votes').insert({post_id:id,user_id:user.id,value:1});
      if (result.error) return notify(result.error.message);
    } else if (isSupabaseConfigured) return setShowAuth(true), notify('Sign in to vote on posts.');
    setVotes(current => alreadyVoted ? current.filter(x => x !== id) : [...current,id]);
  };
  const toggleSave = async id => {
    const alreadySaved = saved.includes(id);
    if (supabase && user) {
      const result = alreadySaved
        ? await supabase.from('post_saves').delete().eq('post_id',id).eq('user_id',user.id)
        : await supabase.from('post_saves').insert({post_id:id,user_id:user.id});
      if (result.error) return notify(result.error.message);
    } else if (isSupabaseConfigured) return setShowAuth(true), notify('Sign in to save posts.');
    setSaved(current => alreadySaved ? current.filter(x => x !== id) : [...current,id]);
  };
  const loadComments = async postId => {
    if (!supabase) return;
    const {data,error}=await supabase.from('comments').select('id,body,created_at,author_id').eq('post_id',postId).eq('status','published').order('created_at');
    if (error) return notify(error.message);
    const ids=[...new Set((data||[]).map(c=>c.author_id))];
    const {data:people}=ids.length?await supabase.from('profiles').select('id,full_name,username').in('id',ids):{data:[]};
    const byId=Object.fromEntries((people||[]).map(p=>[p.id,p]));
    setComments(current=>({...current,[postId]:(data||[]).map(c=>({...c,author:byId[c.author_id]?.full_name||'Member'}))}));
  };
  const submitComment = async postId => {
    if (!commentText.trim()) return;
    if (supabase && !user) return setShowAuth(true), notify('Sign in to comment.');
    if (supabase) {
      const {error}=await supabase.from('comments').insert({post_id:postId,author_id:user.id,body:commentText.trim()});
      if (error) return notify(error.message);
      await loadComments(postId);
      setPosts(current=>current.map(p=>p.id===postId?{...p,comments:p.comments+1}:p));
    } else {
      setComments(current=>({...current,[postId]:[...(current[postId]||[]),{id:crypto.randomUUID(),author:'You',body:commentText.trim()}]}));
      setPosts(current=>current.map(p=>p.id===postId?{...p,comments:p.comments+1}:p));
    }
    setCommentText('');
  };
  const createPost = async event => {
    event.preventDefault();
    if (!postTitle.trim() || !postBody.trim()) return notify('Add a title and message before publishing.');
    if(postImage && (!['image/jpeg','image/png','image/webp','image/gif'].includes(postImage.type)||postImage.size>5*1024*1024)) return notify('Choose a JPG, PNG, WEBP or GIF image up to 5 MB.');
    if (!user && isSupabaseConfigured) return notify('Please sign in to publish a post.');
    const community = communitySeed.find(c => c.id === postCommunity) || communitySeed[0];
    const newPost = {
      id: crypto.randomUUID(), author: user?.user_metadata?.full_name || 'You',
      handle: user?.email ? '@' + user.email.split('@')[0] : '@guest',
      initials: (user?.user_metadata?.full_name || 'You').slice(0,2).toUpperCase(),
      community: community.name, communityId: community.id, created:'Just now',
      title:postTitle.trim(), body:postBody.trim(), imageUrl:null, votes:0, comments:0, tag:community.icon
    };
    let imageUrl=null;
    if(postImage && supabase && user){
      setUploadingPost(true);
      const filePath=user.id+'/'+newPost.id+'-'+postImage.name.replace(/[^a-zA-Z0-9._-]/g,'_');
      const {error:uploadError}=await supabase.storage.from('healthcom-media').upload(filePath,postImage,{upsert:true,contentType:postImage.type});
      if(uploadError){setUploadingPost(false);return notify(uploadError.message);}
      imageUrl=supabase.storage.from('healthcom-media').getPublicUrl(filePath).data.publicUrl;
    } else if(postImage && !supabase) return notify('Connect Supabase before uploading images.');
    if (supabase) {
      const { error } = await supabase.from('posts').insert({
        id:newPost.id, author_id:user.id, community_id:community.id,
        title:newPost.title, body:newPost.body, image_url:imageUrl
      });
      setUploadingPost(false);
      if (error) return notify(error.message);
    }
    newPost.imageUrl=imageUrl;
    setPosts(current => [newPost,...current]);
    setJoined(current => current.includes(community.id) ? current : [...current,community.id]);
    setPostTitle(''); setPostBody(''); setPostImage(null); setShowComposer(false); setSelectedCommunity(null); setFeedMode('Worldwide');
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

  const submitExpertApplication = async event => {
    event.preventDefault();
    if(!user||!supabase)return notify('Sign in and connect your HealthCom account first.');
    if(expertCredentials.trim().length<5||expertCountry.trim().length<2)return notify('Please complete your credentials and country.');
    const {error}=await supabase.from('expert_applications').insert({user_id:user.id,full_name:profileName||user.user_metadata?.full_name||'Member',credentials:expertCredentials.trim(),registration_number:expertRegistration.trim()||null,country:expertCountry.trim()});
    if(error)return notify(error.message);
    setShowExpertForm(false);setExpertCredentials('');setExpertCountry('');setExpertRegistration('');notify('Your expert application has been submitted for review.');
  };
  const reviewReport = async (report,action) => {
    if(!user||!supabase)return;
    if(action==='hide'&&report.post_id){const {error}=await supabase.from('posts').update({status:'hidden'}).eq('id',report.post_id);if(error)return notify(error.message);}
    if(action==='hide'&&report.comment_id){const {error}=await supabase.from('comments').update({status:'hidden'}).eq('id',report.comment_id);if(error)return notify(error.message);}
    const nextStatus=action==='dismiss'?'dismissed':'resolved';
    const {error}=await supabase.from('reports').update({status:nextStatus}).eq('id',report.id);
    if(error)return notify(error.message);
    await supabase.from('moderation_actions').insert({moderator_id:user.id,report_id:report.id,target_post_id:report.post_id,target_comment_id:report.comment_id,action,notes:'Reviewed in HealthCom moderation centre'});
    setModerationReports(current=>current.filter(x=>x.id!==report.id));notify(action==='hide'?'Content hidden and report resolved.':'Report dismissed.');
  };
  const reviewExpert = async (application,approve) => {
    if(!user||!supabase)return;
    const {error}=await supabase.from('expert_applications').update({status:approve?'approved':'rejected',reviewer_id:user.id,reviewed_at:new Date().toISOString()}).eq('id',application.id);
    if(error)return notify(error.message);
    if(approve){const {error:roleError}=await supabase.from('user_roles').insert({user_id:application.user_id,role:'health_expert'});if(roleError&&roleError.code!=='23505')return notify(roleError.message);}
    setExpertApplications(current=>current.filter(x=>x.id!==application.id));notify(approve?'Expert application approved.':'Expert application declined.');
  };
  const openInbox = () => { if(!user){setShowAuth(true);return notify('Sign in to use private messages.');} setShowMessages(true);setShowMobileMenu(false); };
  const startConversation = async () => {
    if(!user||!supabase)return;
    const handle=window.prompt('Enter the exact username of the member you want to message (without @):');
    if(!handle?.trim())return;
    const {data:person,error:lookupError}=await supabase.from('profiles').select('id,full_name,username').eq('username',handle.trim().replace(/^@/,'')).maybeSingle();
    if(lookupError||!person)return notify('That username was not found.');
    if(person.id===user.id)return notify('You cannot start a conversation with yourself.');
    const {data:thread,error}=await supabase.from('conversations').insert({created_by:user.id,is_group:false}).select('id,title,is_group,updated_at').single();
    if(error)return notify(error.message);
    const {error:memberError}=await supabase.from('conversation_members').insert([{conversation_id:thread.id,user_id:user.id},{conversation_id:thread.id,user_id:person.id}]);
    if(memberError)return notify(memberError.message);
    const next={...thread,label:person.full_name||person.username||'Member'};
    setConversations(current=>[next,...current]);setActiveConversation(next);
  };
  const sendMessage = async event => {
    event.preventDefault();
    if(!messageDraft.trim()||!activeConversation||!user||!supabase)return;
    const body=messageDraft.trim();
    const {data,error}=await supabase.from('messages').insert({conversation_id:activeConversation.id,sender_id:user.id,body}).select('id,sender_id,body,created_at').single();
    if(error)return notify(error.message);
    setMessageRows(current=>current.some(x=>x.id===data.id)?current:[...current,data]);setMessageDraft('');
  };
  const openAlerts = async () => {
    if(!user){setShowAuth(true);return notify('Sign in to view notifications.');}
    setShowNotifications(true);setShowMobileMenu(false);
    const unread=notificationRows.filter(n=>!n.read_at).map(n=>n.id);
    if(unread.length&&supabase){await supabase.from('notifications').update({read_at:new Date().toISOString()}).in('id',unread);setNotificationRows(current=>current.map(n=>({...n,read_at:n.read_at||new Date().toISOString()})));}
  };
  const signOut = async () => { if (supabase) await supabase.auth.signOut(); setUser(null); setShowProfile(false); notify('You have signed out.'); };
  const saveProfile = async event => { event.preventDefault(); if (!user || !supabase) return notify('Connect and sign in to edit your profile.'); const name=profileName.trim(); if (name.length<2) return notify('Please enter a name with at least two characters.'); const username=profileUsername.trim().toLowerCase().replace(/^@/,'');if(username&&!/^[a-z0-9_]{3,24}$/.test(username))return notify('Username must be 3–24 characters using letters, numbers or underscores.');const {error}=await supabase.from('profiles').update({full_name:name,username:username||null,bio:profileBio.trim()}).eq('id',user.id); if(error) return notify(error.message); await supabase.auth.updateUser({data:{full_name:name}}); setProfile(current=>({...current,full_name:name,username:username||null,bio:profileBio.trim()})); setShowProfile(false); notify('Your profile has been updated.'); };
  const goHome = () => { setSelectedCommunity(null); setFeedMode('Worldwide'); setActiveNav('Home'); setShowMobileMenu(false); };
  const chooseCommunity = c => { setSelectedCommunity(c); setActiveNav('Communities'); setShowMobileMenu(false); };

  return <div className="app-shell">
    <header className="topbar">
      <div className="topbar-inner">
        <button className="mobile-menu-btn icon-btn" onClick={() => setShowMobileMenu(!showMobileMenu)} aria-label="Open menu">{showMobileMenu ? <X/> : <Menu/>}</button>
        <button className="brand" onClick={goHome}><span className="brand-mark"><HeartPulse size={23}/></span><span>Health<span>Com</span></span></button>
        <label className="searchbox"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search communities, topics and people"/><kbd>⌘ K</kbd></label>
        <div className="top-actions">
          <button className="icon-btn notification-btn" onClick={openAlerts} aria-label="Notifications"><Bell size={19}/>{notificationRows.some(n=>!n.read_at)&&<i/>}</button>
          {user ? <button className="user-chip" onClick={()=>setShowProfile(true)}><span className="avatar small">{(user.user_metadata?.full_name || user.email || 'U').slice(0,1).toUpperCase()}</span><span>{user.user_metadata?.full_name || 'Account'}</span><LogOut size={15}/></button> : <button className="btn btn-primary sign-in" onClick={()=>setShowAuth(true)}>Log in <span className="login-extra">/ Sign up</span></button>}
        </div>
      </div>
    </header>

    <div className="app-layout">
      <aside className={'left-sidebar ' + (showMobileMenu?'open':'')}>
        <div className="side-nav">
          <button className={'nav-link '+(activeNav==='Home'?'active':'')} onClick={goHome}><Home size={19}/> Home feed</button>
          <button className={'nav-link '+(activeNav==='Communities'?'active':'')} onClick={()=>{setSelectedCommunity(null);setActiveNav('Communities')}}><Users size={19}/> Communities</button>
          <button className="nav-link" onClick={()=>setShowComposer(true)}><Plus size={19}/> Create a post</button>
          <button className={'nav-link '+(activeNav==='Saved'?'active':'')} onClick={()=>{setActiveNav('Saved');setSelectedCommunity(null);setShowMobileMenu(false)}}><Bookmark size={19}/> Saved posts</button>
          <button className="nav-link" onClick={openAlerts}><Bell size={19}/> Notifications {notificationRows.some(n=>!n.read_at)&&<span className="soon">New</span>}</button>
          <button className="nav-link" onClick={openInbox}><MessageCircle size={19}/> Messages</button>
          {(userRoles.includes('admin')||userRoles.includes('moderator'))&&<button className="nav-link" onClick={()=>{setShowModeration(true);setShowMobileMenu(false)}}><ShieldCheck size={19}/> Moderation</button>}
        </div>
        <div className="sidebar-heading"><span>YOUR COMMUNITIES</span><button onClick={()=>setActiveNav('Communities')} aria-label="Add community"><Plus size={16}/></button></div>
        <div className="joined-list">
          {communitySeed.filter(c=>joined.includes(c.id)).map(c=><button key={c.id} className={'joined-item '+(selectedCommunity?.id===c.id?'selected':'')} onClick={()=>chooseCommunity(c)}><span className={'community-emoji '+c.color}>{c.icon}</span><span>{c.name}</span></button>)}
          {!joined.length && <p className="muted tiny">Join communities to see them here.</p>}
        </div>
        <div className="sidebar-bottom"><div className="safety-mini"><ShieldCheck size={17}/><span>Kind, helpful and evidence-aware conversations make a healthier community.</span></div><p><a href="/community-guidelines.html">Guidelines</a> · <a href="/privacy.html">Privacy</a></p><small>© 2026 HealthCom</small></div>
      </aside>

      <main className="feed-column">
        <section className="hero-banner">
          <div className="hero-copy"><div className="eyebrow"><Globe2 size={14}/> A HEALTHIER WORLD, TOGETHER</div><h1>Your health.<br/><em>Your community.</em></h1><p>Discover ideas, share experiences and learn healthier ways to live — together.</p><div className="hero-buttons"><button className="btn btn-white" onClick={()=>setActiveNav('Communities')}>Explore communities <Compass size={16}/></button><button className="hero-link" onClick={()=>setShowComposer(true)}>Share your story <Plus size={16}/></button></div></div>
          <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-heart"><HeartPulse size={62}/></div><span className="float-bubble bubble-one">🥗</span><span className="float-bubble bubble-two">💧</span><span className="float-bubble bubble-three">🌿</span><span className="float-bubble bubble-four">💚</span></div>
        </section>

        <div className="feed-heading"><div><div className="section-kicker">THE COMMUNITY</div><h2>{selectedCommunity ? selectedCommunity.name : activeNav==='Communities' ? 'Find your people' : activeNav==='Saved' ? 'Saved posts' : 'Your worldwide feed'}</h2><p>{selectedCommunity ? selectedCommunity.description : activeNav==='Saved' ? 'Conversations you bookmarked to come back to.' : 'Fresh conversations from health communities around the world.'}</p></div>{selectedCommunity && <button className="btn btn-outline" onClick={()=>setSelectedCommunity(null)}>Clear filter <X size={15}/></button>}</div>

        {activeNav==='Communities' && !selectedCommunity && <section className="community-grid">{communitySeed.filter(c=>!query.trim() || (c.name+' '+c.description).toLowerCase().includes(query.toLowerCase())).map(c=><article className="community-card" key={c.id}><div className={'community-card-icon '+c.color}>{c.icon}</div><h3>{c.name}</h3><p>{c.description}</p><div className="community-card-foot"><span>{c.members} members</span><button className={'btn '+(joined.includes(c.id)?'btn-joined':'btn-outline')} onClick={()=>toggleJoin(c.id)}>{joined.includes(c.id)?'Joined':'Join community'}</button></div></article>)}</section>}

        {activeNav!=='Communities' && activeNav!=='Saved' && <div className="feed-controls"><div className="feed-tabs"><button className={feedMode==='Worldwide'?'active':''} onClick={()=>{setFeedMode('Worldwide');setSelectedCommunity(null)}}><Globe2 size={15}/> Worldwide</button><button className={feedMode==='Following'?'active':''} onClick={()=>{setFeedMode('Following');setSelectedCommunity(null)}}><Users size={15}/> Following</button><button className={feedMode==='Popular'?'active':''} onClick={()=>{setFeedMode('Popular');setSelectedCommunity(null)}}><Sparkles size={15}/> Popular</button></div><button className="btn btn-primary create-btn" onClick={()=>setShowComposer(true)}><Plus size={17}/> Create post</button></div>}

        {activeNav!=='Communities' && <button className="quick-composer" onClick={()=>setShowComposer(true)}><span className="avatar">HC</span><span>Share something helpful with the community...</span><Image size={18}/></button>}

        <div className="posts-list">
          {loadingFeed && <div className="loading-feed">Loading community conversations…</div>}
          {filteredPosts.length ? filteredPosts.map(post=><article className="post-card" key={post.id}>
            <div className="post-top"><div className="avatar">{post.initials}</div><div className="post-author"><strong>{post.author} {post.pinned && <span className="verified"><ShieldCheck size={13}/> Official</span>}</strong><span>{post.handle} · {post.created}</span></div><button className="icon-btn more-btn" aria-label="Report post" title="Report post" onClick={()=>reportPost(post.id)}><MoreHorizontal size={20}/></button></div>
            <button className="post-community" onClick={()=>chooseCommunity(communitySeed.find(c=>c.id===post.communityId) || communitySeed[0])}>{post.tag} {post.community} <span>· Community</span></button>
            <h3>{post.title}</h3><p className="post-body">{post.body}</p>{post.imageUrl && <img className="post-image" src={post.imageUrl} alt="Image shared in this community post" loading="lazy"/>}
            <div className="post-actions"><button className={votes.includes(post.id)?'voted':''} onClick={()=>toggleVote(post.id)}><ArrowBigUp size={19} fill={votes.includes(post.id)?'currentColor':'none'}/><span>{post.votes+(votes.includes(post.id)?1:0)} Helpful</span></button><button onClick={()=>{const next=commentingOn===post.id?null:post.id;setCommentingOn(next);if(next && supabase)loadComments(post.id)}}><MessageSquare size={17}/><span>{post.comments} Comments</span></button><button onClick={()=>{navigator.clipboard?.writeText(window.location.href);notify('Link copied.')}}><Share2 size={17}/><span>Share</span></button><button className={'save-action '+(saved.includes(post.id)?'saved':'')} onClick={()=>toggleSave(post.id)}><Bookmark size={17} fill={saved.includes(post.id)?'currentColor':'none'}/></button></div>
            {commentingOn===post.id && <div className="comment-panel"><div className="comment-box"><input value={commentText} onChange={e=>setCommentText(e.target.value)} placeholder="Add a thoughtful comment..." onKeyDown={e=>{if(e.key==='Enter')submitComment(post.id)}}/><button onClick={()=>submitComment(post.id)}><Send size={16}/></button></div><div className="comment-list">{(comments[post.id]||[]).map(comment=><div className="comment-item" key={comment.id}><strong>{comment.author||'Member'}</strong><span>{comment.body}</span><button className="comment-report" onClick={()=>reportComment(comment.id)}>Report</button></div>)}{supabase && !comments[post.id] && <button className="load-comments" onClick={()=>loadComments(post.id)}>Load comments</button>}</div></div>}
          </article>) : <div className="empty-state"><div>🔎</div><h3>No conversations found</h3><p>Try another search or start a new conversation.</p><button className="btn btn-primary" onClick={()=>setShowComposer(true)}>Create a post</button></div>}
        </div>
        <div className="medical-note"><ShieldCheck size={16}/><span>HealthCom is a community for learning and support, not a substitute for professional medical advice.</span></div>
      </main>

      <aside className="right-sidebar">
        <section className="right-card community-suggestions"><div className="right-card-title"><h3>Discover communities</h3><button onClick={()=>setActiveNav('Communities')}>See all</button></div>{communitySeed.slice(0,5).map(c=><div className="suggestion" key={c.id}><span className={'community-emoji '+c.color}>{c.icon}</span><div className="suggestion-info"><strong>{c.name}</strong><small>{c.members} members</small></div><button className={'join-mini '+(joined.includes(c.id)?'is-joined':'')} onClick={()=>toggleJoin(c.id)}>{joined.includes(c.id)?'✓':'+'}</button></div>)}</section>
        <section className="right-card daily-card"><div className="daily-icon"><Sparkles size={18}/></div><div className="section-kicker">A LITTLE REMINDER</div><h3>Small steps matter.</h3><p>Choose one positive, realistic habit today. Progress is built one step at a time.</p></section>
        <section className="right-card community-rules"><h3><Heart size={17}/> Our community promise</h3><ul><li>Be kind and respectful.</li><li>Share experiences, not diagnoses.</li><li>Check sources before sharing health claims.</li><li>Protect your personal information.</li></ul><button onClick={()=>notify('Community guidelines will be published with the full release.')}>Read community guidelines <span>→</span></button></section>
        <div className="right-footer"><a href="/community-guidelines.html">Guidelines</a> · <a href="/privacy.html">Privacy</a><br/>© 2026 HealthCom. Built for healthier connections.</div>
      </aside>
    </div>

    <nav className="mobile-nav"><button onClick={goHome} className={activeNav==='Home'?'active':''}><Home/><span>Home</span></button><button onClick={()=>{setActiveNav('Communities');setSelectedCommunity(null)}} className={activeNav==='Communities'?'active':''}><Users/><span>Groups</span></button><button className="mobile-create" onClick={()=>setShowComposer(true)}><Plus/><span>Create</span></button><button onClick={openInbox}><MessageCircle/><span>Messages</span></button><button onClick={()=>user?setShowProfile(true):setShowAuth(true)}><UserRound/><span>Profile</span></button></nav>

    {showExpertForm && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowExpertForm(false)}}><section className="modal auth-modal"><div className="modal-header"><div><span className="section-kicker">HEALTHCOM EXPERT NETWORK</span><h2>Apply as a health expert</h2><p>Applications are reviewed before an expert badge is granted.</p></div><button className="icon-btn" onClick={()=>setShowExpertForm(false)}><X/></button></div><form onSubmit={submitExpertApplication}><label>Professional credentials<input value={expertCredentials} onChange={e=>setExpertCredentials(e.target.value)} placeholder="Qualification and area of practice" required/></label><label>Registration number (optional)<input value={expertRegistration} onChange={e=>setExpertRegistration(e.target.value)} placeholder="Professional registration ID"/></label><label>Country<input value={expertCountry} onChange={e=>setExpertCountry(e.target.value)} placeholder="Country of registration" required/></label><p className="composer-safety">Do not upload sensitive patient information. Credentials will be reviewed by HealthCom administrators.</p><div className="modal-footer"><button className="btn btn-outline" type="button" onClick={()=>setShowExpertForm(false)}>Cancel</button><button className="btn btn-primary" type="submit">Submit application</button></div></form></section></div>}

    {showModeration && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowModeration(false)}}><section className="modal moderation-modal"><div className="modal-header"><div><span className="section-kicker">TRUST & SAFETY</span><h2>Moderation centre</h2><p>Review member reports and professional applications.</p></div><button className="icon-btn" onClick={()=>setShowModeration(false)}><X/></button></div><h3 className="moderation-heading">Open reports ({moderationReports.length})</h3><div className="moderation-list">{moderationReports.length?moderationReports.map(report=><article className="moderation-item" key={report.id}><div><strong>{report.post_id?'Post report':'Comment report'}</strong><p>{report.reason}</p><small>{new Date(report.created_at).toLocaleString()}</small></div><div className="moderation-actions"><button className="btn btn-outline" onClick={()=>reviewReport(report,'dismiss')}>Dismiss</button><button className="btn btn-primary" onClick={()=>reviewReport(report,'hide')}>Hide content</button></div></article>):<p className="muted">No open reports. Good work keeping the community safe.</p>}</div><h3 className="moderation-heading">Expert applications ({expertApplications.length})</h3><div className="moderation-list">{expertApplications.length?expertApplications.map(app=><article className="moderation-item" key={app.id}><div><strong>{app.full_name}</strong><p>{app.credentials}</p><small>{app.country}{app.registration_number?' · '+app.registration_number:''}</small></div><div className="moderation-actions"><button className="btn btn-outline" onClick={()=>reviewExpert(app,false)}>Decline</button><button className="btn btn-primary" onClick={()=>reviewExpert(app,true)}>Approve</button></div></article>):<p className="muted">No pending expert applications.</p>}</div></section></div>}

    {showMessages && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowMessages(false)}}><section className="modal inbox-modal"><div className="modal-header"><div><span className="section-kicker">PRIVATE CONVERSATIONS</span><h2>Messages</h2><p>Chat privately with other HealthCom members.</p></div><div className="modal-footer"><button className="btn btn-outline" onClick={startConversation}>New message</button><button className="icon-btn" onClick={()=>setShowMessages(false)}><X/></button></div></div><div className="inbox-layout"><div className="conversation-list">{conversations.length?conversations.map(thread=><button key={thread.id} className={'conversation-item '+(activeConversation?.id===thread.id?'selected':'')} onClick={()=>setActiveConversation(thread)}><strong>{thread.label}</strong><small>Open conversation</small></button>):<p className="empty-inbox">No conversations yet. Start a new message by username.</p>}</div><div className="chat-pane">{activeConversation?<><div className="chat-heading"><strong>{activeConversation.label}</strong><small>Private conversation</small></div><div className="chat-messages">{messageLoading&&<p className="muted">Loading messages…</p>}{messageRows.map(msg=><div key={msg.id} className={'chat-bubble '+(msg.sender_id===user?.id?'mine':'theirs')}><span>{msg.body}</span><small>{new Date(msg.created_at).toLocaleString()}</small></div>)}</div><form className="chat-compose" onSubmit={sendMessage}><input value={messageDraft} onChange={e=>setMessageDraft(e.target.value)} placeholder="Write a message…" maxLength={5000}/><button className="btn btn-primary" type="submit"><Send size={16}/></button></form></>:<div className="chat-placeholder"><MessageCircle size={28}/><strong>Select a conversation</strong><span>Choose a chat or start a new one.</span></div>}</div></div></section></div>}

    {showNotifications && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowNotifications(false)}}><section className="modal auth-modal"><div className="modal-header"><div><span className="section-kicker">YOUR ACTIVITY</span><h2>Notifications</h2><p>Updates about your posts and messages.</p></div><button className="icon-btn" onClick={()=>setShowNotifications(false)}><X/></button></div><div className="notification-list">{notificationRows.length?notificationRows.map(n=><article className="notification-item" key={n.id}><span className="notification-dot">{n.kind==='message'?'✉':'•'}</span><div><strong>{n.title}</strong><p>{n.body}</p><small>{new Date(n.created_at).toLocaleString()}</small></div></article>):<div className="empty-state"><div>🔔</div><h3>You’re all caught up</h3><p>New activity will show here.</p></div>}</div></section></div>}

    {showComposer && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowComposer(false)}}><section className="modal"><div className="modal-header"><div><span className="section-kicker">START A CONVERSATION</span><h2>Create a post</h2></div><button className="icon-btn" onClick={()=>setShowComposer(false)}><X/></button></div><form onSubmit={createPost}><label>Community<select value={postCommunity} onChange={e=>setPostCommunity(e.target.value)}>{communitySeed.map(c=><option value={c.id} key={c.id}>{c.icon} {c.name}</option>)}</select></label><label>Post title<input value={postTitle} onChange={e=>setPostTitle(e.target.value)} placeholder="What would you like to talk about?" maxLength={180} required/></label><label>Your message<textarea value={postBody} onChange={e=>setPostBody(e.target.value)} placeholder="Share a question, helpful tip or personal experience..." rows={5} required/></label><label>Attach an image (optional)<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={e=>setPostImage(e.target.files?.[0]||null)}/>{postImage && <small>{postImage.name} · {(postImage.size/1024/1024).toFixed(1)} MB</small>}</label><div className="composer-safety"><ShieldCheck size={16}/> Please avoid sharing private medical details or presenting personal experiences as medical advice.</div><div className="modal-footer"><button type="button" className="btn btn-outline" onClick={()=>setShowComposer(false)}>Cancel</button><button className="btn btn-primary" type="submit" disabled={uploadingPost}>{uploadingPost?'Uploading…':'Publish post'} <Send size={16}/></button></div></form></section></div>}

    {showProfile && user && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowProfile(false)}}><section className="modal auth-modal"><div className="modal-header"><div><span className="section-kicker">YOUR HEALTHCOM ACCOUNT</span><h2>Your profile</h2><p>Choose what other community members see about you.</p></div><button className="icon-btn" onClick={()=>setShowProfile(false)}><X/></button></div><form onSubmit={saveProfile}><label>Display name<input value={profileName} onChange={e=>setProfileName(e.target.value)} maxLength={80} required/></label><label>Username<input value={profileUsername} onChange={e=>setProfileUsername(e.target.value)} maxLength={24} placeholder="your_username"/><small>Use 3–24 letters, numbers or underscores. Other members can use this to message you.</small></label><label>About you<textarea value={profileBio} onChange={e=>setProfileBio(e.target.value)} maxLength={280} rows={4} placeholder="A little about your interests (avoid private health details)."/></label><div className="modal-footer"><button type="button" className="btn btn-outline" onClick={()=>{setShowProfile(false);setShowExpertForm(true)}}>Apply as expert</button><button type="button" className="btn btn-outline" onClick={signOut}><LogOut size={15}/> Sign out</button><button className="btn btn-primary" type="submit">Save profile</button></div></form></section></div>}

    {showAuth && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowAuth(false)}}><section className="modal auth-modal"><div className="modal-header"><div><span className="section-kicker">WELCOME TO HEALTHCOM</span><h2>{authMode==='signup'?'Join the community':'Welcome back'}</h2><p>{isSupabaseConfigured?'Use your account to join conversations worldwide.':'Demo preview is open. Connect Supabase to enable secure accounts.'}</p></div><button className="icon-btn" onClick={()=>setShowAuth(false)}><X/></button></div><form onSubmit={submitAuth}>{authMode==='signup'&&<label>Your name<input value={authName} onChange={e=>setAuthName(e.target.value)} placeholder="Full name"/></label>}<label>Email address<input type="email" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} placeholder="you@example.com" required/></label><label>Password<input type="password" value={authPassword} onChange={e=>setAuthPassword(e.target.value)} placeholder="At least 8 characters" minLength={8} required/></label><button className="btn btn-primary full-width" type="submit">{authMode==='signup'?'Create free account':'Log in'} <LogIn size={16}/></button></form><p className="auth-switch">{authMode==='signup'?'Already a member?':'New to HealthCom?'} <button onClick={()=>setAuthMode(authMode==='signup'?'login':'signup')}>{authMode==='signup'?'Log in':'Create an account'}</button></p></section></div>}

    {toast && <div className="toast"><span>✓</span>{toast}</div>}
  </div>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
