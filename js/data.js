/* All sample content for the prototype lives here. Rename the programme in BRAND and every page follows. */
window.BRAND = {
  name: 'Brandlifto',
  program: 'Campus Ambassador Program',
  season: 'Season 2027',
  closes: '15 Jan 2027',
  email: 'info@brandlifto.in',
  site: 'brandlifto.in',
  phone: '+91 55550 12345'
};

window.ME = {
  first: 'Aanya', last: 'Kapoor', initials: 'AK',
  college: 'Graphic Era University', city: 'Dehradun', year: '2nd year · B.Tech CSE',
  domain: 'Marketing', id: 'BL-27-0412', slug: 'aanya-ka',
  points: 4860, balance: 4860, week: 460, rank: 1118, rankDelta: +64, league: 'Gold', percentile: 11.4,
  streak: 9, tasksDone: 23, referrals: 42, clicks: 1318, hours: 14.5,
  nextLeague: { name: 'Diamond', needPct: 1.25, pointsTo: 2140 }
};

window.DOMAINS = [
  { key:'creatives', mascot:'designer', name:'Creatives', icon:'palette', hue:'#FF5FA2', blurb:'Design posters, reels covers and brand kits that make people stop scrolling.', tasks:['Design the campus poster','Make 3 story templates','Redesign a sponsor deck slide'] },
  { key:'web', mascot:'coder', name:'Web', icon:'code', hue:'#2340FF', blurb:'Build real pages and tools the programme actually ships.', tasks:['Build a college landing page','Fix 5 issues on the open repo','Make a countdown widget'] },
  { key:'marketing', mascot:'speaker', name:'Marketing', icon:'mega', hue:'#FF7A1A', blurb:'Run campaigns, measure them, and learn what actually grows numbers.', tasks:['Run a 7-day referral sprint','A/B test two captions','Write a launch email'] },
  { key:'events', mascot:'host', name:'Events', icon:'ticket', hue:'#12B886', blurb:'Plan and host info sessions, workshops and watch parties on campus.', tasks:['Host a 15-minute info session','Book a room for a workshop','Run a quiz night'] },
  { key:'outreach', mascot:'student', name:'Social Outreach', icon:'heart', hue:'#9B5CFF', blurb:'Build community, bring in clubs and reach first-year students.', tasks:['Partner with 2 college clubs','Start a WhatsApp community','Visit a nearby school'] },
  { key:'media', mascot:'creator', name:'Media & Publicity', icon:'camera', hue:'#00B3E6', blurb:'Shoot, edit and write the stories that get the programme noticed.', tasks:['Shoot a 30-second reel','Interview a past winner','Write a campus feature'] }
];

window.STEPS = [
  { t:'Apply', d:'Five-minute form and your college ID. Free, always.', icon:'file' },
  { t:'Get approved', d:'We review every application within 48 hours.', icon:'shield' },
  { t:'Learn', d:'Short video lessons for your domain, with quizzes.', icon:'play' },
  { t:'Do tasks', d:'Weekly and special tasks, each worth points.', icon:'tasks' },
  { t:'Climb', d:'Points move you up the leaderboard and through leagues.', icon:'trend' },
  { t:'Get rewarded', d:'Cash, merch, internships and a certificate.', icon:'gift' }
];

window.MILESTONES = [
  { at:10, cash:0, title:'Official certificate', d:'Verified ambassador certificate with a QR you can link on LinkedIn.' },
  { at:20, cash:500, title:'₹500 + welcome kit', d:'Cash to your UPI within 7 working days, plus the Brandlifto welcome kit.' },
  { at:30, cash:700, title:'₹700 + surprise gift', d:'A curated gift sent to your door.' },
  { at:50, cash:2000, title:'₹2,000 + premium gift', d:'Guaranteed, no lucky draw.' },
  { at:100, cash:5000, title:'₹5,000 + grand prize entry', d:'Top tier. The grand prize is revealed after you join.' }
];

window.TOPN = [
  { n:'Top 3', perks:['Paid summer internship interview','Flagship hoodie + full merch kit','Stage shout-out at the finale'] },
  { n:'Top 10', perks:['Free stay during the fest','Lunch with the founding team','Premium course bundle'] },
  { n:'Top 50', perks:['Internship and PPI shortlist with partners','Investor & founder meet-up','Priority for next season core team'] },
  { n:'Top 300', perks:['Rank-based internship certificate','Partner discounts up to 50%','Access to recorded masterclasses'] }
];

window.LEAGUES = [
  { name:'Bronze', rule:'Complete one task', pct:'Start here', color:'#C77B4A', count: 6860 },
  { name:'Silver', rule:'Top 30% of active ambassadors', pct:'Top 30%', color:'#B8C0CC', count: 1470 },
  { name:'Gold', rule:'Top 15% of active ambassadors', pct:'Top 15%', color:'#E7B53C', count: 1348 },
  { name:'Diamond', rule:'Top 1.25% of active ambassadors', pct:'Top 1.25%', color:'#8FE3FF', count: 122 }
];

window.STATS = [
  { v: 12000, s:'+', l:'Ambassadors so far' },
  { v: 2500, s:'+', l:'Colleges in India' },
  { v: 480, s:'+', l:'Universities abroad' },
  { v: 38, s:' L', pre:'₹', l:'Rewards paid out' }
];

window.TASKS = [
  { id:1, title:'Post the season launch reel on Instagram', type:'Weekly', domain:'media', pts:150, due:2, diff:'Easy', status:'open', proof:'Post link', d:'Share the official launch reel on your Instagram feed (not story) with #BrandliftoCA27 and tag @brandlifto. Keep it up for 7 days.' },
  { id:2, title:'Run a 7-day referral sprint', type:'Special', domain:'marketing', pts:600, due:6, diff:'Hard', status:'progress', progress:0.62, proof:'Auto-tracked', d:'Get 15 verified registrations through your link in 7 days. Progress is tracked automatically from your referral link.' },
  { id:3, title:'Host a 15-minute info session', type:'Special', domain:'events', pts:450, due:9, diff:'Medium', status:'open', proof:'Photos + attendance', d:'Book a classroom or club slot and walk at least 25 students through the programme. Upload two photos and the attendance sheet.' },
  { id:4, title:'Design a poster for your notice board', type:'Weekly', domain:'creatives', pts:200, due:3, diff:'Medium', status:'submitted', proof:'Image upload', d:'Use the brand kit to make an A3 poster with your referral QR. Print it and pin it on an official board.' },
  { id:5, title:'Daily check-in quiz', type:'Daily', domain:'all', pts:20, due:0.4, diff:'Easy', status:'open', proof:'In-app', d:'Five quick questions about this week\'s lesson. Builds your streak.' },
  { id:6, title:'Partner with two college clubs', type:'Special', domain:'outreach', pts:500, due:12, diff:'Hard', status:'open', proof:'Letter or MoU', d:'Get two registered clubs to co-promote the programme. Upload a signed note from each club head.' },
  { id:7, title:'Fix a bug on the open-source site', type:'Weekly', domain:'web', pts:300, due:5, diff:'Medium', status:'approved', proof:'Pull request link', d:'Pick any issue tagged good-first-issue on the programme repo and open a pull request.' },
  { id:8, title:'Write a 300-word campus feature', type:'Weekly', domain:'media', pts:180, due:4, diff:'Easy', status:'rejected', feedback:'Great angle! Please add two quotes from students and resubmit.', proof:'Doc link', d:'Write about a student project on your campus for the Brandlifto blog.' },
  { id:9, title:'Share the WhatsApp poster in 3 groups', type:'Daily', domain:'marketing', pts:40, due:0.7, diff:'Easy', status:'open', proof:'Screenshots', d:'Post the official poster in three class or club groups.' },
  { id:10, title:'Interview a past ambassador', type:'Special', domain:'media', pts:400, due:10, diff:'Medium', status:'open', proof:'Video link', d:'Record a 3-minute conversation with a Season 2026 ambassador from your region.' }
];

window.COURSES = [
  { id:'c1', title:'Ambassador 101', domain:'all', lessons:6, mins:42, done:6, hue:'#2340FF', by:'Programme team' },
  { id:'c2', title:'Growth marketing on a ₹0 budget', domain:'marketing', lessons:8, mins:64, done:5, hue:'#FF7A1A', by:'Riya Malhotra · Growth lead' },
  { id:'c3', title:'Design that gets noticed', domain:'creatives', lessons:7, mins:55, done:2, hue:'#FF5FA2', by:'Kabir Sethi · Brand designer' },
  { id:'c4', title:'Run an event people remember', domain:'events', lessons:5, mins:38, done:0, hue:'#12B886', by:'Neha Joshi · Events head' },
  { id:'c5', title:'Ship your first web page', domain:'web', lessons:9, mins:80, done:0, hue:'#00B3E6', by:'Arjun Rao · Engineer' },
  { id:'c6', title:'Short video that travels', domain:'media', lessons:6, mins:47, done:1, hue:'#9B5CFF', by:'Sana Qureshi · Creator' }
];

window.LESSON = {
  course:'Growth marketing on a ₹0 budget', n:6, of:8,
  title:'Writing captions that get clicks', mins:'9:24', secs: 564,
  chapters:[ {t:0,l:'Why most captions fail'}, {t:92,l:'The hook in seven words'}, {t:205,l:'One ask, never three'}, {t:318,l:'Testing two versions'}, {t:440,l:'Reading your numbers'} ],
  transcript:[
    [0,'Most captions fail for one reason: they describe the post instead of giving a reason to act.'],
    [34,'Your reader decides in under two seconds, so the first line does all the work.'],
    [92,'Try to say the whole idea in seven words or fewer. Cut every word that does not move someone.'],
    [151,'Numbers help. "48 hours" is stronger than "quickly".'],
    [205,'Ask for one thing. Register, or share, or comment. Never all three.'],
    [262,'Put your link where the ask is, not at the very end after the hashtags.'],
    [318,'Write two versions and post them a day apart in similar groups.'],
    [384,'Your dashboard shows clicks per day, so you can see which one won.'],
    [440,'Look at clicks first, then registrations. A caption can win clicks and lose sign-ups.'],
    [512,'This week\'s task: run that test and submit both captions with your numbers.']
  ],
  resources:[ {t:'Caption swipe file', k:'PDF · 1.2 MB'}, {t:'Brand voice guide', k:'PDF · 3.4 MB'}, {t:'A/B test tracker', k:'Sheet'} ],
  quiz:[
    { q:'What should the first line of a caption do?', a:['Describe the post','Give a reason to act','List hashtags'], c:1, ch:1 },
    { q:'How many asks should one caption have?', a:['One','Two','Three'], c:0, ch:2 },
    { q:'Which number do you check first in an A/B test?', a:['Likes','Clicks','Followers'], c:1, ch:4 }
  ]
};

window.VIDEOS = [
  { t:'What a great ambassador does in week one', m:'6:12', c:'Ambassador 101', hue:'#2340FF' },
  { t:'Writing captions that get clicks', m:'9:24', c:'Growth on ₹0', hue:'#FF7A1A' },
  { t:'Poster layout, fast', m:'11:05', c:'Design that gets noticed', hue:'#FF5FA2' },
  { t:'Booking a room and filling it', m:'7:48', c:'Run an event', hue:'#12B886' },
  { t:'Your first landing page', m:'14:30', c:'Ship a web page', hue:'#00B3E6' },
  { t:'Filming on a phone like a pro', m:'8:16', c:'Short video', hue:'#9B5CFF' }
];

window.BOARD = [
  ['Rohan Mehta','IIT Roorkee',9820,0,'Diamond'],
  ['Ishita Verma','Miranda House, DU',9410,1,'Diamond'],
  ['Kartik Nair','NIT Calicut',9105,-1,'Diamond'],
  ['Simran Kaur','Thapar Institute',8790,2,'Diamond'],
  ['Aditya Rao','RV College, Bengaluru',8650,0,'Diamond'],
  ['Meera Pillai','Christ University',8320,-2,'Diamond'],
  ['Yash Agarwal','DTU, Delhi',8105,3,'Diamond'],
  ['Zoya Khan','Jamia Millia Islamia',7980,1,'Diamond'],
  ['Pranav Joshi','COEP, Pune',7845,-1,'Diamond'],
  ['Ananya Das','Jadavpur University',7710,0,'Diamond'],
  ['Harsh Vardhan','VIT Vellore',7590,4,'Diamond'],
  ['Tanvi Shah','NMIMS, Mumbai',7420,-3,'Diamond']
];

window.STORE = [
  { id:'s1', t:'Season hoodie', k:'Merch', pts:3200, stock:'42 left', hue:'#2340FF', icon:'bag' },
  { id:'s2', t:'Sticker sheet + pins', k:'Merch', pts:600, stock:'In stock', hue:'#FF5FA2', icon:'star' },
  { id:'s3', t:'Finale pass (3 days)', k:'Access', pts:2500, stock:'120 left', hue:'#12B886', icon:'ticket' },
  { id:'s4', t:'50% off fest stay', k:'Access', pts:1800, stock:'In stock', hue:'#00B3E6', icon:'pin' },
  { id:'s5', t:'1:1 resume review', k:'Career', pts:1500, stock:'18 slots', hue:'#9B5CFF', icon:'file' },
  { id:'s6', t:'Mock interview with a recruiter', k:'Career', pts:2200, stock:'10 slots', hue:'#FF7A1A', icon:'brief' },
  { id:'s7', t:'Course platform, 3 months', k:'Voucher', pts:1200, stock:'In stock', hue:'#2340FF', icon:'book' },
  { id:'s8', t:'Notebook + pen set', k:'Merch', pts:450, stock:'In stock', hue:'#E7B53C', icon:'note' }
];

window.SESSIONS = [
  { d:'06', m:'Dec', day:'Sun', time:'7:00 pm', t:'From campus ambassador to product manager', who:'Riya Malhotra', role:'Growth lead at a fintech startup', live:false, seats:'312 going' },
  { d:'09', m:'Dec', day:'Wed', time:'6:30 pm', t:'How recruiters read a student resume', who:'Vikram Sood', role:'Talent partner', live:false, seats:'540 going' },
  { d:'13', m:'Dec', day:'Sun', time:'11:00 am', t:'Building in public as a student', who:'Sana Qureshi', role:'Creator, 400K followers', live:false, seats:'228 going' },
  { d:'02', m:'Dec', day:'Wed', time:'Now', t:'Weekly ambassador stand-up', who:'Programme team', role:'Every Wednesday', live:true, seats:'1,204 watching' }
];

window.PARTNERS = [
  { n:'Learnly', k:'Learning partner', p:'10% off Pro for every ambassador' },
  { n:'Gridlab', k:'Analytics partner', p:'Goodies kit for the top 30' },
  { n:'Intrn', k:'Internship partner', p:'Interview shortlist for the top 50' },
  { n:'Stayzy', k:'Stay partner', p:'50% off rooms for the top 25' },
  { n:'Kicks Co.', k:'Lifestyle partner', p:'Footwear for the top 10' },
  { n:'Foundry', k:'Founder network', p:'Investor meet-up for the top 50' }
];

window.STORIES = [
  { n:'Ira Sharma', c:'Banasthali Vidyapith', r:'Rank 2 · Season 2026', q:'I ran four info sessions and learned more about speaking to a room than in two years of college.' },
  { n:'Dev Malhotra', c:'Manipal Institute of Technology', r:'Rank 5 · Season 2026', q:'The dashboard told me exactly which caption worked. I stopped guessing and my numbers doubled in a week.' },
  { n:'Nikita Rao', c:'St. Xavier\'s, Mumbai', r:'Rank 9 · Season 2026', q:'The internship interview came from the top 10 perk. I start in June.' },
  { n:'Aman Gill', c:'Punjab Engineering College', r:'Rank 14 · Season 2026', q:'Leagues made it fun. Moving from Silver to Gold felt like levelling up in a game.' },
  { n:'Fatima Shaikh', c:'Fergusson College', r:'Rank 21 · Season 2026', q:'I was shy at the start. By the end I was running a club partnership with 300 members.' }
];

window.FAQ = [
  ['Who can apply?','Any student enrolled in a college or university in India or abroad, in any year and any stream. Class 11 and 12 students can apply as school ambassadors.'],
  ['Is there a fee?','It is completely free. Applying, learning and every reward cost nothing. Nobody from the programme will ever ask you for money.'],
  ['How long does approval take?','Every application is reviewed within 48 hours. You get an email with your dashboard access and your personal referral link.'],
  ['How do points work?','Each task shows its points. Points arrive when a reviewer approves your proof, usually within 24 hours. Referral registrations add 30 points each, automatically.'],
  ['When are cash rewards paid?','Within 7 working days of reaching a milestone, straight to the UPI ID or bank account in your profile.'],
  ['How do leagues work?','Leagues are based on your rank among active ambassadors and update every Monday. Bronze starts with one task; Diamond is the top 1.25%.'],
  ['Can I switch domains?','Yes, once per season from your profile. Points you already earned stay with you.'],
  ['When do I get my certificate?','Your certificate unlocks at 10 verified registrations. A rank-based internship certificate is added at the end of the season for the top 300.']
];

window.NOTES = [
  { t:'Your poster task is under review', k:'2 min ago', icon:'clock', unread:true, h:'#tasks' },
  { t:'You moved up 64 places to rank 1,118', k:'1 h ago', icon:'trend', unread:true, h:'#leaderboard' },
  { t:'Live now: weekly ambassador stand-up', k:'Now', icon:'radio', unread:true, h:'#sessions' },
  { t:'+300 points: bug fix approved', k:'Yesterday', icon:'check', unread:false, h:'#tasks' },
  { t:'New lesson: Writing captions that get clicks', k:'2 days ago', icon:'play', unread:false, h:'#lesson-1' }
];

window.ACTIVITY = [
  { t:'Fix a bug on the open-source site', k:'Approved', pts:'+300', when:'Yesterday' },
  { t:'Referral: Kunal S. registered', k:'Referral', pts:'+30', when:'Yesterday' },
    { t:'Ambassador 101 finished', k:'Course', pts:'+100', when:'3 days ago' },
  { t:'Referral: Pooja M. registered', k:'Referral', pts:'+30', when:'3 days ago' }
];

window.REFERRED = [
  ['Kunal Sharma','Graphic Era University','Verified','1 Dec'],
  ['Pooja Mehra','DIT University','Verified','29 Nov'],
  ['Rahul Bisht','UPES','Pending','29 Nov'],
  ['Sneha Rawat','Doon University','Verified','27 Nov'],
  ['Vivek Negi','Graphic Era Hill University','Verified','26 Nov']
];

window.QUEUE = [
  { n:'Ritika Saini', c:'Kurukshetra University', dom:'Events', when:'12 min ago', score: 86 },
  { n:'Mohit Chauhan', c:'Chandigarh University', dom:'Web', when:'40 min ago', score: 74 },
  { n:'Shreya Iyer', c:'SRM Chennai', dom:'Creatives', when:'1 h ago', score: 91 },
  { n:'Faizan Ali', c:'Aligarh Muslim University', dom:'Marketing', when:'2 h ago', score: 68 }
];

window.SUBMISSIONS = [
  { n:'Aanya Kapoor', task:'Design a poster for your notice board', pts:200, when:'2 min ago', kind:'Image' },
  { n:'Kartik Nair', task:'Host a 15-minute info session', pts:450, when:'25 min ago', kind:'Photos + sheet' },
  { n:'Zoya Khan', task:'Post the season launch reel on Instagram', pts:150, when:'1 h ago', kind:'Post link' }
];

window.COLLEGES = ['IIT Roorkee','Miranda House','NIT Calicut','Thapar Institute','RV College','Christ University','DTU','Jamia Millia Islamia','COEP Pune','Jadavpur University','VIT Vellore','NMIMS','Manipal','BITS Pilani','SRM','Amity','Graphic Era','LPU','IIIT Hyderabad','St. Xavier\'s'];

/* daily registrations through the referral link, last 30 days */
window.SERIES = (function(){
  let s = 7, out = [];
  for (let i = 0; i < 30; i++) {
    s = s * 16807 % 2147483647;
    const r = (s % 1000) / 1000;
    out.push({ clicks: Math.round(18 + i * 1.6 + r * 26), regs: Math.max(0, Math.round(i * 0.07 + r * 3 - 0.6)) });
  }
  return out;
})();

window.PROJECTS = [
  { t:'Build the Season 2027 fest app', dom:'web', team:'4 of 6 filled', weeks:6, skills:['Flutter','Firebase','UI'], mentor:'Arjun Rao', reward:'Internship certificate + 1,500 pts', status:'Open' },
  { t:'Design the finale merch line', dom:'creatives', team:'2 of 4 filled', weeks:3, skills:['Illustration','Figma'], mentor:'Kabir Sethi', reward:'Your design printed + 1,000 pts', status:'Open' },
  { t:'Run the North India zonal round', dom:'events', team:'7 of 8 filled', weeks:4, skills:['Planning','Vendors','Hosting'], mentor:'Neha Joshi', reward:'Core team pass + 1,800 pts', status:'Closing soon' },
  { t:'Documentary: a season in 8 campuses', dom:'media', team:'3 of 5 filled', weeks:8, skills:['Shooting','Editing','Interviews'], mentor:'Sana Qureshi', reward:'Credit in the film + 2,000 pts', status:'Open' },
  { t:'School outreach in 3 districts', dom:'outreach', team:'5 of 10 filled', weeks:5, skills:['Speaking','Hindi','Logistics'], mentor:'Programme team', reward:'Impact certificate + 1,200 pts', status:'Open' },
  { t:'Growth sprint for the Academy', dom:'marketing', team:'Full', weeks:2, skills:['Copy','Ads','Analytics'], mentor:'Riya Malhotra', reward:'PPI shortlist + 900 pts', status:'Full' }
];
