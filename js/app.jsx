const { useState, useEffect, useRef, useCallback, useMemo } = React;

/* =========================================================================
   TAMIL99 LAYOUT DATA  (physical QWERTY key -> Tamil99 character mapping)
   ========================================================================= */
const FINGERS = {
  Q:'L-pinky', A:'L-pinky', Z:'L-pinky', '1':'L-pinky',
  W:'L-ring',  S:'L-ring',  X:'L-ring',  '2':'L-ring',
  E:'L-middle',D:'L-middle',C:'L-middle','3':'L-middle',
  R:'L-index',F:'L-index', V:'L-index', '4':'L-index',
  T:'L-index',G:'L-index', B:'L-index', '5':'L-index',
  Y:'R-index',H:'R-index', N:'R-index', '6':'R-index',
  U:'R-index',J:'R-index', M:'R-index', '7':'R-index',
  I:'R-middle',K:'R-middle',',':'R-middle','8':'R-middle',
  O:'R-ring', L:'R-ring',  '.':'R-ring',  '9':'R-ring',
  P:'R-pinky',';':'R-pinky','/':'R-pinky','0':'R-pinky',
  '[':'R-pinky',']':'R-pinky',"'":'R-pinky','-':'R-pinky','=':'R-pinky'
};
const HAND_COLOR = {
  'L-pinky':'#d9576f','L-ring':'#e08a3c','L-middle':'#e0c23c','L-index':'#63c17a',
  'R-index':'#63c17a','R-middle':'#3fb6c9','R-ring':'#5b8fe0','R-pinky':'#a778e0'
};
const FINGER_LABEL = {
  'L-pinky':'Left Pinky','L-ring':'Left Ring','L-middle':'Left Middle','L-index':'Left Index',
  'R-index':'Right Index','R-middle':'Right Middle','R-ring':'Right Ring','R-pinky':'Right Pinky','thumb':'Thumb'
};

const ROWS = [
  [ {key:'1',base:'1',shift:'!'},{key:'2',base:'2',shift:'@'},{key:'3',base:'3',shift:'#'},
    {key:'4',base:'4',shift:'$'},{key:'5',base:'5',shift:'%'},{key:'6',base:'6',shift:'^'},
    {key:'7',base:'7',shift:'&'},{key:'8',base:'8',shift:'*'},{key:'9',base:'9',shift:'('},
    {key:'0',base:'0',shift:')'},{key:'-',base:'-',shift:'_'},{key:'=',base:'=',shift:'+'} ],
  [ {key:'Q',base:'ஆ',shift:'ஸ'},{key:'W',base:'ஈ',shift:'ஷ'},{key:'E',base:'ஊ',shift:'ஜ'},
    {key:'R',base:'ஐ',shift:'ஹ'},{key:'T',base:'ஏ',shift:'க்ஷ'},{key:'Y',base:'ள',shift:'ஶ்ரீ'},
    {key:'U',base:'ற',shift:'ஶ'},{key:'I',base:'ன',shift:null},{key:'O',base:'ட',shift:'['},
    {key:'P',base:'ண',shift:']'},{key:'[',base:'ச',shift:'{'},{key:']',base:'ஞ',shift:'}'} ],
  [ {key:'A',base:'அ',shift:'₹'},{key:'S',base:'இ',shift:'#'},{key:'D',base:'உ',shift:'№'},
    {key:'F',base:'்',shift:'ஃ'},{key:'G',base:'எ',shift:'எ'},{key:'H',base:'க',shift:'க'},
    {key:'J',base:'ப',shift:'ப'},{key:'K',base:'ம',shift:'"'},{key:'L',base:'த',shift:':'},
    {key:';',base:'ந',shift:';'},{key:"'",base:'ய',shift:"'"} ],
  [ {key:'Z',base:'ஔ',shift:null},{key:'X',base:'ஓ',shift:null},{key:'C',base:'ஒ',shift:null},
    {key:'V',base:'வ',shift:null},{key:'B',base:'ங',shift:null},{key:'N',base:'ல',shift:null},
    {key:'M',base:'ர',shift:'/'},{key:',',base:',',shift:'<'},{key:'.',base:'.',shift:'>'},
    {key:'/',base:'ழ',shift:'?'} ],
  [ {key:' ',base:' ',shift:' '} ]
];

/* -------------------------------------------------------------------------
   BAMINI DISPLAY MAP — for the keyboard's "layout" selector.
   Bamini is a fixed ASCII-style Tamil typing scheme. Selecting it only
   RELABELS the keys shown on the virtual keyboard for reference; actual
   typing / checking always uses the Tamil99 mapping above (ROWS).
   ------------------------------------------------------------------------- */
const BAMINI_LABELS = {
  Q:{base:'ங',shift:'ஞ'},  W:{base:'ற',shift:'று'}, E:{base:'ந',shift:'நு'},
  R:{base:'ச',shift:'சு'}, T:{base:'வ',shift:'வு'}, Y:{base:'ல',shift:'லு'},
  U:{base:'ர',shift:'ரு'}, I:{base:'ை',shift:'ஐ'},  O:{base:'ழ',shift:'ழு'},
  P:{base:'ி',shift:'ீ'},  '[':{base:'ஜ',shift:'ஜு'}, ']':{base:'ஸ',shift:'ஸு'},
  A:{base:'ய',shift:'யு'}, S:{base:'ள',shift:'ளு'}, D:{base:'ன',shift:'னு'},
  F:{base:'க',shift:'கு'}, G:{base:'ப',shift:'பு'}, H:{base:'ா',shift:null},
  J:{base:'த',shift:'து'}, K:{base:'ம',shift:'மு'}, L:{base:'ட',shift:'டு'},
  ';':{base:'்',shift:null}, "'":{base:null,shift:null},
  Z:{base:'ண',shift:'ணு'}, X:{base:'ஒ',shift:'ஓ'},  C:{base:'உ',shift:'ஊ'},
  V:{base:'எ',shift:'ஏ'},  B:{base:'ப',shift:null}, N:{base:'ெ',shift:'ே'},
  M:{base:'அ',shift:'ஆ'}, ',':{base:'இ',shift:'ஈ'}, '.':{base:'.',shift:','},
  '/':{base:'ஃ',shift:'?'}, ' ':{base:' ',shift:' '}
};
const KBD_LAYOUTS = {
  tamil99: { label: 'Tamil99', labels: null },
  bamini:  { label: 'Bamini',  labels: BAMINI_LABELS }
};

/* -------------------------------------------------------------------------
   Keyboard layout preference — persisted, shared across every <Keyboard/>
   instance in the app via a tiny pub/sub store (display-only preference).
   ------------------------------------------------------------------------- */
const LS_KBD_LAYOUT = 'ttt_kbd_layout_v1';
let _kbdLayout = (typeof localStorage !== 'undefined' && localStorage.getItem(LS_KBD_LAYOUT)) || 'tamil99';
const _kbdLayoutListeners = new Set();
function setKbdLayout(v){
  _kbdLayout = v;
  try { localStorage.setItem(LS_KBD_LAYOUT, v); } catch (e) {}
  _kbdLayoutListeners.forEach(fn => fn(v));
}
function useKbdLayout(){
  const [layout, setLayout] = useState(_kbdLayout);
  useEffect(() => {
    const fn = (v) => setLayout(v);
    _kbdLayoutListeners.add(fn);
    return () => _kbdLayoutListeners.delete(fn);
  }, []);
  return [layout, setKbdLayout];
}

const KEY_INFO = {}, BASE_MAP = {}, SHIFT_MAP = {};
ROWS.forEach((row, ri) => row.forEach(e => {
  KEY_INFO[e.key] = { ...e, row: ri, finger: FINGERS[e.key] || 'thumb' };
  if (e.base && e.base !== ' ') BASE_MAP[e.base] = { key: e.key, shift: false };
  if (e.shift && e.shift.length === 1) SHIFT_MAP[e.shift] = { key: e.key, shift: true };
}));
const LIGATURES = { 'க்ஷ': {key:'T',shift:true}, 'ஶ்ரீ': {key:'Y',shift:true} };

function findKeyFor(ch){
  if (LIGATURES[ch]) return LIGATURES[ch];
  if (BASE_MAP[ch]) return BASE_MAP[ch];
  if (SHIFT_MAP[ch]) return SHIFT_MAP[ch];
  return null;
}

const CONSONANTS = new Set(['க','ங','ச','ஞ','ட','ண','த','ந','ப','ம','ய','ர','ல','வ','ழ','ள','ற','ன','ஜ','ஶ','ஷ','ஸ','ஹ']);
const VOWEL_SIGN = {
  'அ':'', 'ஆ':'\u0BBE', 'இ':'\u0BBF', 'ஈ':'\u0BC0', 'உ':'\u0BC1', 'ஊ':'\u0BC2',
  'எ':'\u0BC6', 'ஏ':'\u0BC7', 'ஐ':'\u0BC8', 'ஒ':'\u0BCA', 'ஓ':'\u0BCB', 'ஔ':'\u0BCC'
};
const PULLI = '\u0BCD';

// Break Tamil text into the exact keystroke sequence a student must press.
function decompose(text){
  const out = [];
  for (const ch of Array.from(text)) {
    if (ch === PULLI) { out.push({char:ch,key:'F',shift:false}); continue; }
    if (VOWEL_SIGN[ch] !== undefined) {
      const info = findKeyFor(ch);
      if (info) { out.push({char:ch,key:info.key,shift:info.shift}); continue; }
    }
    const asIndependent = Object.keys(VOWEL_SIGN).find(v => VOWEL_SIGN[v] === ch);
    if (asIndependent) {
      const info = findKeyFor(asIndependent);
      if (info) { out.push({char:ch,key:info.key,shift:info.shift}); continue; }
    }
    const info = findKeyFor(ch);
    if (info) { out.push({char:ch,key:info.key,shift:info.shift}); continue; }
    out.push({char:ch, key: ch===' ' ? ' ' : ch.toUpperCase(), shift:false, passthrough:true});
  }
  return out;
}

// Mobile touch typing is bridged by the accessible textarea installed in app.js.
// It forwards typed characters as keydown events, reusing this same Tamil99 logic.
// Turn a physical keydown event into a layout-independent key code (e.code based).
function physicalKeyFromEvent(e){
  if (e.code && e.code.startsWith('Key')) return e.code.slice(3);
  if (e.code === 'Space') return ' ';
  if (e.code && e.code.startsWith('Digit')) return e.code.slice(5);
  if (e.key && e.key.length === 1) return e.key.toUpperCase();
  return null;
}

/* =========================================================================
   CONTENT
   ========================================================================= */
const PASSAGES = [
  "தமிழ் மொழி செம்மொழி அந்தஸ்து பெற்ற தொன்மையான மொழி ஆகும். இதன் இலக்கிய வரலாறு இரண்டாயிரம் ஆண்டுகளுக்கும் மேலானது.",
  "கணினி அறிவு இன்றைய காலத்தில் அனைவருக்கும் இன்றியமையாதது. தட்டச்சு பயிற்சி இதற்கு முதல் படியாக அமைகிறது.",
  "நல்ல பழக்கங்களை சிறு வயதிலிருந்தே கடைபிடிக்க வேண்டும். தினமும் படிப்பது, உடற்பயிற்சி செய்வது வெற்றிக்கு வழி வகுக்கும்.",
  "இந்தியா பல மொழிகள், பண்பாடுகள் கொண்ட ஒரு பெரிய நாடு. ஒற்றுமையே நமது வலிமை. அனைவரும் சேர்ந்து உழைத்தால் எந்த இலக்கையும் அடையலாம்.",
  "மழைநீர் சேகரிப்பு இன்று மிகவும் அவசியமான ஒரு பழக்கமாகும். ஒவ்வொரு வீட்டிலும் மழைநீரை சேமிக்கும் முறையை கடைபிடிக்க வேண்டும்."
];

const GAME_LETTERS = ['அ','இ','உ','ஆ','ஈ','ஊ','எ','ஏ','ஒ','ஓ','க','ங','ச','ஞ','ட','ண','த','ந','ப','ம','ய','ர','ல','வ','ழ','ள','ற','ன'];

const GAME_WORDS = ['மனம்','தமிழ்','நதி','நல்ல','கல்வி','வேலை','வணக்கம்','குழந்தை','தோழன்','நேரம்','மாலை','தாய்','நாடு','ஊரகம்','தொழில்','ஆரோக்கியம்','மாணவன்','வானம்','புத்தகம்','பள்ளி'];

/* =========================================================================
   LOCAL STORAGE — accounts, sessions, level progress
   ========================================================================= */
const LS_USERS = 'ttt_users_v1';
const LS_SESSION = 'ttt_session_v1';
const LS_PROFILE_PREFIX = 'ttt_profile_v1_';
const PASS_ACCURACY = 75; // % accuracy needed to unlock the next level

function hashPass(pw){
  let h = 0;
  for (let i = 0; i < pw.length; i++) h = (h * 31 + pw.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
function loadUsers(){
  try { return JSON.parse(localStorage.getItem(LS_USERS)) || {}; } catch (e) { return {}; }
}
function saveUsers(users){ localStorage.setItem(LS_USERS, JSON.stringify(users)); }
function getStoredUser(){ return localStorage.getItem(LS_SESSION) || null; }
function setStoredUser(u){ localStorage.setItem(LS_SESSION, u); }
function clearStoredUser(){ localStorage.removeItem(LS_SESSION); }

function defaultProfile(){ return { letterLevel: 1, paragraphLevel: 1, sessions: [] }; }
function loadProfile(username){
  if (!username) return defaultProfile();
  try {
    const raw = localStorage.getItem(LS_PROFILE_PREFIX + username);
    if (!raw) return defaultProfile();
    return { ...defaultProfile(), ...JSON.parse(raw) };
  } catch (e) { return defaultProfile(); }
}
function saveProfile(username, profile){
  localStorage.setItem(LS_PROFILE_PREFIX + username, JSON.stringify(profile));
}
function addSession(username, session){
  if (!username) return;
  const profile = loadProfile(username);
  const record = { ...session, id: Date.now() + '-' + Math.random().toString(36).slice(2), date: new Date().toISOString() };
  profile.sessions = [record, ...profile.sessions].slice(0, 300);
  saveProfile(username, profile);
}
function unlockNextLevel(username, type, level){
  if (!username) return;
  const profile = loadProfile(username);
  const k = type === 'letter' ? 'letterLevel' : 'paragraphLevel';
  if (level >= profile[k]) profile[k] = Math.min(20, level + 1);
  saveProfile(username, profile);
}

/* =========================================================================
   20-LEVEL SYSTEMS — letters & paragraphs
   ========================================================================= */
function letterLevelConfig(level){
  const total = GAME_LETTERS.length; // 28
  const introduced = Math.min(total, 3 + Math.ceil(level * (total - 3) / 20));
  const pool = GAME_LETTERS.slice(0, introduced);
  const length = 20 + level * 4;
  return { level, pool, length };
}
function buildLetterDrillText(level){
  const { pool, length } = letterLevelConfig(level);
  const arr = [];
  for (let i = 0; i < length; i++) arr.push(pool[Math.floor(Math.random() * pool.length)]);
  return arr.join(' ');
}
function paragraphLevelConfig(level){
  const passageCount = Math.min(4, 1 + Math.floor((level - 1) / 5));
  let text = '';
  for (let i = 0; i < passageCount; i++) {
    const idx = (level - 1 + i) % PASSAGES.length;
    text += (text ? ' ' : '') + PASSAGES[idx];
  }
  return { level, text, passageCount };
}

/* =========================================================================
   KEYBOARD COMPONENT
   ========================================================================= */
function Keyboard({ activeKey, activeShift, flash }){
  const [layout, setLayout] = useKbdLayout();
  const overrideLabels = KBD_LAYOUTS[layout] && KBD_LAYOUTS[layout].labels;
  return (
    <div className="vkbd-wrap">
      <div className="vkbd">
        <div className="vkbd-toolbar">
          <label className="vkbd-layout-select">
            <span>Layout</span>
            <select value={layout} onChange={e => setLayout(e.target.value)}>
              {Object.entries(KBD_LAYOUTS).map(([id, cfg]) => (
                <option key={id} value={id}>{cfg.label}</option>
              ))}
            </select>
          </label>
        </div>
        {ROWS.map((row, ri) => (
          <div className="vkbd-row" key={ri}>
            {row.map(entry => {
              const isSpace = entry.key === ' ';
              const finger = KEY_INFO[entry.key] ? KEY_INFO[entry.key].finger : 'thumb';
              const color = HAND_COLOR[finger] || '#8a8a8a';
              const isActive = activeKey != null && activeKey.toUpperCase() === entry.key.toUpperCase();
              const flashCls = flash && flash.key === entry.key ? (flash.correct ? 'flash-correct' : 'flash-wrong') : '';
              const override = overrideLabels && overrideLabels[entry.key];
              const shownBase = override ? (override.base || '') : entry.base;
              const shownShift = override ? (override.shift || '') : (entry.shift || '');
              return (
                <div key={entry.key}
                     className={`vkbd-key ${isSpace ? 'vkbd-space':''} ${isActive?'active':''} ${flashCls}`}
                     style={{'--fc': color}}>
                  {isActive && activeShift && <span className="shift-badge">⇧</span>}
                  {!isSpace && (
                    <React.Fragment>
                      <span className="vkbd-shift">{shownShift}</span>
                      <span className="vkbd-base">{shownBase}</span>
                      <span className="vkbd-latin">{entry.key}</span>
                    </React.Fragment>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="vkbd-legend">
        {Object.entries(FINGER_LABEL).filter(([k])=>k!=='thumb').map(([k,label]) => (
          <span key={k}><i style={{background:HAND_COLOR[k]}}></i>{label}</span>
        ))}
      </div>
    </div>
  );
}

/* =========================================================================
   LOGIN / ACCOUNT SCREEN — pick your name, no password
   ========================================================================= */
function Login({ onLogin }){
  const [users, setUsers] = useState(() => Object.keys(loadUsers()).sort((a,b)=>a.localeCompare(b)));
  const [name, setName] = useState('');
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const query = name.trim().toLowerCase();
  const filtered = query ? users.filter(u => u.toLowerCase().includes(query)) : users;

  function pick(u){
    setSelected(u);
    setName(u);
    setError('');
  }

  function handleChange(e){
    setName(e.target.value);
    setSelected(null);
    setError('');
  }

  function handleNewUser(){
    setSelected(null);
    setName('');
    setError('');
    if (inputRef.current) inputRef.current.focus();
  }

  function handleDelete(){
    const target = selected || (users.includes(name.trim()) ? name.trim() : null);
    if (!target) { setError('Select an existing user from the list to delete.'); return; }
    if (!window.confirm(`Delete user "${target}"? This removes their saved progress.`)) return;
    const all = loadUsers();
    delete all[target];
    saveUsers(all);
    localStorage.removeItem(LS_PROFILE_PREFIX + target);
    setUsers(Object.keys(all).sort((a,b)=>a.localeCompare(b)));
    if (selected === target) setSelected(null);
    if (name.trim() === target) setName('');
  }

  function handleEnter(){
    const uname = name.trim();
    if (!uname) { setError('Please enter your name.'); return; }
    const all = loadUsers();
    if (!all[uname]) {
      all[uname] = { createdAt: new Date().toISOString() };
      saveUsers(all);
      saveProfile(uname, defaultProfile());
    }
    setStoredUser(uname);
    onLogin(uname);
  }

  function onKeyDown(e){
    if (e.key === 'Enter') { e.preventDefault(); handleEnter(); }
  }

  return (
    <div className="screen login-screen">
      <div className="hero name-hero">
        <h1 className="name-brand">Tamil Master Typing</h1>
        <div className="diamond-rule"><span>❖</span></div>
      </div>
      <div className="login-card name-card">
        <h2 className="welcome-title">Welcome to Tamil Master Typing</h2>

        <label className="name-field-label">Enter your name
          <input
            ref={inputRef}
            className={`name-input ${selected ? 'is-selected' : ''}`}
            value={name}
            onChange={handleChange}
            onKeyDown={onKeyDown}
            autoFocus
            placeholder="Type your name…"
          />
        </label>

        <ul className="name-list">
          {filtered.length === 0 && (
            <li className="name-empty">No matching users — tap "I am a new user" to create one.</li>
          )}
          {filtered.map(u => (
            <li key={u} className={u === selected ? 'active' : ''} onClick={()=>pick(u)}>{u}</li>
          ))}
        </ul>

        {error && <div className="login-error">{error}</div>}

        <button type="button" className="new-user-btn" onClick={handleNewUser}>
          <span className="icon-user" aria-hidden="true">👤</span> I am a new user
        </button>

        <div className="login-actions">
          <button type="button" className="delete-user-btn" onClick={handleDelete}>
            <span aria-hidden="true">🗑</span> Delete User
          </button>
          <button type="button" className="card-btn login-submit enter-btn" onClick={handleEnter}>Enter</button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   DASHBOARD
   ========================================================================= */
function Dashboard({ user, onNav }){
  const profile = loadProfile(user);
  const totalSessions = profile.sessions.length;
  const bestWpm = profile.sessions.reduce((m,s)=>Math.max(m, s.wpm||0), 0);

  return (
    <div className="screen">
      <div className="hero">
        <h1>வணக்கம், {user}!</h1>
        <p>Your Dashboard · Speed Levels · Games · Reports · Help</p>
        <div className="leaf-rule"></div>
      </div>

      <div className="stat-bar dash-stats">
        <div className="stat"><div className="num">{totalSessions}</div><div className="lbl">SESSIONS</div></div>
        <div className="stat"><div className="num">{bestWpm}</div><div className="lbl">BEST WPM</div></div>
        <div className="stat"><div className="num">{profile.letterLevel}/20</div><div className="lbl">LETTER LEVEL</div></div>
        <div className="stat"><div className="num">{profile.paragraphLevel}/20</div><div className="lbl">PARAGRAPH LEVEL</div></div>
      </div>

      <h3 className="section-title">⌨️ Speed Typing</h3>
      <div className="home-grid">
        <div className="card">
          <span className="card-tag">LETTERS · 20 LEVELS</span>
          <span className="icon">🔤</span>
          <h3>எழுத்து பயிற்சி</h3>
          <p>Structured letter-by-letter drills across 20 levels — from a handful of vowels up to the full Tamil99 keyboard.</p>
          <button className="card-btn" onClick={()=>onNav('letterLevels')}>Open Levels</button>
        </div>
        <div className="card">
          <span className="card-tag">PARAGRAPH · 20 LEVELS</span>
          <span className="icon">📖</span>
          <h3>பத்தி பயிற்சி</h3>
          <p>Progressively longer real Tamil paragraphs across 20 levels, building genuine reading-while-typing speed.</p>
          <button className="card-btn" onClick={()=>onNav('paragraphLevels')}>Open Levels</button>
        </div>
        <div className="card">
          <span className="card-tag">FREE MODE</span>
          <span className="icon">⏱️</span>
          <h3>வேக சோதனை</h3>
          <p>Open speed test: pick 1 / 3 / 5 minutes and go all-out for your top WPM, no level restrictions.</p>
          <button className="card-btn" onClick={()=>onNav('speed')}>Start Speed Test</button>
        </div>
      </div>

      <h3 className="section-title">🎮 Typing Games</h3>
      <div className="home-grid">
        <div className="card">
          <span className="card-tag">GAME 1</span>
          <span className="icon">🌧️</span>
          <h3>எழுத்து மழை</h3>
          <p>Falling Letters — press the correct physical key before each letter hits the floor.</p>
          <button className="card-btn" onClick={()=>onNav('gameFalling')}>Play Game</button>
        </div>
        <div className="card">
          <span className="card-tag">GAME 2</span>
          <span className="icon">💬</span>
          <h3>சொல் குமிழி</h3>
          <p>Word Bubble Pop — type the whole floating word, key by key, before it reaches the bottom.</p>
          <button className="card-btn" onClick={()=>onNav('gameWordPop')}>Play Game</button>
        </div>
        <div className="card">
          <span className="card-tag">GAME 3</span>
          <span className="icon">🚀</span>
          <h3>வேக பந்தயம்</h3>
          <p>Rocket Race — type words correctly to launch your rocket ahead of the AI before time runs out.</p>
          <button className="card-btn" onClick={()=>onNav('gameRace')}>Play Game</button>
        </div>
      </div>

      <h3 className="section-title">📊 Progress &amp; Help</h3>
      <div className="home-grid">
        <div className="card">
          <span className="card-tag">REPORTS</span>
          <span className="icon">📈</span>
          <h3>அறிக்கை</h3>
          <p>Graphical charts and a written log of every session — WPM, accuracy and scores over time.</p>
          <button className="card-btn" onClick={()=>onNav('reports')}>View Reports</button>
        </div>
        <div className="card">
          <span className="card-tag">HELP</span>
          <span className="icon">❓</span>
          <h3>உதவி</h3>
          <p>Instructions for every mode, plus a letter-identification guide showing key &amp; finger for each character.</p>
          <button className="card-btn" onClick={()=>onNav('help')}>Open Help</button>
        </div>
      </div>
      <div className="footer-note">Every key on the keyboard below is color-coded by finger — the on-screen guide always shows which finger to use next.</div>
    </div>
  );
}

/* =========================================================================
   LEVEL SELECT (shared by letter & paragraph tracks)
   ========================================================================= */
function LevelSelect({ user, type, onNav }){
  const profile = loadProfile(user);
  const unlocked = type === 'letter' ? profile.letterLevel : profile.paragraphLevel;
  const sessionType = type === 'letter' ? 'level-letter' : 'level-paragraph';
  const levels = Array.from({length: 20}, (_,i)=>i+1);
  const title = type === 'letter' ? '🔤 எழுத்து பயிற்சி · Letter Levels' : '📖 பத்தி பயிற்சி · Paragraph Levels';

  function bestFor(lvl){
    const matches = profile.sessions.filter(s => s.type === sessionType && s.level === lvl);
    if (!matches.length) return null;
    return matches.reduce((best, s) => (!best || s.wpm > best.wpm) ? s : best, null);
  }

  return (
    <div className="screen">
      <div className="screen-header">
        <h2>{title}</h2>
        <button className="home-btn" onClick={()=>onNav('dashboard')}>← Dashboard</button>
      </div>
      <p className="level-intro">Finish a level with at least {PASS_ACCURACY}% accuracy to unlock the next one. Unlocked levels can be replayed any time.</p>
      <div className="level-grid">
        {levels.map(lvl => {
          const locked = lvl > unlocked;
          const best = bestFor(lvl);
          return (
            <button key={lvl}
              className={`level-tile ${locked?'locked':''} ${lvl===unlocked?'current':''}`}
              disabled={locked}
              onClick={()=>onNav('levelPlay', {type, level: lvl})}>
              <div className="level-num">{locked ? '🔒' : lvl}</div>
              {!locked && <div className="level-label">Level {lvl}</div>}
              {best && <div className="level-best">{best.wpm} WPM · {best.accuracy}%</div>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* =========================================================================
   LEVEL PLAY — runs one letter or paragraph level
   ========================================================================= */
function LevelPlay({ user, type, level, onExit, onNav }){
  const [phase, setPhase] = useState('ready'); // ready | running | done
  const [typedCount, setTypedCount] = useState(0);
  const [states, setStates] = useState([]);
  const [flash, setFlash] = useState(null);
  const [results, setResults] = useState(null);

  const decomposedRef = useRef([]);
  const typedCountRef = useRef(0);
  const startTimeRef = useRef(null);
  const totalKeyRef = useRef(0);
  const errKeyRef = useRef(0);
  const flashTimeoutRef = useRef(null);

  const config = type === 'letter' ? letterLevelConfig(level) : paragraphLevelConfig(level);

  const setupText = useCallback(() => {
    const text = type === 'letter' ? buildLetterDrillText(level) : paragraphLevelConfig(level).text;
    const decomposed = decompose(text);
    decomposedRef.current = decomposed;
    typedCountRef.current = 0;
    totalKeyRef.current = 0;
    errKeyRef.current = 0;
    startTimeRef.current = null;
    setTypedCount(0);
    setStates(decomposed.map((_,idx)=> idx===0?'current':'pending'));
    setResults(null);
  }, [type, level]);

  const start = () => { setupText(); setPhase('running'); };

  const finish = useCallback(() => {
    const elapsedSec = startTimeRef.current ? (Date.now()-startTimeRef.current)/1000 : 0;
    const minutes = Math.max(elapsedSec/60, 1/60);
    const correctChars = Math.max(0, typedCountRef.current - errKeyRef.current);
    const wpm = Math.round((correctChars/5)/minutes) || 0;
    const acc = totalKeyRef.current ? Math.round(((totalKeyRef.current-errKeyRef.current)/totalKeyRef.current)*100) : 100;
    const passed = acc >= PASS_ACCURACY;
    addSession(user, {
      type: type === 'letter' ? 'level-letter' : 'level-paragraph',
      level, wpm, accuracy: acc, passed,
      durationSec: Math.round(elapsedSec), charsTyped: typedCountRef.current, errors: errKeyRef.current
    });
    if (passed) unlockNextLevel(user, type, level);
    setResults({ wpm, accuracy: acc, passed, charsTyped: typedCountRef.current, errors: errKeyRef.current });
    setPhase('done');
  }, [user, type, level]);

  useEffect(() => {
    if (phase !== 'running') return;
    function handleKey(e){
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const decomposed = decomposedRef.current;
      if (e.key === 'Backspace') {
        e.preventDefault();
        if (typedCountRef.current > 0) {
          typedCountRef.current -= 1;
          setStates(prev => {
            const next = prev.slice();
            const idx = typedCountRef.current;
            next[idx] = 'current';
            if (idx+1 < next.length && next[idx+1]==='current') next[idx+1]='pending';
            return next;
          });
          setTypedCount(typedCountRef.current);
        }
        return;
      }
      const physKey = physicalKeyFromEvent(e);
      if (physKey === null) return;
      const idx = typedCountRef.current;
      if (idx >= decomposed.length) return;
      e.preventDefault();
      if (!startTimeRef.current) startTimeRef.current = Date.now();
      const expected = decomposed[idx];
      const expectedKey = (expected.key || '').toString().toUpperCase();
      const pressedKey = physKey.toUpperCase();
      const shiftOk = !!expected.shift === !!e.shiftKey;
      const isSpaceMatch = expected.key === ' ' && physKey === ' ';
      const correct = isSpaceMatch || (pressedKey===expectedKey && (expected.passthrough || shiftOk));
      totalKeyRef.current += 1;
      if (!correct) errKeyRef.current += 1;
      setFlash({ key: expected.key, correct });
      clearTimeout(flashTimeoutRef.current);
      flashTimeoutRef.current = setTimeout(()=>setFlash(null), 150);
      typedCountRef.current += 1;
      setStates(prev => {
        const next = prev.slice();
        next[idx] = correct ? 'correct' : 'incorrect';
        if (idx+1 < next.length) next[idx+1] = 'current';
        return next;
      });
      setTypedCount(typedCountRef.current);
      if (typedCountRef.current >= decomposed.length) finish();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [phase, finish]);

  const nextEntry = decomposedRef.current[typedCountRef.current];
  const nextFinger = nextEntry ? (KEY_INFO[(nextEntry.key||'').toUpperCase()] ? KEY_INFO[(nextEntry.key||'').toUpperCase()].finger : 'thumb') : null;

  if (phase === 'ready') {
    return (
      <div className="screen">
        <div className="screen-header">
          <h2>{type==='letter'?'🔤':'📖'} Level {level} <span className="pill"><b>{type==='letter'?'Letters':'Paragraph'}</b></span></h2>
          <button className="home-btn" onClick={onExit}>← Levels</button>
        </div>
        <div className="level-ready-card">
          <p>{type==='letter'
            ? `This level drills ${config.pool.length} letters across roughly ${config.length} keystrokes.`
            : `This level's passage combines ${config.passageCount} paragraph(s) — read and type it as accurately as you can.`}</p>
          {type==='letter' && (
            <div className="pool-chips">
              {config.pool.map((l,i)=><span key={i} className="pool-chip">{l}</span>)}
            </div>
          )}
          <p className="level-pass-note">Pass mark: {PASS_ACCURACY}% accuracy to unlock Level {Math.min(20, level+1)}.</p>
          <button className="big-play-btn" onClick={start}>Start Level {level}</button>
        </div>
        <Keyboard activeKey={null} />
      </div>
    );
  }

  return (
    <div className="screen">
      <div className="screen-header">
        <h2>{type==='letter'?'🔤':'📖'} Level {level}</h2>
        <button className="home-btn" onClick={onExit}>← Levels</button>
      </div>
      <div className="stat-bar">
        <div className="stat"><div className="num">{typedCount}/{decomposedRef.current.length}</div><div className="lbl">PROGRESS</div></div>
      </div>
      <div className="passage-box">
        {decomposedRef.current.map((d,i) => (
          <span key={i} className={`char-${states[i]||'pending'}`}>{d.char===' '?'\u00A0':d.char}</span>
        ))}
      </div>
      {nextEntry && (
        <div className="finger-hint">
          Next: <span className="fh-char">{nextEntry.char}</span>
          → key <b>{nextEntry.key===' '?'SPACE':nextEntry.key}</b>
          {nextEntry.shift ? <b> + SHIFT</b> : null} → use
          <span className="finger-dot" style={{color:HAND_COLOR[nextFinger]||'#8a8a8a', background:HAND_COLOR[nextFinger]||'#8a8a8a'}}></span>
          <b>{FINGER_LABEL[nextFinger] || 'Thumb'}</b>
        </div>
      )}
      <Keyboard activeKey={nextEntry?nextEntry.key:null} activeShift={nextEntry?nextEntry.shift:false} flash={flash} />

      {phase === 'done' && results && (
        <div className="overlay">
          <div className="result-card">
            <h2>{results.passed ? '🎉 Level Passed!' : '😕 Not quite there'}</h2>
            <div className="sub">{results.passed ? 'Great job — the next level is unlocked.' : `You need ${PASS_ACCURACY}% accuracy to pass. Try again!`}</div>
            <div className="result-grid">
              <div className="rbox"><div className="v">{results.wpm}</div><div className="k">WPM</div></div>
              <div className="rbox"><div className="v">{results.accuracy}%</div><div className="k">ACCURACY</div></div>
              <div className="rbox"><div className="v">{results.charsTyped}</div><div className="k">CHARACTERS</div></div>
              <div className="rbox"><div className="v">{results.errors}</div><div className="k">ERRORS</div></div>
            </div>
            <div className="result-actions">
              <button className="card-btn" onClick={()=>setPhase('ready')}>Retry</button>
              {results.passed && level < 20 && <button className="card-btn" onClick={()=>onNav('levelPlay',{type, level: level+1})}>Next Level →</button>}
              <button className="btn-ghost" onClick={onExit}>Back to Levels</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   SPEED TEST (free mode, 1/3/5 minutes)
   ========================================================================= */
function buildTargetText(durationSec){
  const approxCharsNeeded = durationSec * 14; // generous buffer at fast typing speeds
  let text = '';
  let i = 0;
  while (text.length < approxCharsNeeded) {
    text += (text ? ' ' : '') + PASSAGES[i % PASSAGES.length];
    i++;
  }
  return text;
}

function SpeedTest({ onExit, user }){
  const [phase, setPhase] = useState('setup'); // setup | running | done
  const [duration, setDuration] = useState(60);
  const [remaining, setRemaining] = useState(60);
  const [typedCount, setTypedCount] = useState(0);
  const [states, setStates] = useState([]);
  const [flash, setFlash] = useState(null);
  const [liveWpm, setLiveWpm] = useState(0);
  const [liveAcc, setLiveAcc] = useState(100);
  const [results, setResults] = useState(null);

  const decomposedRef = useRef([]);
  const typedCountRef = useRef(0);
  const startTimeRef = useRef(null);
  const totalKeyRef = useRef(0);
  const errKeyRef = useRef(0);
  const tickRef = useRef(null);
  const flashTimeoutRef = useRef(null);

  const startTest = (mins) => {
    const secs = mins * 60;
    const target = buildTargetText(secs);
    const decomposed = decompose(target);
    decomposedRef.current = decomposed;
    typedCountRef.current = 0;
    totalKeyRef.current = 0;
    errKeyRef.current = 0;
    startTimeRef.current = null;
    setDuration(secs);
    setRemaining(secs);
    setTypedCount(0);
    setStates(decomposed.map((_, idx) => idx === 0 ? 'current' : 'pending'));
    setLiveWpm(0); setLiveAcc(100);
    setResults(null);
    setPhase('running');
  };

  const finishTest = useCallback(() => {
    clearInterval(tickRef.current);
    const elapsedSec = startTimeRef.current ? (Date.now() - startTimeRef.current) / 1000 : 0;
    const minutes = Math.max(elapsedSec / 60, 1/60);
    const correctChars = Math.max(0, typedCountRef.current - errKeyRef.current);
    const wpm = Math.round((correctChars / 5) / minutes) || 0;
    const acc = totalKeyRef.current ? Math.round(((totalKeyRef.current - errKeyRef.current)/totalKeyRef.current)*100) : 100;
    const res = {
      wpm, accuracy: acc,
      durationSec: Math.round(elapsedSec),
      totalKeystrokes: totalKeyRef.current,
      errors: errKeyRef.current,
      charsTyped: typedCountRef.current
    };
    addSession(user, { type: 'speed', wpm, accuracy: acc, durationSec: res.durationSec, errors: res.errors, charsTyped: res.charsTyped });
    setResults(res);
    setPhase('done');
  }, [user]);

  // countdown timer — starts only once the user presses the first key
  useEffect(() => {
    if (phase !== 'running') return;
    tickRef.current = setInterval(() => {
      if (!startTimeRef.current) return; // not started typing yet
      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      const left = Math.max(0, Math.round(duration - elapsed));
      setRemaining(left);
      if (left <= 0) finishTest();
    }, 250);
    return () => clearInterval(tickRef.current);
  }, [phase, duration, finishTest]);

  useEffect(() => {
    if (phase !== 'running') return;
    function handleKey(e){
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const decomposed = decomposedRef.current;

      if (e.key === 'Backspace') {
        e.preventDefault();
        if (typedCountRef.current > 0) {
          typedCountRef.current -= 1;
          setStates(prev => {
            const next = prev.slice();
            const idx = typedCountRef.current;
            next[idx] = 'current';
            if (idx + 1 < next.length && next[idx+1] === 'current') next[idx+1] = 'pending';
            return next;
          });
          setTypedCount(typedCountRef.current);
        }
        return;
      }

      const physKey = physicalKeyFromEvent(e);
      if (physKey === null) return;
      const idx = typedCountRef.current;
      if (idx >= decomposed.length) return;
      e.preventDefault();

      if (!startTimeRef.current) startTimeRef.current = Date.now();

      const expected = decomposed[idx];
      const expectedKey = (expected.key || '').toString().toUpperCase();
      const pressedKey = physKey.toUpperCase();
      const shiftOk = !!expected.shift === !!e.shiftKey;
      const isSpaceMatch = expected.key === ' ' && physKey === ' ';
      const correct = isSpaceMatch || (pressedKey === expectedKey && (expected.passthrough || shiftOk));

      totalKeyRef.current += 1;
      if (!correct) errKeyRef.current += 1;

      setFlash({ key: expected.key, correct });
      clearTimeout(flashTimeoutRef.current);
      flashTimeoutRef.current = setTimeout(() => setFlash(null), 150);

      typedCountRef.current += 1;
      setStates(prev => {
        const next = prev.slice();
        next[idx] = correct ? 'correct' : 'incorrect';
        if (idx + 1 < next.length) next[idx+1] = 'current';
        return next;
      });
      setTypedCount(typedCountRef.current);

      const elapsed = startTimeRef.current ? (Date.now()-startTimeRef.current)/1000 : 0;
      const minutes = Math.max(elapsed/60, 1/60);
      const correctSoFar = Math.max(0, typedCountRef.current - errKeyRef.current);
      setLiveWpm(Math.round((correctSoFar/5)/minutes) || 0);
      setLiveAcc(totalKeyRef.current ? Math.round(((totalKeyRef.current-errKeyRef.current)/totalKeyRef.current)*100) : 100);

      if (typedCountRef.current >= decomposed.length) finishTest();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [phase, finishTest]);

  const nextEntry = decomposedRef.current[typedCountRef.current];
  const nextFinger = nextEntry ? (KEY_INFO[(nextEntry.key||'').toUpperCase()] ? KEY_INFO[(nextEntry.key||'').toUpperCase()].finger : 'thumb') : null;

  if (phase === 'setup') {
    return (
      <div className="screen">
        <div className="screen-header">
          <h2>⏱️ வேக சோதனை · Speed Test</h2>
          <button className="home-btn" onClick={onExit}>← Dashboard</button>
        </div>
        <p style={{color:'var(--text-dim)', textAlign:'center'}}>Choose a duration. The timer begins the instant you type the first character and won't stop until time is up.</p>
        <div className="duration-pick">
          <button className="dur-btn" onClick={()=>startTest(1)}>1 <span>minute</span></button>
          <button className="dur-btn" onClick={()=>startTest(3)}>3 <span>minutes</span></button>
          <button className="dur-btn" onClick={()=>startTest(5)}>5 <span>minutes</span></button>
        </div>
        <Keyboard activeKey={null} />
      </div>
    );
  }

  return (
    <div className="screen">
      <div className="screen-header">
        <h2>⏱️ வேக சோதனை · Speed Test</h2>
        <button className="home-btn" onClick={onExit}>← Dashboard</button>
      </div>

      <div className="stat-bar">
        <div className="stat time"><div className="num">{remaining}s</div><div className="lbl">TIME LEFT</div></div>
        <div className="stat"><div className="num">{liveWpm}</div><div className="lbl">WPM</div></div>
        <div className="stat"><div className="num">{liveAcc}%</div><div className="lbl">ACCURACY</div></div>
        <div className="stat"><div className="num">{typedCount}</div><div className="lbl">CHARACTERS</div></div>
      </div>

      <div className="passage-box">
        {decomposedRef.current.slice(0, Math.max(typedCount + 60, 60)).map((d, i) => (
          <span key={i} className={`char-${states[i] || 'pending'}`}>{d.char === ' ' ? '\u00A0' : d.char}</span>
        ))}
      </div>

      {nextEntry && (
        <div className="finger-hint">
          Next: <span className="fh-char">{nextEntry.char}</span>
          → key <b>{nextEntry.key === ' ' ? 'SPACE' : nextEntry.key}</b>
          {nextEntry.shift ? <b> + SHIFT</b> : null} → use
          <span className="finger-dot" style={{color:HAND_COLOR[nextFinger]||'#8a8a8a', background:HAND_COLOR[nextFinger]||'#8a8a8a'}}></span>
          <b>{FINGER_LABEL[nextFinger] || 'Thumb'}</b>
        </div>
      )}

      <Keyboard activeKey={nextEntry ? nextEntry.key : null} activeShift={nextEntry ? nextEntry.shift : false} flash={flash} />

      {phase === 'done' && results && (
        <div className="overlay">
          <div className="result-card">
            <h2>⏹️ Time's up!</h2>
            <div className="sub">Here's how you did</div>
            <div className="result-grid">
              <div className="rbox"><div className="v">{results.wpm}</div><div className="k">WORDS / MIN</div></div>
              <div className="rbox"><div className="v">{results.accuracy}%</div><div className="k">ACCURACY</div></div>
              <div className="rbox"><div className="v">{results.charsTyped}</div><div className="k">CHARACTERS TYPED</div></div>
              <div className="rbox"><div className="v">{results.errors}</div><div className="k">ERRORS</div></div>
            </div>
            <div className="result-actions">
              <button className="card-btn" onClick={()=>setPhase('setup')}>Try Again</button>
              <button className="btn-ghost" onClick={onExit}>Back to Dashboard</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   GAME 1 — FALLING LETTERS
   ========================================================================= */
function FallingLettersGame({ onExit, user }){
  const [running, setRunning] = useState(false);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [letters, setLetters] = useState([]);
  const [flash, setFlash] = useState(null);
  const areaRef = useRef(null);
  const stateRef = useRef({ letters: [], score: 0, lives: 3, spawnTimer: 0, spawnInterval: 55, frame: 0 });
  const loopRef = useRef(null);
  const startTimeRef = useRef(null);

  const start = () => {
    stateRef.current = { letters: [], score: 0, lives: 3, spawnTimer: 0, spawnInterval: 55, frame: 0 };
    startTimeRef.current = Date.now();
    setScore(0); setLives(3); setOver(false); setLetters([]);
    setRunning(true);
  };

  useEffect(() => {
    if (!running) return;
    loopRef.current = setInterval(() => {
      const s = stateRef.current;
      s.frame++;
      s.spawnTimer++;
      const interval = Math.max(22, s.spawnInterval - Math.floor(s.score/25));
      if (s.spawnTimer >= interval) {
        s.spawnTimer = 0;
        const ch = GAME_LETTERS[Math.floor(Math.random()*GAME_LETTERS.length)];
        const info = findKeyFor(ch);
        if (info) {
          s.letters.push({ id: Math.random().toString(36).slice(2), char: ch, key: info.key, shift: info.shift,
            x: 8 + Math.random()*84, y: -8, speed: 0.55 + Math.min(s.score/600, 1.6) });
        }
      }
      const survivors = [];
      let lostLife = false;
      s.letters.forEach(l => {
        l.y += l.speed;
        if (l.y >= 92) { s.lives -= 1; lostLife = true; }
        else survivors.push(l);
      });
      s.letters = survivors;
      setLetters(survivors.map(l => ({...l})));
      if (lostLife) {
        setLives(s.lives);
        if (s.lives <= 0) {
          clearInterval(loopRef.current);
          setRunning(false); setOver(true);
          const durationSec = startTimeRef.current ? Math.round((Date.now()-startTimeRef.current)/1000) : 0;
          addSession(user, { type: 'game-falling', score: s.score, durationSec });
        }
      }
    }, 45);
    return () => clearInterval(loopRef.current);
  }, [running, user]);

  useEffect(() => {
    if (!running) return;
    function handleKey(e){
      if (e.metaKey || e.ctrlKey || e.altKey || e.key === 'Backspace') return;
      const physKey = physicalKeyFromEvent(e);
      if (physKey === null || physKey === ' ') return;
      e.preventDefault();
      const upper = physKey.toUpperCase();
      const s = stateRef.current;
      let target = null;
      s.letters.forEach(l => {
        if (l.key.toUpperCase() === upper && !!l.shift === !!e.shiftKey) {
          if (!target || l.y > target.y) target = l;
        }
      });
      setFlash({ key: upper, correct: !!target });
      setTimeout(()=>setFlash(null), 150);
      if (target) {
        s.letters = s.letters.filter(l => l !== target);
        s.score += 10;
        setScore(s.score);
        setLetters(s.letters.map(l=>({...l})));
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [running]);

  return (
    <div className="screen">
      <div className="screen-header">
        <h2>🌧️ எழுத்து மழை · Falling Letters</h2>
        <button className="home-btn" onClick={onExit}>← Home</button>
      </div>
      <div className="stat-bar">
        <div className="stat"><div className="num">{score}</div><div className="lbl">SCORE</div></div>
        <div className="stat danger"><div className="num">{'❤️'.repeat(Math.max(lives,0)) || '—'}</div><div className="lbl">LIVES</div></div>
      </div>
      <div className="game-area" ref={areaRef}>
        <div className="floor"></div>
        {letters.map(l => (
          <div key={l.id} className={`falling-item ${l.shift?'shift':''}`} style={{left:`${l.x}%`, top:`${l.y}%`}}>
            <div className="glyph">{l.char}</div>
            <div className="keytag">{l.shift ? '⇧ ' : ''}{l.key}</div>
          </div>
        ))}
        {!running && (
          <div className="game-overlay-msg">
            {over ? <div>Game Over — Score: {score}</div> : <div>Press the physical key matching each falling Tamil letter before it reaches the floor.</div>}
            <button className="big-play-btn" onClick={start}>{over ? 'Play Again' : 'Start Game'}</button>
          </div>
        )}
      </div>
      <Keyboard activeKey={null} flash={flash} />
    </div>
  );
}

/* =========================================================================
   GAME 2 — WORD BUBBLE POP
   ========================================================================= */
function WordPopGame({ onExit, user }){
  const [running, setRunning] = useState(false);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [bubble, setBubble] = useState(null); // {word, decomposed, typedCount, y, speed}
  const [flash, setFlash] = useState(null);

  const bubbleRef = useRef(null);
  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const streakRef = useRef(0);
  const loopRef = useRef(null);
  const startTimeRef = useRef(null);

  const spawnWord = useCallback(() => {
    const word = GAME_WORDS[Math.floor(Math.random()*GAME_WORDS.length)];
    const decomposed = decompose(word);
    const speed = 0.28 + Math.min(scoreRef.current/400, 1.1);
    const b = { word, decomposed, typedCount: 0, y: -8, speed };
    bubbleRef.current = b;
    setBubble({...b});
  }, []);

  const start = () => {
    scoreRef.current = 0; livesRef.current = 3; streakRef.current = 0;
    startTimeRef.current = Date.now();
    setScore(0); setLives(3); setStreak(0); setOver(false);
    setRunning(true);
    spawnWord();
  };

  useEffect(() => {
    if (!running) return;
    loopRef.current = setInterval(() => {
      const b = bubbleRef.current;
      if (!b) return;
      b.y += b.speed;
      if (b.y >= 88) {
        livesRef.current -= 1;
        setLives(livesRef.current);
        streakRef.current = 0; setStreak(0);
        if (livesRef.current <= 0) {
          clearInterval(loopRef.current);
          setRunning(false); setOver(true);
          const durationSec = startTimeRef.current ? Math.round((Date.now()-startTimeRef.current)/1000) : 0;
          addSession(user, { type: 'game-wordpop', score: scoreRef.current, durationSec });
          return;
        }
        spawnWord();
        return;
      }
      setBubble({...b});
    }, 45);
    return () => clearInterval(loopRef.current);
  }, [running, spawnWord, user]);

  useEffect(() => {
    if (!running) return;
    function handleKey(e){
      if (e.metaKey || e.ctrlKey || e.altKey || e.key === 'Backspace') return;
      const b = bubbleRef.current;
      if (!b) return;
      const physKey = physicalKeyFromEvent(e);
      if (physKey === null) return;
      e.preventDefault();
      const expected = b.decomposed[b.typedCount];
      if (!expected) return;
      const expectedKey = (expected.key||'').toString().toUpperCase();
      const pressedKey = physKey.toUpperCase();
      const isSpaceMatch = expected.key === ' ' && physKey === ' ';
      const correct = isSpaceMatch || (pressedKey === expectedKey && (!!expected.shift === !!e.shiftKey || expected.passthrough));

      setFlash({ key: expected.key, correct });
      setTimeout(()=>setFlash(null), 150);

      if (correct) {
        b.typedCount += 1;
        if (b.typedCount >= b.decomposed.length) {
          scoreRef.current += b.word.length * 10 + streakRef.current * 5;
          streakRef.current += 1;
          setScore(scoreRef.current);
          setStreak(streakRef.current);
          spawnWord();
          return;
        }
        setBubble({...b});
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [running, spawnWord]);

  const nextEntry = bubble ? bubble.decomposed[bubble.typedCount] : null;
  const nextFinger = nextEntry ? (KEY_INFO[(nextEntry.key||'').toUpperCase()] ? KEY_INFO[(nextEntry.key||'').toUpperCase()].finger : 'thumb') : null;

  return (
    <div className="screen">
      <div className="screen-header">
        <h2>💬 சொல் குமிழி · Word Bubble Pop</h2>
        <button className="home-btn" onClick={onExit}>← Home</button>
      </div>
      <div className="stat-bar">
        <div className="stat"><div className="num">{score}</div><div className="lbl">SCORE</div></div>
        <div className="stat"><div className="num">x{streak}</div><div className="lbl">STREAK</div></div>
        <div className="stat danger"><div className="num">{'❤️'.repeat(Math.max(lives,0)) || '—'}</div><div className="lbl">LIVES</div></div>
      </div>
      <div className="game-area">
        <div className="floor"></div>
        {bubble && (
          <div className="word-bubble" style={{top:`${bubble.y}%`}}>
            {bubble.decomposed.map((d,i) => (
              <span key={i} className={`wch ${i < bubble.typedCount ? 'done' : i === bubble.typedCount ? 'cur' : ''}`}>{d.char}</span>
            ))}
          </div>
        )}
        {!running && (
          <div className="game-overlay-msg">
            {over ? <div>Game Over — Score: {score}</div> : <div>Type the whole falling word, key by key, before it reaches the bottom.</div>}
            <button className="big-play-btn" onClick={start}>{over ? 'Play Again' : 'Start Game'}</button>
          </div>
        )}
      </div>
      {nextEntry && (
        <div className="finger-hint">
          Next key: <b>{nextEntry.key === ' ' ? 'SPACE' : nextEntry.key}</b>
          {nextEntry.shift ? <b> + SHIFT</b> : null} → use
          <span className="finger-dot" style={{color:HAND_COLOR[nextFinger]||'#8a8a8a', background:HAND_COLOR[nextFinger]||'#8a8a8a'}}></span>
          <b>{FINGER_LABEL[nextFinger] || 'Thumb'}</b>
        </div>
      )}
      <Keyboard activeKey={nextEntry ? nextEntry.key : null} activeShift={nextEntry ? nextEntry.shift : false} flash={flash} />
    </div>
  );
}

/* =========================================================================
   GAME 3 — ROCKET RACE
   ========================================================================= */
function RaceGame({ onExit, user }){
  const RACE_SECONDS = 45;
  const STEP = 100 / 12; // ~12 words to reach the finish line

  const [running, setRunning] = useState(false);
  const [over, setOver] = useState(false);
  const [won, setWon] = useState(false);
  const [playerPct, setPlayerPct] = useState(0);
  const [aiPct, setAiPct] = useState(0);
  const [wordsDone, setWordsDone] = useState(0);
  const [remaining, setRemaining] = useState(RACE_SECONDS);
  const [current, setCurrent] = useState(null);
  const [flash, setFlash] = useState(null);

  const playerRef = useRef(0);
  const aiRef = useRef(0);
  const wordsRef = useRef(0);
  const currentRef = useRef(null);
  const startRef = useRef(null);
  const tickRef = useRef(null);
  const totalKeyRef = useRef(0);
  const errKeyRef = useRef(0);
  const endedRef = useRef(false);

  const spawnWord = useCallback(() => {
    const word = GAME_WORDS[Math.floor(Math.random()*GAME_WORDS.length)];
    const decomposed = decompose(word);
    const c = { word, decomposed, typedCount: 0 };
    currentRef.current = c;
    setCurrent({...c});
  }, []);

  const start = () => {
    playerRef.current = 0; aiRef.current = 0; wordsRef.current = 0;
    totalKeyRef.current = 0; errKeyRef.current = 0;
    endedRef.current = false;
    startRef.current = Date.now();
    setPlayerPct(0); setAiPct(0); setWordsDone(0); setRemaining(RACE_SECONDS);
    setOver(false); setWon(false); setRunning(true);
    spawnWord();
  };

  const endGame = useCallback((didWin) => {
    if (endedRef.current) return;
    endedRef.current = true;
    clearInterval(tickRef.current);
    setRunning(false); setOver(true); setWon(didWin);
    const elapsedSec = startRef.current ? (Date.now()-startRef.current)/1000 : 0;
    const acc = totalKeyRef.current ? Math.round(((totalKeyRef.current-errKeyRef.current)/totalKeyRef.current)*100) : 100;
    const minutes = Math.max(elapsedSec/60, 1/60);
    const correctChars = Math.max(0, totalKeyRef.current - errKeyRef.current);
    const wpm = Math.round((correctChars/5)/minutes) || 0;
    addSession(user, { type: 'game-race', score: wordsRef.current*10, wpm, accuracy: acc, won: didWin, wordsDone: wordsRef.current, durationSec: Math.round(elapsedSec) });
  }, [user]);

  useEffect(() => {
    if (!running) return;
    tickRef.current = setInterval(() => {
      aiRef.current = Math.min(100, aiRef.current + 0.55);
      setAiPct(aiRef.current);
      const left = Math.max(0, RACE_SECONDS - Math.floor((Date.now()-startRef.current)/1000));
      setRemaining(left);
      if (aiRef.current >= 100) { endGame(false); return; }
      if (left <= 0) { endGame(playerRef.current >= aiRef.current); }
    }, 100);
    return () => clearInterval(tickRef.current);
  }, [running, endGame]);

  useEffect(() => {
    if (!running) return;
    function handleKey(e){
      if (e.metaKey || e.ctrlKey || e.altKey || e.key === 'Backspace') return;
      const c = currentRef.current;
      if (!c) return;
      const physKey = physicalKeyFromEvent(e);
      if (physKey === null) return;
      e.preventDefault();
      const expected = c.decomposed[c.typedCount];
      if (!expected) return;
      const expectedKey = (expected.key||'').toString().toUpperCase();
      const pressedKey = physKey.toUpperCase();
      const isSpaceMatch = expected.key===' ' && physKey===' ';
      const correct = isSpaceMatch || (pressedKey===expectedKey && (!!expected.shift===!!e.shiftKey || expected.passthrough));
      totalKeyRef.current += 1;
      if (!correct) errKeyRef.current += 1;
      setFlash({key: expected.key, correct});
      setTimeout(()=>setFlash(null), 150);
      if (correct) {
        c.typedCount += 1;
        if (c.typedCount >= c.decomposed.length) {
          wordsRef.current += 1;
          setWordsDone(wordsRef.current);
          playerRef.current = Math.min(100, playerRef.current + STEP);
          setPlayerPct(playerRef.current);
          if (playerRef.current >= 100) { endGame(true); return; }
          spawnWord();
          return;
        }
        setCurrent({...c});
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [running, endGame, spawnWord]);

  const nextEntry = current ? current.decomposed[current.typedCount] : null;
  const nextFinger = nextEntry ? (KEY_INFO[(nextEntry.key||'').toUpperCase()] ? KEY_INFO[(nextEntry.key||'').toUpperCase()].finger : 'thumb') : null;

  return (
    <div className="screen">
      <div className="screen-header">
        <h2>🚀 வேக பந்தயம் · Rocket Race</h2>
        <button className="home-btn" onClick={onExit}>← Home</button>
      </div>
      <div className="stat-bar">
        <div className="stat time"><div className="num">{remaining}s</div><div className="lbl">TIME LEFT</div></div>
        <div className="stat"><div className="num">{wordsDone}</div><div className="lbl">WORDS</div></div>
      </div>
      <div className="race-track">
        <div className="race-lane">
          <div className="race-label">You</div>
          <div className="race-bar"><div className="race-fill you" style={{width:`${playerPct}%`}}></div><div className="race-rocket" style={{left:`${playerPct}%`}}>🚀</div></div>
        </div>
        <div className="race-lane">
          <div className="race-label">AI</div>
          <div className="race-bar"><div className="race-fill ai" style={{width:`${aiPct}%`}}></div><div className="race-rocket" style={{left:`${aiPct}%`}}>🛸</div></div>
        </div>
        {current && running && (
          <div className="race-word">
            {current.decomposed.map((d,i) => (
              <span key={i} className={`wch ${i<current.typedCount?'done':i===current.typedCount?'cur':''}`}>{d.char}</span>
            ))}
          </div>
        )}
        {!running && (
          <div className="game-overlay-msg">
            {over ? <div>{won ? '🏆 You won the race!' : 'Race over — try again!'} ({wordsDone} words typed)</div> : <div>Type each word correctly to launch your rocket forward — reach the finish line before the AI does!</div>}
            <button className="big-play-btn" onClick={start}>{over ? 'Race Again' : 'Start Race'}</button>
          </div>
        )}
      </div>
      {nextEntry && running && (
        <div className="finger-hint">
          Next key: <b>{nextEntry.key===' '?'SPACE':nextEntry.key}</b>
          {nextEntry.shift ? <b> + SHIFT</b> : null} → use
          <span className="finger-dot" style={{color:HAND_COLOR[nextFinger]||'#8a8a8a', background:HAND_COLOR[nextFinger]||'#8a8a8a'}}></span>
          <b>{FINGER_LABEL[nextFinger] || 'Thumb'}</b>
        </div>
      )}
      <Keyboard activeKey={nextEntry?nextEntry.key:null} activeShift={nextEntry?nextEntry.shift:false} flash={flash} />
    </div>
  );
}

/* =========================================================================
   REPORTS — graphical + written
   ========================================================================= */
function LineChart({ data, color, unit, max }){
  if (!data.length) return null;
  const w = 640, h = 160, pad = 24;
  const maxVal = (max || Math.max(...data, 10)) * 1.15;
  const stepX = data.length > 1 ? (w - pad*2) / (data.length - 1) : 0;
  const pts = data.map((v,i) => {
    const x = pad + i*stepX;
    const y = h - pad - (v / (maxVal || 1)) * (h - pad*2);
    return [x,y];
  });
  const polyline = pts.map(p=>p.join(',')).join(' ');
  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${w} ${h}`} className="line-chart" preserveAspectRatio="none">
        <line x1={pad} y1={h-pad} x2={w-pad} y2={h-pad} stroke="var(--gold-line)" strokeWidth="1" />
        <polyline points={polyline} fill="none" stroke={color} strokeWidth="2.5" />
        {pts.map(([x,y],i) => <circle key={i} cx={x} cy={y} r="3.2" fill={color} />)}
      </svg>
      <div className="chart-caption">Last {data.length} session{data.length===1?'':'s'}{unit ? ` · ${unit}` : ''}</div>
    </div>
  );
}

function Reports({ user, onExit }){
  const profile = loadProfile(user);
  const sessions = profile.sessions;
  const recent = sessions.slice(0, 20).slice().reverse(); // oldest -> newest for the chart
  const wpmSeries = recent.map(s => s.wpm || 0);
  const accSeries = recent.map(s => s.accuracy != null ? s.accuracy : 100);

  const typeLabel = (t) => ({
    'speed':'Free Speed Test','level-letter':'Letter Level','level-paragraph':'Paragraph Level',
    'game-falling':'Falling Letters','game-wordpop':'Word Bubble Pop','game-race':'Rocket Race'
  }[t] || t);

  const totalSessions = sessions.length;
  const bestWpm = sessions.reduce((m,s)=>Math.max(m,s.wpm||0),0);
  const avgAcc = sessions.length ? Math.round(sessions.reduce((a,s)=>a+(s.accuracy||0),0)/sessions.length) : 0;
  const totalTime = sessions.reduce((a,s)=>a+(s.durationSec||0),0);

  function resultLabel(s){
    if (s.passed != null) return s.passed ? '✅ Passed' : '❌ Failed';
    if (s.won != null) return s.won ? '🏆 Won' : '— Lost';
    if (s.score != null) return 'Score ' + s.score;
    return '—';
  }

  return (
    <div className="screen">
      <div className="screen-header">
        <h2>📈 அறிக்கை · Reports</h2>
        <button className="home-btn" onClick={onExit}>← Dashboard</button>
      </div>

      <div className="stat-bar">
        <div className="stat"><div className="num">{totalSessions}</div><div className="lbl">SESSIONS</div></div>
        <div className="stat"><div className="num">{bestWpm}</div><div className="lbl">BEST WPM</div></div>
        <div className="stat"><div className="num">{avgAcc}%</div><div className="lbl">AVG ACCURACY</div></div>
        <div className="stat"><div className="num">{Math.round(totalTime/60)}m</div><div className="lbl">TOTAL PRACTICE</div></div>
      </div>

      {sessions.length === 0 ? (
        <div className="report-empty">No sessions yet — complete a level, speed test or game to see your report here.</div>
      ) : (
        <React.Fragment>
          <h3 className="section-title">WPM over recent sessions</h3>
          <LineChart data={wpmSeries} color="var(--gold-bright)" unit="wpm" />
          <h3 className="section-title">Accuracy over recent sessions</h3>
          <LineChart data={accSeries} color="var(--success)" unit="%" max={100} />

          <h3 className="section-title">Session log</h3>
          <div className="report-table-wrap">
            <table className="report-table">
              <thead>
                <tr><th>Date</th><th>Mode</th><th>Level</th><th>WPM</th><th>Accuracy</th><th>Result</th></tr>
              </thead>
              <tbody>
                {sessions.slice(0,50).map(s => (
                  <tr key={s.id}>
                    <td>{new Date(s.date).toLocaleString()}</td>
                    <td>{typeLabel(s.type)}</td>
                    <td>{s.level || '—'}</td>
                    <td>{s.wpm != null ? s.wpm : '—'}</td>
                    <td>{s.accuracy != null ? s.accuracy+'%' : '—'}</td>
                    <td>{resultLabel(s)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </React.Fragment>
      )}
    </div>
  );
}

/* =========================================================================
   HELP — instructions + letter identification guide
   ========================================================================= */
function Help({ onExit }){
  const [tab, setTab] = useState('guide'); // guide | letters

  return (
    <div className="screen">
      <div className="screen-header">
        <h2>❓ உதவி · Help</h2>
        <button className="home-btn" onClick={onExit}>← Dashboard</button>
      </div>
      <div className="login-tabs help-tabs">
        <button className={tab==='guide'?'active':''} onClick={()=>setTab('guide')}>Instructions</button>
        <button className={tab==='letters'?'active':''} onClick={()=>setTab('letters')}>Letter Guide</button>
      </div>

      {tab === 'guide' && (
        <div className="help-content">
          <h3>Getting started</h3>
          <ul>
            <li>Create an account or log in — your level progress and reports are saved to this browser.</li>
            <li>Typing is layout-independent: it reads the physical key you press, so it behaves the same whether your keyboard is labelled in English or Tamil99.</li>
            <li>The finger-guide keyboard at the bottom always lights up the next key, color-coded by which finger should press it.</li>
          </ul>
          <h3>Letter Levels (20 levels)</h3>
          <ul>
            <li>Each level drills a growing set of Tamil letters, starting with a few vowels and adding more letters as you go up.</li>
            <li>Finish a level with at least {PASS_ACCURACY}% accuracy to unlock the next one. Unlocked levels can be replayed any time.</li>
          </ul>
          <h3>Paragraph Levels (20 levels)</h3>
          <ul>
            <li>Each level gives you a longer real Tamil paragraph to type from start to finish.</li>
            <li>Same {PASS_ACCURACY}% accuracy rule unlocks the next level.</li>
          </ul>
          <h3>Free Speed Test</h3>
          <ul>
            <li>Pick 1, 3 or 5 minutes. The timer starts the instant you press the first key and runs non-stop until time is up.</li>
            <li>Backspace lets you correct mistakes during the test and during level drills.</li>
          </ul>
          <h3>Games</h3>
          <ul>
            <li><b>Falling Letters</b> — press the matching physical key before each letter reaches the floor.</li>
            <li><b>Word Bubble Pop</b> — type the whole floating word, key by key, before it lands.</li>
            <li><b>Rocket Race</b> — type words correctly to launch your rocket ahead of the AI before the {45}-second clock runs out.</li>
          </ul>
          <h3>Reports</h3>
          <ul>
            <li>Every completed session — level, speed test or game — is logged automatically.</li>
            <li>The Reports page shows WPM and accuracy trend charts plus a full written session log.</li>
          </ul>
          <h3>How WPM &amp; accuracy are calculated</h3>
          <ul>
            <li>WPM = (correct characters ÷ 5) ÷ minutes elapsed — the standard "5 characters = 1 word" convention.</li>
            <li>Accuracy = (correct keystrokes ÷ total keystrokes) × 100.</li>
          </ul>
        </div>
      )}

      {tab === 'letters' && (
        <div className="help-content">
          <p>Every Tamil letter below shows the physical key you press and which finger to use. Colors match the keyboard.</p>
          <div className="letter-guide-grid">
            {ROWS.flat().filter(e => e.key !== ' ').map(e => {
              const finger = KEY_INFO[e.key] ? KEY_INFO[e.key].finger : 'thumb';
              const color = HAND_COLOR[finger] || '#8a8a8a';
              return (
                <div key={e.key} className="letter-guide-tile" style={{'--fc': color}}>
                  <div className="lg-base">{e.base}</div>
                  {e.shift && <div className="lg-shift">⇧ {e.shift}</div>}
                  <div className="lg-key">{e.key === ' ' ? 'SPACE' : e.key}</div>
                  <div className="lg-finger">{FINGER_LABEL[finger]}</div>
                </div>
              );
            })}
          </div>
          <h3 style={{marginTop:'22px'}}>Full finger-guide keyboard</h3>
          <Keyboard activeKey={null} />
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   APP ROOT
   ========================================================================= */
function App(){
  const [user, setUser] = useState(() => getStoredUser());
  const [screen, setScreen] = useState(() => getStoredUser() ? 'dashboard' : 'login');
  const [levelCtx, setLevelCtx] = useState(null);

  function handleLogin(username){
    setUser(username);
    setScreen('dashboard');
  }
  function handleLogout(){
    clearStoredUser();
    setUser(null);
    setScreen('login');
  }
  function goTo(nextScreen, ctx){
    if (ctx) setLevelCtx(ctx);
    setScreen(nextScreen);
  }

  return (
    <div className="app-shell">
      <div className="topbar">
        <div className="brand">
          <div className="brand-mark">த</div>
          <div>
            <div className="brand-title">Tamil Master Typing</div>
            <div className="brand-sub">TAMIL99 TYPING TUTOR</div>
          </div>
        </div>
        {user && (
          <div className="topbar-right">
            <span className="user-pill">👤 {user}</span>
            {screen !== 'dashboard' && <button className="home-btn" onClick={()=>setScreen('dashboard')}>← Dashboard</button>}
            <button className="home-btn" onClick={handleLogout}>Logout</button>
          </div>
        )}
      </div>

      {screen === 'login' && <Login onLogin={handleLogin} />}
      {screen === 'dashboard' && user && <Dashboard user={user} onNav={goTo} />}
      {screen === 'letterLevels' && user && <LevelSelect user={user} type="letter" onNav={goTo} />}
      {screen === 'paragraphLevels' && user && <LevelSelect user={user} type="paragraph" onNav={goTo} />}
      {screen === 'levelPlay' && user && levelCtx && (
        <LevelPlay key={`${levelCtx.type}-${levelCtx.level}`}
          user={user} type={levelCtx.type} level={levelCtx.level}
          onExit={()=>setScreen(levelCtx.type==='letter' ? 'letterLevels' : 'paragraphLevels')}
          onNav={goTo} />
      )}
      {screen === 'speed' && user && <SpeedTest onExit={()=>setScreen('dashboard')} user={user} />}
      {screen === 'gameFalling' && user && <FallingLettersGame onExit={()=>setScreen('dashboard')} user={user} />}
      {screen === 'gameWordPop' && user && <WordPopGame onExit={()=>setScreen('dashboard')} user={user} />}
      {screen === 'gameRace' && user && <RaceGame onExit={()=>setScreen('dashboard')} user={user} />}
      {screen === 'reports' && user && <Reports user={user} onExit={()=>setScreen('dashboard')} />}
      {screen === 'help' && <Help onExit={()=>setScreen(user ? 'dashboard' : 'login')} />}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
