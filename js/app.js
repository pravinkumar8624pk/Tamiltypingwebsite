const {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo
} = React;

/* =========================================================================
   TAMIL99 LAYOUT DATA  (physical QWERTY key -> Tamil99 character mapping)
   ========================================================================= */
const FINGERS = {
  Q: 'L-pinky',
  A: 'L-pinky',
  Z: 'L-pinky',
  '1': 'L-pinky',
  W: 'L-ring',
  S: 'L-ring',
  X: 'L-ring',
  '2': 'L-ring',
  E: 'L-middle',
  D: 'L-middle',
  C: 'L-middle',
  '3': 'L-middle',
  R: 'L-index',
  F: 'L-index',
  V: 'L-index',
  '4': 'L-index',
  T: 'L-index',
  G: 'L-index',
  B: 'L-index',
  '5': 'L-index',
  Y: 'R-index',
  H: 'R-index',
  N: 'R-index',
  '6': 'R-index',
  U: 'R-index',
  J: 'R-index',
  M: 'R-index',
  '7': 'R-index',
  I: 'R-middle',
  K: 'R-middle',
  ',': 'R-middle',
  '8': 'R-middle',
  O: 'R-ring',
  L: 'R-ring',
  '.': 'R-ring',
  '9': 'R-ring',
  P: 'R-pinky',
  ';': 'R-pinky',
  '/': 'R-pinky',
  '0': 'R-pinky',
  '[': 'R-pinky',
  ']': 'R-pinky',
  "'": 'R-pinky',
  '-': 'R-pinky',
  '=': 'R-pinky'
};
const HAND_COLOR = {
  'L-pinky': '#d9576f',
  'L-ring': '#e08a3c',
  'L-middle': '#e0c23c',
  'L-index': '#63c17a',
  'R-index': '#63c17a',
  'R-middle': '#3fb6c9',
  'R-ring': '#5b8fe0',
  'R-pinky': '#a778e0'
};
const FINGER_LABEL = {
  'L-pinky': 'Left Pinky',
  'L-ring': 'Left Ring',
  'L-middle': 'Left Middle',
  'L-index': 'Left Index',
  'R-index': 'Right Index',
  'R-middle': 'Right Middle',
  'R-ring': 'Right Ring',
  'R-pinky': 'Right Pinky',
  'thumb': 'Thumb'
};
const ROWS = [[{
  key: '1',
  base: '1',
  shift: '!'
}, {
  key: '2',
  base: '2',
  shift: '@'
}, {
  key: '3',
  base: '3',
  shift: '#'
}, {
  key: '4',
  base: '4',
  shift: '$'
}, {
  key: '5',
  base: '5',
  shift: '%'
}, {
  key: '6',
  base: '6',
  shift: '^'
}, {
  key: '7',
  base: '7',
  shift: '&'
}, {
  key: '8',
  base: '8',
  shift: '*'
}, {
  key: '9',
  base: '9',
  shift: '('
}, {
  key: '0',
  base: '0',
  shift: ')'
}, {
  key: '-',
  base: '-',
  shift: '_'
}, {
  key: '=',
  base: '=',
  shift: '+'
}], [{
  key: 'Q',
  base: 'ஆ',
  shift: 'ஸ'
}, {
  key: 'W',
  base: 'ஈ',
  shift: 'ஷ'
}, {
  key: 'E',
  base: 'ஊ',
  shift: 'ஜ'
}, {
  key: 'R',
  base: 'ஐ',
  shift: 'ஹ'
}, {
  key: 'T',
  base: 'ஏ',
  shift: 'க்ஷ'
}, {
  key: 'Y',
  base: 'ள',
  shift: 'ஶ்ரீ'
}, {
  key: 'U',
  base: 'ற',
  shift: 'ஶ'
}, {
  key: 'I',
  base: 'ன',
  shift: null
}, {
  key: 'O',
  base: 'ட',
  shift: '['
}, {
  key: 'P',
  base: 'ண',
  shift: ']'
}, {
  key: '[',
  base: 'ச',
  shift: '{'
}, {
  key: ']',
  base: 'ஞ',
  shift: '}'
}], [{
  key: 'A',
  base: 'அ',
  shift: '₹'
}, {
  key: 'S',
  base: 'இ',
  shift: '#'
}, {
  key: 'D',
  base: 'உ',
  shift: '№'
}, {
  key: 'F',
  base: '்',
  shift: 'ஃ'
}, {
  key: 'G',
  base: 'எ',
  shift: 'எ'
}, {
  key: 'H',
  base: 'க',
  shift: 'க'
}, {
  key: 'J',
  base: 'ப',
  shift: 'ப'
}, {
  key: 'K',
  base: 'ம',
  shift: '"'
}, {
  key: 'L',
  base: 'த',
  shift: ':'
}, {
  key: ';',
  base: 'ந',
  shift: ';'
}, {
  key: "'",
  base: 'ய',
  shift: "'"
}], [{
  key: 'Z',
  base: 'ஔ',
  shift: null
}, {
  key: 'X',
  base: 'ஓ',
  shift: null
}, {
  key: 'C',
  base: 'ஒ',
  shift: null
}, {
  key: 'V',
  base: 'வ',
  shift: null
}, {
  key: 'B',
  base: 'ங',
  shift: null
}, {
  key: 'N',
  base: 'ல',
  shift: null
}, {
  key: 'M',
  base: 'ர',
  shift: '/'
}, {
  key: ',',
  base: ',',
  shift: '<'
}, {
  key: '.',
  base: '.',
  shift: '>'
}, {
  key: '/',
  base: 'ழ',
  shift: '?'
}], [{
  key: ' ',
  base: ' ',
  shift: ' '
}]];

/* -------------------------------------------------------------------------
   BAMINI DISPLAY MAP — for the keyboard's "layout" selector.
   Bamini is a fixed ASCII-style Tamil typing scheme. Selecting it only
   RELABELS the keys shown on the virtual keyboard for reference; actual
   typing / checking always uses the Tamil99 mapping above (ROWS).
   ------------------------------------------------------------------------- */
const BAMINI_LABELS = {
  Q: {
    base: 'ங',
    shift: 'ஞ'
  },
  W: {
    base: 'ற',
    shift: 'று'
  },
  E: {
    base: 'ந',
    shift: 'நு'
  },
  R: {
    base: 'ச',
    shift: 'சு'
  },
  T: {
    base: 'வ',
    shift: 'வு'
  },
  Y: {
    base: 'ல',
    shift: 'லு'
  },
  U: {
    base: 'ர',
    shift: 'ரு'
  },
  I: {
    base: 'ை',
    shift: 'ஐ'
  },
  O: {
    base: 'ழ',
    shift: 'ழு'
  },
  P: {
    base: 'ி',
    shift: 'ீ'
  },
  '[': {
    base: 'ஜ',
    shift: 'ஜு'
  },
  ']': {
    base: 'ஸ',
    shift: 'ஸு'
  },
  A: {
    base: 'ய',
    shift: 'யு'
  },
  S: {
    base: 'ள',
    shift: 'ளு'
  },
  D: {
    base: 'ன',
    shift: 'னு'
  },
  F: {
    base: 'க',
    shift: 'கு'
  },
  G: {
    base: 'ப',
    shift: 'பு'
  },
  H: {
    base: 'ா',
    shift: null
  },
  J: {
    base: 'த',
    shift: 'து'
  },
  K: {
    base: 'ம',
    shift: 'மு'
  },
  L: {
    base: 'ட',
    shift: 'டு'
  },
  ';': {
    base: '்',
    shift: null
  },
  "'": {
    base: null,
    shift: null
  },
  Z: {
    base: 'ண',
    shift: 'ணு'
  },
  X: {
    base: 'ஒ',
    shift: 'ஓ'
  },
  C: {
    base: 'உ',
    shift: 'ஊ'
  },
  V: {
    base: 'எ',
    shift: 'ஏ'
  },
  B: {
    base: 'ப',
    shift: null
  },
  N: {
    base: 'ெ',
    shift: 'ே'
  },
  M: {
    base: 'அ',
    shift: 'ஆ'
  },
  ',': {
    base: 'இ',
    shift: 'ஈ'
  },
  '.': {
    base: '.',
    shift: ','
  },
  '/': {
    base: 'ஃ',
    shift: '?'
  },
  ' ': {
    base: ' ',
    shift: ' '
  }
};
const KBD_LAYOUTS = {
  tamil99: {
    label: 'Tamil99',
    labels: null
  },
  bamini: {
    label: 'Bamini',
    labels: BAMINI_LABELS
  }
};

/* -------------------------------------------------------------------------
   Keyboard layout preference — persisted, shared across every <Keyboard/>
   instance in the app via a tiny pub/sub store (display-only preference).
   ------------------------------------------------------------------------- */
const LS_KBD_LAYOUT = 'ttt_kbd_layout_v1';
let _kbdLayout = typeof localStorage !== 'undefined' && localStorage.getItem(LS_KBD_LAYOUT) || 'tamil99';
const _kbdLayoutListeners = new Set();
function setKbdLayout(v) {
  _kbdLayout = v;
  try {
    localStorage.setItem(LS_KBD_LAYOUT, v);
  } catch (e) {}
  _kbdLayoutListeners.forEach(fn => fn(v));
}
function useKbdLayout() {
  const [layout, setLayout] = useState(_kbdLayout);
  useEffect(() => {
    const fn = v => setLayout(v);
    _kbdLayoutListeners.add(fn);
    return () => _kbdLayoutListeners.delete(fn);
  }, []);
  return [layout, setKbdLayout];
}
const KEY_INFO = {},
  BASE_MAP = {},
  SHIFT_MAP = {};
ROWS.forEach((row, ri) => row.forEach(e => {
  KEY_INFO[e.key] = {
    ...e,
    row: ri,
    finger: FINGERS[e.key] || 'thumb'
  };
  if (e.base && e.base !== ' ') BASE_MAP[e.base] = {
    key: e.key,
    shift: false
  };
  if (e.shift && e.shift.length === 1) SHIFT_MAP[e.shift] = {
    key: e.key,
    shift: true
  };
}));
const LIGATURES = {
  'க்ஷ': {
    key: 'T',
    shift: true
  },
  'ஶ்ரீ': {
    key: 'Y',
    shift: true
  }
};
function findKeyFor(ch) {
  if (LIGATURES[ch]) return LIGATURES[ch];
  if (BASE_MAP[ch]) return BASE_MAP[ch];
  if (SHIFT_MAP[ch]) return SHIFT_MAP[ch];
  return null;
}
const CONSONANTS = new Set(['க', 'ங', 'ச', 'ஞ', 'ட', 'ண', 'த', 'ந', 'ப', 'ம', 'ய', 'ர', 'ல', 'வ', 'ழ', 'ள', 'ற', 'ன', 'ஜ', 'ஶ', 'ஷ', 'ஸ', 'ஹ']);
const VOWEL_SIGN = {
  'அ': '',
  'ஆ': '\u0BBE',
  'இ': '\u0BBF',
  'ஈ': '\u0BC0',
  'உ': '\u0BC1',
  'ஊ': '\u0BC2',
  'எ': '\u0BC6',
  'ஏ': '\u0BC7',
  'ஐ': '\u0BC8',
  'ஒ': '\u0BCA',
  'ஓ': '\u0BCB',
  'ஔ': '\u0BCC'
};
const PULLI = '\u0BCD';

// Break Tamil text into the exact keystroke sequence a student must press.
function decompose(text) {
  const out = [];
  for (const ch of Array.from(text)) {
    if (ch === PULLI) {
      out.push({
        char: ch,
        key: 'F',
        shift: false
      });
      continue;
    }
    if (VOWEL_SIGN[ch] !== undefined) {
      const info = findKeyFor(ch);
      if (info) {
        out.push({
          char: ch,
          key: info.key,
          shift: info.shift
        });
        continue;
      }
    }
    const asIndependent = Object.keys(VOWEL_SIGN).find(v => VOWEL_SIGN[v] === ch);
    if (asIndependent) {
      const info = findKeyFor(asIndependent);
      if (info) {
        out.push({
          char: ch,
          key: info.key,
          shift: info.shift
        });
        continue;
      }
    }
    const info = findKeyFor(ch);
    if (info) {
      out.push({
        char: ch,
        key: info.key,
        shift: info.shift
      });
      continue;
    }
    out.push({
      char: ch,
      key: ch === ' ' ? ' ' : ch.toUpperCase(),
      shift: false,
      passthrough: true
    });
  }
  return out;
}

// Turn a physical keydown event into a layout-independent key code (e.code based).
function physicalKeyFromEvent(e) {
  if (e.code && e.code.startsWith('Key')) return e.code.slice(3);
  if (e.code === 'Space') return ' ';
  if (e.code && e.code.startsWith('Digit')) return e.code.slice(5);
  if (e.key && e.key.length === 1) return e.key.toUpperCase();
  return null;
}

/* =========================================================================
   CONTENT
   ========================================================================= */
const PASSAGES = ["தமிழ் மொழி செம்மொழி அந்தஸ்து பெற்ற தொன்மையான மொழி ஆகும். இதன் இலக்கிய வரலாறு இரண்டாயிரம் ஆண்டுகளுக்கும் மேலானது.", "கணினி அறிவு இன்றைய காலத்தில் அனைவருக்கும் இன்றியமையாதது. தட்டச்சு பயிற்சி இதற்கு முதல் படியாக அமைகிறது.", "நல்ல பழக்கங்களை சிறு வயதிலிருந்தே கடைபிடிக்க வேண்டும். தினமும் படிப்பது, உடற்பயிற்சி செய்வது வெற்றிக்கு வழி வகுக்கும்.", "இந்தியா பல மொழிகள், பண்பாடுகள் கொண்ட ஒரு பெரிய நாடு. ஒற்றுமையே நமது வலிமை. அனைவரும் சேர்ந்து உழைத்தால் எந்த இலக்கையும் அடையலாம்.", "மழைநீர் சேகரிப்பு இன்று மிகவும் அவசியமான ஒரு பழக்கமாகும். ஒவ்வொரு வீட்டிலும் மழைநீரை சேமிக்கும் முறையை கடைபிடிக்க வேண்டும்."];
const GAME_LETTERS = ['அ', 'இ', 'உ', 'ஆ', 'ஈ', 'ஊ', 'எ', 'ஏ', 'ஒ', 'ஓ', 'க', 'ங', 'ச', 'ஞ', 'ட', 'ண', 'த', 'ந', 'ப', 'ம', 'ய', 'ர', 'ல', 'வ', 'ழ', 'ள', 'ற', 'ன'];
const GAME_WORDS = ['மனம்', 'தமிழ்', 'நதி', 'நல்ல', 'கல்வி', 'வேலை', 'வணக்கம்', 'குழந்தை', 'தோழன்', 'நேரம்', 'மாலை', 'தாய்', 'நாடு', 'ஊரகம்', 'தொழில்', 'ஆரோக்கியம்', 'மாணவன்', 'வானம்', 'புத்தகம்', 'பள்ளி'];

/* =========================================================================
   LOCAL STORAGE — accounts, sessions, level progress
   ========================================================================= */
const LS_USERS = 'ttt_users_v1';
const LS_SESSION = 'ttt_session_v1';
const LS_PROFILE_PREFIX = 'ttt_profile_v1_';
const PASS_ACCURACY = 75; // % accuracy needed to unlock the next level

function hashPass(pw) {
  let h = 0;
  for (let i = 0; i < pw.length; i++) h = h * 31 + pw.charCodeAt(i) >>> 0;
  return h.toString(36);
}
function loadUsers() {
  try {
    return JSON.parse(localStorage.getItem(LS_USERS)) || {};
  } catch (e) {
    return {};
  }
}
function saveUsers(users) {
  localStorage.setItem(LS_USERS, JSON.stringify(users));
}
function getStoredUser() {
  return localStorage.getItem(LS_SESSION) || null;
}
function setStoredUser(u) {
  localStorage.setItem(LS_SESSION, u);
}
function clearStoredUser() {
  localStorage.removeItem(LS_SESSION);
}
function defaultProfile() {
  return {
    letterLevel: 1,
    paragraphLevel: 1,
    sessions: []
  };
}
function loadProfile(username) {
  if (!username) return defaultProfile();
  try {
    const raw = localStorage.getItem(LS_PROFILE_PREFIX + username);
    if (!raw) return defaultProfile();
    return {
      ...defaultProfile(),
      ...JSON.parse(raw)
    };
  } catch (e) {
    return defaultProfile();
  }
}
function saveProfile(username, profile) {
  localStorage.setItem(LS_PROFILE_PREFIX + username, JSON.stringify(profile));
}
function addSession(username, session) {
  if (!username) return;
  const profile = loadProfile(username);
  const record = {
    ...session,
    id: Date.now() + '-' + Math.random().toString(36).slice(2),
    date: new Date().toISOString()
  };
  profile.sessions = [record, ...profile.sessions].slice(0, 300);
  saveProfile(username, profile);
}
function unlockNextLevel(username, type, level) {
  if (!username) return;
  const profile = loadProfile(username);
  const k = type === 'letter' ? 'letterLevel' : 'paragraphLevel';
  if (level >= profile[k]) profile[k] = Math.min(20, level + 1);
  saveProfile(username, profile);
}

/* =========================================================================
   20-LEVEL SYSTEMS — letters & paragraphs
   ========================================================================= */
function letterLevelConfig(level) {
  const total = GAME_LETTERS.length; // 28
  const introduced = Math.min(total, 3 + Math.ceil(level * (total - 3) / 20));
  const pool = GAME_LETTERS.slice(0, introduced);
  const length = 20 + level * 4;
  return {
    level,
    pool,
    length
  };
}
function buildLetterDrillText(level) {
  const {
    pool,
    length
  } = letterLevelConfig(level);
  const arr = [];
  for (let i = 0; i < length; i++) arr.push(pool[Math.floor(Math.random() * pool.length)]);
  return arr.join(' ');
}
function paragraphLevelConfig(level) {
  const passageCount = Math.min(4, 1 + Math.floor((level - 1) / 5));
  let text = '';
  for (let i = 0; i < passageCount; i++) {
    const idx = (level - 1 + i) % PASSAGES.length;
    text += (text ? ' ' : '') + PASSAGES[idx];
  }
  return {
    level,
    text,
    passageCount
  };
}

/* =========================================================================
   KEYBOARD COMPONENT
   ========================================================================= */
function Keyboard({
  activeKey,
  activeShift,
  flash
}) {
  const [layout, setLayout] = useKbdLayout();
  const overrideLabels = KBD_LAYOUTS[layout] && KBD_LAYOUTS[layout].labels;
  return /*#__PURE__*/React.createElement("div", {
    className: "vkbd-wrap"
  }, /*#__PURE__*/React.createElement("div", {
    className: "vkbd"
  }, /*#__PURE__*/React.createElement("div", {
    className: "vkbd-toolbar"
  }, /*#__PURE__*/React.createElement("label", {
    className: "vkbd-layout-select"
  }, /*#__PURE__*/React.createElement("span", null, "Layout"), /*#__PURE__*/React.createElement("select", {
    value: layout,
    onChange: e => setLayout(e.target.value)
  }, Object.entries(KBD_LAYOUTS).map(([id, cfg]) => /*#__PURE__*/React.createElement("option", {
    key: id,
    value: id
  }, cfg.label))))), ROWS.map((row, ri) => /*#__PURE__*/React.createElement("div", {
    className: "vkbd-row",
    key: ri
  }, row.map(entry => {
    const isSpace = entry.key === ' ';
    const finger = KEY_INFO[entry.key] ? KEY_INFO[entry.key].finger : 'thumb';
    const color = HAND_COLOR[finger] || '#8a8a8a';
    const isActive = activeKey != null && activeKey.toUpperCase() === entry.key.toUpperCase();
    const flashCls = flash && flash.key === entry.key ? flash.correct ? 'flash-correct' : 'flash-wrong' : '';
    const override = overrideLabels && overrideLabels[entry.key];
    const shownBase = override ? override.base || '' : entry.base;
    const shownShift = override ? override.shift || '' : entry.shift || '';
    return /*#__PURE__*/React.createElement("div", {
      key: entry.key,
      className: `vkbd-key ${isSpace ? 'vkbd-space' : ''} ${isActive ? 'active' : ''} ${flashCls}`,
      style: {
        '--fc': color
      }
    }, isActive && activeShift && /*#__PURE__*/React.createElement("span", {
      className: "shift-badge"
    }, "⇧"), !isSpace && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
      className: "vkbd-shift"
    }, shownShift), /*#__PURE__*/React.createElement("span", {
      className: "vkbd-base"
    }, shownBase), /*#__PURE__*/React.createElement("span", {
      className: "vkbd-latin"
    }, entry.key)));
  })))), /*#__PURE__*/React.createElement("div", {
    className: "vkbd-legend"
  }, Object.entries(FINGER_LABEL).filter(([k]) => k !== 'thumb').map(([k, label]) => /*#__PURE__*/React.createElement("span", {
    key: k
  }, /*#__PURE__*/React.createElement("i", {
    style: {
      background: HAND_COLOR[k]
    }
  }), label))));
}

/* =========================================================================
   LOGIN / ACCOUNT SCREEN — pick your name, no password
   ========================================================================= */
function Login({
  onLogin
}) {
  const [users, setUsers] = useState(() => Object.keys(loadUsers()).sort((a, b) => a.localeCompare(b)));
  const [name, setName] = useState('');
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const query = name.trim().toLowerCase();
  const filtered = query ? users.filter(u => u.toLowerCase().includes(query)) : users;
  function pick(u) {
    setSelected(u);
    setName(u);
    setError('');
  }
  function handleChange(e) {
    setName(e.target.value);
    setSelected(null);
    setError('');
  }
  function handleNewUser() {
    setSelected(null);
    setName('');
    setError('');
    if (inputRef.current) inputRef.current.focus();
  }
  function handleDelete() {
    const target = selected || (users.includes(name.trim()) ? name.trim() : null);
    if (!target) {
      setError('Select an existing user from the list to delete.');
      return;
    }
    if (!window.confirm(`Delete user "${target}"? This removes their saved progress.`)) return;
    const all = loadUsers();
    delete all[target];
    saveUsers(all);
    localStorage.removeItem(LS_PROFILE_PREFIX + target);
    setUsers(Object.keys(all).sort((a, b) => a.localeCompare(b)));
    if (selected === target) setSelected(null);
    if (name.trim() === target) setName('');
  }
  function handleEnter() {
    const uname = name.trim();
    if (!uname) {
      setError('Please enter your name.');
      return;
    }
    const all = loadUsers();
    if (!all[uname]) {
      all[uname] = {
        createdAt: new Date().toISOString()
      };
      saveUsers(all);
      saveProfile(uname, defaultProfile());
    }
    setStoredUser(uname);
    onLogin(uname);
  }
  function onKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleEnter();
    }
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "screen login-screen"
  }, /*#__PURE__*/React.createElement("div", {
    className: "hero name-hero"
  }, /*#__PURE__*/React.createElement("h1", {
    className: "name-brand"
  }, "Tamil Master Typing"), /*#__PURE__*/React.createElement("div", {
    className: "diamond-rule"
  }, /*#__PURE__*/React.createElement("span", null, "❖"))), /*#__PURE__*/React.createElement("div", {
    className: "login-card name-card"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "welcome-title"
  }, "Welcome to Tamil Master Typing"), /*#__PURE__*/React.createElement("label", {
    className: "name-field-label"
  }, "Enter your name", /*#__PURE__*/React.createElement("input", {
    ref: inputRef,
    className: `name-input ${selected ? 'is-selected' : ''}`,
    value: name,
    onChange: handleChange,
    onKeyDown: onKeyDown,
    autoFocus: true,
    placeholder: "Type your name…"
  })), /*#__PURE__*/React.createElement("ul", {
    className: "name-list"
  }, filtered.length === 0 && /*#__PURE__*/React.createElement("li", {
    className: "name-empty"
  }, "No matching users — tap \"I am a new user\" to create one."), filtered.map(u => /*#__PURE__*/React.createElement("li", {
    key: u,
    className: u === selected ? 'active' : '',
    onClick: () => pick(u)
  }, u))), error && /*#__PURE__*/React.createElement("div", {
    className: "login-error"
  }, error), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "new-user-btn",
    onClick: handleNewUser
  }, /*#__PURE__*/React.createElement("span", {
    className: "icon-user",
    "aria-hidden": "true"
  }, "👤"), " I am a new user"), /*#__PURE__*/React.createElement("div", {
    className: "login-actions"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "delete-user-btn",
    onClick: handleDelete
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "🗑"), " Delete User"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "card-btn login-submit enter-btn",
    onClick: handleEnter
  }, "Enter"))));
}

/* =========================================================================
   DASHBOARD
   ========================================================================= */
function Dashboard({
  user,
  onNav
}) {
  const profile = loadProfile(user);
  const totalSessions = profile.sessions.length;
  const bestWpm = profile.sessions.reduce((m, s) => Math.max(m, s.wpm || 0), 0);
  return /*#__PURE__*/React.createElement("div", {
    className: "screen"
  }, /*#__PURE__*/React.createElement("div", {
    className: "hero"
  }, /*#__PURE__*/React.createElement("h1", null, "வணக்கம், ", user, "!"), /*#__PURE__*/React.createElement("p", null, "Your Dashboard · Speed Levels · Games · Reports · Help"), /*#__PURE__*/React.createElement("div", {
    className: "leaf-rule"
  })), /*#__PURE__*/React.createElement("div", {
    className: "stat-bar dash-stats"
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num"
  }, totalSessions), /*#__PURE__*/React.createElement("div", {
    className: "lbl"
  }, "SESSIONS")), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num"
  }, bestWpm), /*#__PURE__*/React.createElement("div", {
    className: "lbl"
  }, "BEST WPM")), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num"
  }, profile.letterLevel, "/20"), /*#__PURE__*/React.createElement("div", {
    className: "lbl"
  }, "LETTER LEVEL")), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num"
  }, profile.paragraphLevel, "/20"), /*#__PURE__*/React.createElement("div", {
    className: "lbl"
  }, "PARAGRAPH LEVEL"))), /*#__PURE__*/React.createElement("h3", {
    className: "section-title"
  }, "⌨️ Speed Typing"), /*#__PURE__*/React.createElement("div", {
    className: "home-grid"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("span", {
    className: "card-tag"
  }, "LETTERS · 20 LEVELS"), /*#__PURE__*/React.createElement("span", {
    className: "icon"
  }, "🔤"), /*#__PURE__*/React.createElement("h3", null, "எழுத்து பயிற்சி"), /*#__PURE__*/React.createElement("p", null, "Structured letter-by-letter drills across 20 levels — from a handful of vowels up to the full Tamil99 keyboard."), /*#__PURE__*/React.createElement("button", {
    className: "card-btn",
    onClick: () => onNav('letterLevels')
  }, "Open Levels")), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("span", {
    className: "card-tag"
  }, "PARAGRAPH · 20 LEVELS"), /*#__PURE__*/React.createElement("span", {
    className: "icon"
  }, "📖"), /*#__PURE__*/React.createElement("h3", null, "பத்தி பயிற்சி"), /*#__PURE__*/React.createElement("p", null, "Progressively longer real Tamil paragraphs across 20 levels, building genuine reading-while-typing speed."), /*#__PURE__*/React.createElement("button", {
    className: "card-btn",
    onClick: () => onNav('paragraphLevels')
  }, "Open Levels")), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("span", {
    className: "card-tag"
  }, "FREE MODE"), /*#__PURE__*/React.createElement("span", {
    className: "icon"
  }, "⏱️"), /*#__PURE__*/React.createElement("h3", null, "வேக சோதனை"), /*#__PURE__*/React.createElement("p", null, "Open speed test: pick 1 / 3 / 5 minutes and go all-out for your top WPM, no level restrictions."), /*#__PURE__*/React.createElement("button", {
    className: "card-btn",
    onClick: () => onNav('speed')
  }, "Start Speed Test"))), /*#__PURE__*/React.createElement("h3", {
    className: "section-title"
  }, "🎮 Typing Games"), /*#__PURE__*/React.createElement("div", {
    className: "home-grid"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("span", {
    className: "card-tag"
  }, "GAME 1"), /*#__PURE__*/React.createElement("span", {
    className: "icon"
  }, "🌧️"), /*#__PURE__*/React.createElement("h3", null, "எழுத்து மழை"), /*#__PURE__*/React.createElement("p", null, "Falling Letters — press the correct physical key before each letter hits the floor."), /*#__PURE__*/React.createElement("button", {
    className: "card-btn",
    onClick: () => onNav('gameFalling')
  }, "Play Game")), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("span", {
    className: "card-tag"
  }, "GAME 2"), /*#__PURE__*/React.createElement("span", {
    className: "icon"
  }, "💬"), /*#__PURE__*/React.createElement("h3", null, "சொல் குமிழி"), /*#__PURE__*/React.createElement("p", null, "Word Bubble Pop — type the whole floating word, key by key, before it reaches the bottom."), /*#__PURE__*/React.createElement("button", {
    className: "card-btn",
    onClick: () => onNav('gameWordPop')
  }, "Play Game")), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("span", {
    className: "card-tag"
  }, "GAME 3"), /*#__PURE__*/React.createElement("span", {
    className: "icon"
  }, "🚀"), /*#__PURE__*/React.createElement("h3", null, "வேக பந்தயம்"), /*#__PURE__*/React.createElement("p", null, "Rocket Race — type words correctly to launch your rocket ahead of the AI before time runs out."), /*#__PURE__*/React.createElement("button", {
    className: "card-btn",
    onClick: () => onNav('gameRace')
  }, "Play Game"))), /*#__PURE__*/React.createElement("h3", {
    className: "section-title"
  }, "📊 Progress & Help"), /*#__PURE__*/React.createElement("div", {
    className: "home-grid"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("span", {
    className: "card-tag"
  }, "REPORTS"), /*#__PURE__*/React.createElement("span", {
    className: "icon"
  }, "📈"), /*#__PURE__*/React.createElement("h3", null, "அறிக்கை"), /*#__PURE__*/React.createElement("p", null, "Graphical charts and a written log of every session — WPM, accuracy and scores over time."), /*#__PURE__*/React.createElement("button", {
    className: "card-btn",
    onClick: () => onNav('reports')
  }, "View Reports")), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("span", {
    className: "card-tag"
  }, "HELP"), /*#__PURE__*/React.createElement("span", {
    className: "icon"
  }, "❓"), /*#__PURE__*/React.createElement("h3", null, "உதவி"), /*#__PURE__*/React.createElement("p", null, "Instructions for every mode, plus a letter-identification guide showing key & finger for each character."), /*#__PURE__*/React.createElement("button", {
    className: "card-btn",
    onClick: () => onNav('help')
  }, "Open Help"))), /*#__PURE__*/React.createElement("div", {
    className: "footer-note"
  }, "Every key on the keyboard below is color-coded by finger — the on-screen guide always shows which finger to use next."));
}

/* =========================================================================
   LEVEL SELECT (shared by letter & paragraph tracks)
   ========================================================================= */
function LevelSelect({
  user,
  type,
  onNav
}) {
  const profile = loadProfile(user);
  const unlocked = type === 'letter' ? profile.letterLevel : profile.paragraphLevel;
  const sessionType = type === 'letter' ? 'level-letter' : 'level-paragraph';
  const levels = Array.from({
    length: 20
  }, (_, i) => i + 1);
  const title = type === 'letter' ? '🔤 எழுத்து பயிற்சி · Letter Levels' : '📖 பத்தி பயிற்சி · Paragraph Levels';
  function bestFor(lvl) {
    const matches = profile.sessions.filter(s => s.type === sessionType && s.level === lvl);
    if (!matches.length) return null;
    return matches.reduce((best, s) => !best || s.wpm > best.wpm ? s : best, null);
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "screen"
  }, /*#__PURE__*/React.createElement("div", {
    className: "screen-header"
  }, /*#__PURE__*/React.createElement("h2", null, title), /*#__PURE__*/React.createElement("button", {
    className: "home-btn",
    onClick: () => onNav('dashboard')
  }, "← Dashboard")), /*#__PURE__*/React.createElement("p", {
    className: "level-intro"
  }, "Finish a level with at least ", PASS_ACCURACY, "% accuracy to unlock the next one. Unlocked levels can be replayed any time."), /*#__PURE__*/React.createElement("div", {
    className: "level-grid"
  }, levels.map(lvl => {
    const locked = lvl > unlocked;
    const best = bestFor(lvl);
    return /*#__PURE__*/React.createElement("button", {
      key: lvl,
      className: `level-tile ${locked ? 'locked' : ''} ${lvl === unlocked ? 'current' : ''}`,
      disabled: locked,
      onClick: () => onNav('levelPlay', {
        type,
        level: lvl
      })
    }, /*#__PURE__*/React.createElement("div", {
      className: "level-num"
    }, locked ? '🔒' : lvl), !locked && /*#__PURE__*/React.createElement("div", {
      className: "level-label"
    }, "Level ", lvl), best && /*#__PURE__*/React.createElement("div", {
      className: "level-best"
    }, best.wpm, " WPM · ", best.accuracy, "%"));
  })));
}

/* =========================================================================
   LEVEL PLAY — runs one letter or paragraph level
   ========================================================================= */
function LevelPlay({
  user,
  type,
  level,
  onExit,
  onNav
}) {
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
    setStates(decomposed.map((_, idx) => idx === 0 ? 'current' : 'pending'));
    setResults(null);
  }, [type, level]);
  const start = () => {
    setupText();
    setPhase('running');
  };
  const finish = useCallback(() => {
    const elapsedSec = startTimeRef.current ? (Date.now() - startTimeRef.current) / 1000 : 0;
    const minutes = Math.max(elapsedSec / 60, 1 / 60);
    const correctChars = Math.max(0, typedCountRef.current - errKeyRef.current);
    const wpm = Math.round(correctChars / 5 / minutes) || 0;
    const acc = totalKeyRef.current ? Math.round((totalKeyRef.current - errKeyRef.current) / totalKeyRef.current * 100) : 100;
    const passed = acc >= PASS_ACCURACY;
    addSession(user, {
      type: type === 'letter' ? 'level-letter' : 'level-paragraph',
      level,
      wpm,
      accuracy: acc,
      passed,
      durationSec: Math.round(elapsedSec),
      charsTyped: typedCountRef.current,
      errors: errKeyRef.current
    });
    if (passed) unlockNextLevel(user, type, level);
    setResults({
      wpm,
      accuracy: acc,
      passed,
      charsTyped: typedCountRef.current,
      errors: errKeyRef.current
    });
    setPhase('done');
  }, [user, type, level]);
  useEffect(() => {
    if (phase !== 'running') return;
    function handleKey(e) {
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
            if (idx + 1 < next.length && next[idx + 1] === 'current') next[idx + 1] = 'pending';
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
      const correct = isSpaceMatch || pressedKey === expectedKey && (expected.passthrough || shiftOk);
      totalKeyRef.current += 1;
      if (!correct) errKeyRef.current += 1;
      setFlash({
        key: expected.key,
        correct
      });
      clearTimeout(flashTimeoutRef.current);
      flashTimeoutRef.current = setTimeout(() => setFlash(null), 150);
      typedCountRef.current += 1;
      setStates(prev => {
        const next = prev.slice();
        next[idx] = correct ? 'correct' : 'incorrect';
        if (idx + 1 < next.length) next[idx + 1] = 'current';
        return next;
      });
      setTypedCount(typedCountRef.current);
      if (typedCountRef.current >= decomposed.length) finish();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [phase, finish]);
  const nextEntry = decomposedRef.current[typedCountRef.current];
  const nextFinger = nextEntry ? KEY_INFO[(nextEntry.key || '').toUpperCase()] ? KEY_INFO[(nextEntry.key || '').toUpperCase()].finger : 'thumb' : null;
  if (phase === 'ready') {
    return /*#__PURE__*/React.createElement("div", {
      className: "screen"
    }, /*#__PURE__*/React.createElement("div", {
      className: "screen-header"
    }, /*#__PURE__*/React.createElement("h2", null, type === 'letter' ? '🔤' : '📖', " Level ", level, " ", /*#__PURE__*/React.createElement("span", {
      className: "pill"
    }, /*#__PURE__*/React.createElement("b", null, type === 'letter' ? 'Letters' : 'Paragraph'))), /*#__PURE__*/React.createElement("button", {
      className: "home-btn",
      onClick: onExit
    }, "← Levels")), /*#__PURE__*/React.createElement("div", {
      className: "level-ready-card"
    }, /*#__PURE__*/React.createElement("p", null, type === 'letter' ? `This level drills ${config.pool.length} letters across roughly ${config.length} keystrokes.` : `This level's passage combines ${config.passageCount} paragraph(s) — read and type it as accurately as you can.`), type === 'letter' && /*#__PURE__*/React.createElement("div", {
      className: "pool-chips"
    }, config.pool.map((l, i) => /*#__PURE__*/React.createElement("span", {
      key: i,
      className: "pool-chip"
    }, l))), /*#__PURE__*/React.createElement("p", {
      className: "level-pass-note"
    }, "Pass mark: ", PASS_ACCURACY, "% accuracy to unlock Level ", Math.min(20, level + 1), "."), /*#__PURE__*/React.createElement("button", {
      className: "big-play-btn",
      onClick: start
    }, "Start Level ", level)), /*#__PURE__*/React.createElement(Keyboard, {
      activeKey: null
    }));
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "screen"
  }, /*#__PURE__*/React.createElement("div", {
    className: "screen-header"
  }, /*#__PURE__*/React.createElement("h2", null, type === 'letter' ? '🔤' : '📖', " Level ", level), /*#__PURE__*/React.createElement("button", {
    className: "home-btn",
    onClick: onExit
  }, "← Levels")), /*#__PURE__*/React.createElement("div", {
    className: "stat-bar"
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num"
  }, typedCount, "/", decomposedRef.current.length), /*#__PURE__*/React.createElement("div", {
    className: "lbl"
  }, "PROGRESS"))), /*#__PURE__*/React.createElement("div", {
    className: "passage-box"
  }, decomposedRef.current.map((d, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    className: `char-${states[i] || 'pending'}`
  }, d.char === ' ' ? '\u00A0' : d.char))), nextEntry && /*#__PURE__*/React.createElement("div", {
    className: "finger-hint"
  }, "Next: ", /*#__PURE__*/React.createElement("span", {
    className: "fh-char"
  }, nextEntry.char), "→ key ", /*#__PURE__*/React.createElement("b", null, nextEntry.key === ' ' ? 'SPACE' : nextEntry.key), nextEntry.shift ? /*#__PURE__*/React.createElement("b", null, " + SHIFT") : null, " → use", /*#__PURE__*/React.createElement("span", {
    className: "finger-dot",
    style: {
      color: HAND_COLOR[nextFinger] || '#8a8a8a',
      background: HAND_COLOR[nextFinger] || '#8a8a8a'
    }
  }), /*#__PURE__*/React.createElement("b", null, FINGER_LABEL[nextFinger] || 'Thumb')), /*#__PURE__*/React.createElement(Keyboard, {
    activeKey: nextEntry ? nextEntry.key : null,
    activeShift: nextEntry ? nextEntry.shift : false,
    flash: flash
  }), phase === 'done' && results && /*#__PURE__*/React.createElement("div", {
    className: "overlay"
  }, /*#__PURE__*/React.createElement("div", {
    className: "result-card"
  }, /*#__PURE__*/React.createElement("h2", null, results.passed ? '🎉 Level Passed!' : '😕 Not quite there'), /*#__PURE__*/React.createElement("div", {
    className: "sub"
  }, results.passed ? 'Great job — the next level is unlocked.' : `You need ${PASS_ACCURACY}% accuracy to pass. Try again!`), /*#__PURE__*/React.createElement("div", {
    className: "result-grid"
  }, /*#__PURE__*/React.createElement("div", {
    className: "rbox"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, results.wpm), /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "WPM")), /*#__PURE__*/React.createElement("div", {
    className: "rbox"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, results.accuracy, "%"), /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "ACCURACY")), /*#__PURE__*/React.createElement("div", {
    className: "rbox"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, results.charsTyped), /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "CHARACTERS")), /*#__PURE__*/React.createElement("div", {
    className: "rbox"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, results.errors), /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "ERRORS"))), /*#__PURE__*/React.createElement("div", {
    className: "result-actions"
  }, /*#__PURE__*/React.createElement("button", {
    className: "card-btn",
    onClick: () => setPhase('ready')
  }, "Retry"), results.passed && level < 20 && /*#__PURE__*/React.createElement("button", {
    className: "card-btn",
    onClick: () => onNav('levelPlay', {
      type,
      level: level + 1
    })
  }, "Next Level →"), /*#__PURE__*/React.createElement("button", {
    className: "btn-ghost",
    onClick: onExit
  }, "Back to Levels")))));
}

/* =========================================================================
   SPEED TEST (free mode, 1/3/5 minutes)
   ========================================================================= */
function buildTargetText(durationSec) {
  const approxCharsNeeded = durationSec * 14; // generous buffer at fast typing speeds
  let text = '';
  let i = 0;
  while (text.length < approxCharsNeeded) {
    text += (text ? ' ' : '') + PASSAGES[i % PASSAGES.length];
    i++;
  }
  return text;
}
function SpeedTest({
  onExit,
  user
}) {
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
  const startTest = mins => {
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
    setLiveWpm(0);
    setLiveAcc(100);
    setResults(null);
    setPhase('running');
  };
  const finishTest = useCallback(() => {
    clearInterval(tickRef.current);
    const elapsedSec = startTimeRef.current ? (Date.now() - startTimeRef.current) / 1000 : 0;
    const minutes = Math.max(elapsedSec / 60, 1 / 60);
    const correctChars = Math.max(0, typedCountRef.current - errKeyRef.current);
    const wpm = Math.round(correctChars / 5 / minutes) || 0;
    const acc = totalKeyRef.current ? Math.round((totalKeyRef.current - errKeyRef.current) / totalKeyRef.current * 100) : 100;
    const res = {
      wpm,
      accuracy: acc,
      durationSec: Math.round(elapsedSec),
      totalKeystrokes: totalKeyRef.current,
      errors: errKeyRef.current,
      charsTyped: typedCountRef.current
    };
    addSession(user, {
      type: 'speed',
      wpm,
      accuracy: acc,
      durationSec: res.durationSec,
      errors: res.errors,
      charsTyped: res.charsTyped
    });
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
    function handleKey(e) {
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
            if (idx + 1 < next.length && next[idx + 1] === 'current') next[idx + 1] = 'pending';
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
      const correct = isSpaceMatch || pressedKey === expectedKey && (expected.passthrough || shiftOk);
      totalKeyRef.current += 1;
      if (!correct) errKeyRef.current += 1;
      setFlash({
        key: expected.key,
        correct
      });
      clearTimeout(flashTimeoutRef.current);
      flashTimeoutRef.current = setTimeout(() => setFlash(null), 150);
      typedCountRef.current += 1;
      setStates(prev => {
        const next = prev.slice();
        next[idx] = correct ? 'correct' : 'incorrect';
        if (idx + 1 < next.length) next[idx + 1] = 'current';
        return next;
      });
      setTypedCount(typedCountRef.current);
      const elapsed = startTimeRef.current ? (Date.now() - startTimeRef.current) / 1000 : 0;
      const minutes = Math.max(elapsed / 60, 1 / 60);
      const correctSoFar = Math.max(0, typedCountRef.current - errKeyRef.current);
      setLiveWpm(Math.round(correctSoFar / 5 / minutes) || 0);
      setLiveAcc(totalKeyRef.current ? Math.round((totalKeyRef.current - errKeyRef.current) / totalKeyRef.current * 100) : 100);
      if (typedCountRef.current >= decomposed.length) finishTest();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [phase, finishTest]);
  const nextEntry = decomposedRef.current[typedCountRef.current];
  const nextFinger = nextEntry ? KEY_INFO[(nextEntry.key || '').toUpperCase()] ? KEY_INFO[(nextEntry.key || '').toUpperCase()].finger : 'thumb' : null;
  if (phase === 'setup') {
    return /*#__PURE__*/React.createElement("div", {
      className: "screen"
    }, /*#__PURE__*/React.createElement("div", {
      className: "screen-header"
    }, /*#__PURE__*/React.createElement("h2", null, "⏱️ வேக சோதனை · Speed Test"), /*#__PURE__*/React.createElement("button", {
      className: "home-btn",
      onClick: onExit
    }, "← Dashboard")), /*#__PURE__*/React.createElement("p", {
      style: {
        color: 'var(--text-dim)',
        textAlign: 'center'
      }
    }, "Choose a duration. The timer begins the instant you type the first character and won't stop until time is up."), /*#__PURE__*/React.createElement("div", {
      className: "duration-pick"
    }, /*#__PURE__*/React.createElement("button", {
      className: "dur-btn",
      onClick: () => startTest(1)
    }, "1 ", /*#__PURE__*/React.createElement("span", null, "minute")), /*#__PURE__*/React.createElement("button", {
      className: "dur-btn",
      onClick: () => startTest(3)
    }, "3 ", /*#__PURE__*/React.createElement("span", null, "minutes")), /*#__PURE__*/React.createElement("button", {
      className: "dur-btn",
      onClick: () => startTest(5)
    }, "5 ", /*#__PURE__*/React.createElement("span", null, "minutes"))), /*#__PURE__*/React.createElement(Keyboard, {
      activeKey: null
    }));
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "screen"
  }, /*#__PURE__*/React.createElement("div", {
    className: "screen-header"
  }, /*#__PURE__*/React.createElement("h2", null, "⏱️ வேக சோதனை · Speed Test"), /*#__PURE__*/React.createElement("button", {
    className: "home-btn",
    onClick: onExit
  }, "← Dashboard")), /*#__PURE__*/React.createElement("div", {
    className: "stat-bar"
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat time"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num"
  }, remaining, "s"), /*#__PURE__*/React.createElement("div", {
    className: "lbl"
  }, "TIME LEFT")), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num"
  }, liveWpm), /*#__PURE__*/React.createElement("div", {
    className: "lbl"
  }, "WPM")), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num"
  }, liveAcc, "%"), /*#__PURE__*/React.createElement("div", {
    className: "lbl"
  }, "ACCURACY")), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num"
  }, typedCount), /*#__PURE__*/React.createElement("div", {
    className: "lbl"
  }, "CHARACTERS"))), /*#__PURE__*/React.createElement("div", {
    className: "passage-box"
  }, decomposedRef.current.slice(0, Math.max(typedCount + 60, 60)).map((d, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    className: `char-${states[i] || 'pending'}`
  }, d.char === ' ' ? '\u00A0' : d.char))), nextEntry && /*#__PURE__*/React.createElement("div", {
    className: "finger-hint"
  }, "Next: ", /*#__PURE__*/React.createElement("span", {
    className: "fh-char"
  }, nextEntry.char), "→ key ", /*#__PURE__*/React.createElement("b", null, nextEntry.key === ' ' ? 'SPACE' : nextEntry.key), nextEntry.shift ? /*#__PURE__*/React.createElement("b", null, " + SHIFT") : null, " → use", /*#__PURE__*/React.createElement("span", {
    className: "finger-dot",
    style: {
      color: HAND_COLOR[nextFinger] || '#8a8a8a',
      background: HAND_COLOR[nextFinger] || '#8a8a8a'
    }
  }), /*#__PURE__*/React.createElement("b", null, FINGER_LABEL[nextFinger] || 'Thumb')), /*#__PURE__*/React.createElement(Keyboard, {
    activeKey: nextEntry ? nextEntry.key : null,
    activeShift: nextEntry ? nextEntry.shift : false,
    flash: flash
  }), phase === 'done' && results && /*#__PURE__*/React.createElement("div", {
    className: "overlay"
  }, /*#__PURE__*/React.createElement("div", {
    className: "result-card"
  }, /*#__PURE__*/React.createElement("h2", null, "⏹️ Time's up!"), /*#__PURE__*/React.createElement("div", {
    className: "sub"
  }, "Here's how you did"), /*#__PURE__*/React.createElement("div", {
    className: "result-grid"
  }, /*#__PURE__*/React.createElement("div", {
    className: "rbox"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, results.wpm), /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "WORDS / MIN")), /*#__PURE__*/React.createElement("div", {
    className: "rbox"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, results.accuracy, "%"), /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "ACCURACY")), /*#__PURE__*/React.createElement("div", {
    className: "rbox"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, results.charsTyped), /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "CHARACTERS TYPED")), /*#__PURE__*/React.createElement("div", {
    className: "rbox"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, results.errors), /*#__PURE__*/React.createElement("div", {
    className: "k"
  }, "ERRORS"))), /*#__PURE__*/React.createElement("div", {
    className: "result-actions"
  }, /*#__PURE__*/React.createElement("button", {
    className: "card-btn",
    onClick: () => setPhase('setup')
  }, "Try Again"), /*#__PURE__*/React.createElement("button", {
    className: "btn-ghost",
    onClick: onExit
  }, "Back to Dashboard")))));
}

/* =========================================================================
   GAME 1 — FALLING LETTERS
   ========================================================================= */
function FallingLettersGame({
  onExit,
  user
}) {
  const [running, setRunning] = useState(false);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [letters, setLetters] = useState([]);
  const [flash, setFlash] = useState(null);
  const areaRef = useRef(null);
  const stateRef = useRef({
    letters: [],
    score: 0,
    lives: 3,
    spawnTimer: 0,
    spawnInterval: 55,
    frame: 0
  });
  const loopRef = useRef(null);
  const startTimeRef = useRef(null);
  const start = () => {
    stateRef.current = {
      letters: [],
      score: 0,
      lives: 3,
      spawnTimer: 0,
      spawnInterval: 55,
      frame: 0
    };
    startTimeRef.current = Date.now();
    setScore(0);
    setLives(3);
    setOver(false);
    setLetters([]);
    setRunning(true);
  };
  useEffect(() => {
    if (!running) return;
    loopRef.current = setInterval(() => {
      const s = stateRef.current;
      s.frame++;
      s.spawnTimer++;
      const interval = Math.max(22, s.spawnInterval - Math.floor(s.score / 25));
      if (s.spawnTimer >= interval) {
        s.spawnTimer = 0;
        const ch = GAME_LETTERS[Math.floor(Math.random() * GAME_LETTERS.length)];
        const info = findKeyFor(ch);
        if (info) {
          s.letters.push({
            id: Math.random().toString(36).slice(2),
            char: ch,
            key: info.key,
            shift: info.shift,
            x: 8 + Math.random() * 84,
            y: -8,
            speed: 0.55 + Math.min(s.score / 600, 1.6)
          });
        }
      }
      const survivors = [];
      let lostLife = false;
      s.letters.forEach(l => {
        l.y += l.speed;
        if (l.y >= 92) {
          s.lives -= 1;
          lostLife = true;
        } else survivors.push(l);
      });
      s.letters = survivors;
      setLetters(survivors.map(l => ({
        ...l
      })));
      if (lostLife) {
        setLives(s.lives);
        if (s.lives <= 0) {
          clearInterval(loopRef.current);
          setRunning(false);
          setOver(true);
          const durationSec = startTimeRef.current ? Math.round((Date.now() - startTimeRef.current) / 1000) : 0;
          addSession(user, {
            type: 'game-falling',
            score: s.score,
            durationSec
          });
        }
      }
    }, 45);
    return () => clearInterval(loopRef.current);
  }, [running, user]);
  useEffect(() => {
    if (!running) return;
    function handleKey(e) {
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
      setFlash({
        key: upper,
        correct: !!target
      });
      setTimeout(() => setFlash(null), 150);
      if (target) {
        s.letters = s.letters.filter(l => l !== target);
        s.score += 10;
        setScore(s.score);
        setLetters(s.letters.map(l => ({
          ...l
        })));
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [running]);
  return /*#__PURE__*/React.createElement("div", {
    className: "screen"
  }, /*#__PURE__*/React.createElement("div", {
    className: "screen-header"
  }, /*#__PURE__*/React.createElement("h2", null, "🌧️ எழுத்து மழை · Falling Letters"), /*#__PURE__*/React.createElement("button", {
    className: "home-btn",
    onClick: onExit
  }, "← Home")), /*#__PURE__*/React.createElement("div", {
    className: "stat-bar"
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num"
  }, score), /*#__PURE__*/React.createElement("div", {
    className: "lbl"
  }, "SCORE")), /*#__PURE__*/React.createElement("div", {
    className: "stat danger"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num"
  }, '❤️'.repeat(Math.max(lives, 0)) || '—'), /*#__PURE__*/React.createElement("div", {
    className: "lbl"
  }, "LIVES"))), /*#__PURE__*/React.createElement("div", {
    className: "game-area",
    ref: areaRef
  }, /*#__PURE__*/React.createElement("div", {
    className: "floor"
  }), letters.map(l => /*#__PURE__*/React.createElement("div", {
    key: l.id,
    className: `falling-item ${l.shift ? 'shift' : ''}`,
    style: {
      left: `${l.x}%`,
      top: `${l.y}%`
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "glyph"
  }, l.char), /*#__PURE__*/React.createElement("div", {
    className: "keytag"
  }, l.shift ? '⇧ ' : '', l.key))), !running && /*#__PURE__*/React.createElement("div", {
    className: "game-overlay-msg"
  }, over ? /*#__PURE__*/React.createElement("div", null, "Game Over — Score: ", score) : /*#__PURE__*/React.createElement("div", null, "Press the physical key matching each falling Tamil letter before it reaches the floor."), /*#__PURE__*/React.createElement("button", {
    className: "big-play-btn",
    onClick: start
  }, over ? 'Play Again' : 'Start Game'))), /*#__PURE__*/React.createElement(Keyboard, {
    activeKey: null,
    flash: flash
  }));
}

/* =========================================================================
   GAME 2 — WORD BUBBLE POP
   ========================================================================= */
function WordPopGame({
  onExit,
  user
}) {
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
    const word = GAME_WORDS[Math.floor(Math.random() * GAME_WORDS.length)];
    const decomposed = decompose(word);
    const speed = 0.28 + Math.min(scoreRef.current / 400, 1.1);
    const b = {
      word,
      decomposed,
      typedCount: 0,
      y: -8,
      speed
    };
    bubbleRef.current = b;
    setBubble({
      ...b
    });
  }, []);
  const start = () => {
    scoreRef.current = 0;
    livesRef.current = 3;
    streakRef.current = 0;
    startTimeRef.current = Date.now();
    setScore(0);
    setLives(3);
    setStreak(0);
    setOver(false);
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
        streakRef.current = 0;
        setStreak(0);
        if (livesRef.current <= 0) {
          clearInterval(loopRef.current);
          setRunning(false);
          setOver(true);
          const durationSec = startTimeRef.current ? Math.round((Date.now() - startTimeRef.current) / 1000) : 0;
          addSession(user, {
            type: 'game-wordpop',
            score: scoreRef.current,
            durationSec
          });
          return;
        }
        spawnWord();
        return;
      }
      setBubble({
        ...b
      });
    }, 45);
    return () => clearInterval(loopRef.current);
  }, [running, spawnWord, user]);
  useEffect(() => {
    if (!running) return;
    function handleKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key === 'Backspace') return;
      const b = bubbleRef.current;
      if (!b) return;
      const physKey = physicalKeyFromEvent(e);
      if (physKey === null) return;
      e.preventDefault();
      const expected = b.decomposed[b.typedCount];
      if (!expected) return;
      const expectedKey = (expected.key || '').toString().toUpperCase();
      const pressedKey = physKey.toUpperCase();
      const isSpaceMatch = expected.key === ' ' && physKey === ' ';
      const correct = isSpaceMatch || pressedKey === expectedKey && (!!expected.shift === !!e.shiftKey || expected.passthrough);
      setFlash({
        key: expected.key,
        correct
      });
      setTimeout(() => setFlash(null), 150);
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
        setBubble({
          ...b
        });
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [running, spawnWord]);
  const nextEntry = bubble ? bubble.decomposed[bubble.typedCount] : null;
  const nextFinger = nextEntry ? KEY_INFO[(nextEntry.key || '').toUpperCase()] ? KEY_INFO[(nextEntry.key || '').toUpperCase()].finger : 'thumb' : null;
  return /*#__PURE__*/React.createElement("div", {
    className: "screen"
  }, /*#__PURE__*/React.createElement("div", {
    className: "screen-header"
  }, /*#__PURE__*/React.createElement("h2", null, "💬 சொல் குமிழி · Word Bubble Pop"), /*#__PURE__*/React.createElement("button", {
    className: "home-btn",
    onClick: onExit
  }, "← Home")), /*#__PURE__*/React.createElement("div", {
    className: "stat-bar"
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num"
  }, score), /*#__PURE__*/React.createElement("div", {
    className: "lbl"
  }, "SCORE")), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num"
  }, "x", streak), /*#__PURE__*/React.createElement("div", {
    className: "lbl"
  }, "STREAK")), /*#__PURE__*/React.createElement("div", {
    className: "stat danger"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num"
  }, '❤️'.repeat(Math.max(lives, 0)) || '—'), /*#__PURE__*/React.createElement("div", {
    className: "lbl"
  }, "LIVES"))), /*#__PURE__*/React.createElement("div", {
    className: "game-area"
  }, /*#__PURE__*/React.createElement("div", {
    className: "floor"
  }), bubble && /*#__PURE__*/React.createElement("div", {
    className: "word-bubble",
    style: {
      top: `${bubble.y}%`
    }
  }, bubble.decomposed.map((d, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    className: `wch ${i < bubble.typedCount ? 'done' : i === bubble.typedCount ? 'cur' : ''}`
  }, d.char))), !running && /*#__PURE__*/React.createElement("div", {
    className: "game-overlay-msg"
  }, over ? /*#__PURE__*/React.createElement("div", null, "Game Over — Score: ", score) : /*#__PURE__*/React.createElement("div", null, "Type the whole falling word, key by key, before it reaches the bottom."), /*#__PURE__*/React.createElement("button", {
    className: "big-play-btn",
    onClick: start
  }, over ? 'Play Again' : 'Start Game'))), nextEntry && /*#__PURE__*/React.createElement("div", {
    className: "finger-hint"
  }, "Next key: ", /*#__PURE__*/React.createElement("b", null, nextEntry.key === ' ' ? 'SPACE' : nextEntry.key), nextEntry.shift ? /*#__PURE__*/React.createElement("b", null, " + SHIFT") : null, " → use", /*#__PURE__*/React.createElement("span", {
    className: "finger-dot",
    style: {
      color: HAND_COLOR[nextFinger] || '#8a8a8a',
      background: HAND_COLOR[nextFinger] || '#8a8a8a'
    }
  }), /*#__PURE__*/React.createElement("b", null, FINGER_LABEL[nextFinger] || 'Thumb')), /*#__PURE__*/React.createElement(Keyboard, {
    activeKey: nextEntry ? nextEntry.key : null,
    activeShift: nextEntry ? nextEntry.shift : false,
    flash: flash
  }));
}

/* =========================================================================
   GAME 3 — ROCKET RACE
   ========================================================================= */
function RaceGame({
  onExit,
  user
}) {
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
    const word = GAME_WORDS[Math.floor(Math.random() * GAME_WORDS.length)];
    const decomposed = decompose(word);
    const c = {
      word,
      decomposed,
      typedCount: 0
    };
    currentRef.current = c;
    setCurrent({
      ...c
    });
  }, []);
  const start = () => {
    playerRef.current = 0;
    aiRef.current = 0;
    wordsRef.current = 0;
    totalKeyRef.current = 0;
    errKeyRef.current = 0;
    endedRef.current = false;
    startRef.current = Date.now();
    setPlayerPct(0);
    setAiPct(0);
    setWordsDone(0);
    setRemaining(RACE_SECONDS);
    setOver(false);
    setWon(false);
    setRunning(true);
    spawnWord();
  };
  const endGame = useCallback(didWin => {
    if (endedRef.current) return;
    endedRef.current = true;
    clearInterval(tickRef.current);
    setRunning(false);
    setOver(true);
    setWon(didWin);
    const elapsedSec = startRef.current ? (Date.now() - startRef.current) / 1000 : 0;
    const acc = totalKeyRef.current ? Math.round((totalKeyRef.current - errKeyRef.current) / totalKeyRef.current * 100) : 100;
    const minutes = Math.max(elapsedSec / 60, 1 / 60);
    const correctChars = Math.max(0, totalKeyRef.current - errKeyRef.current);
    const wpm = Math.round(correctChars / 5 / minutes) || 0;
    addSession(user, {
      type: 'game-race',
      score: wordsRef.current * 10,
      wpm,
      accuracy: acc,
      won: didWin,
      wordsDone: wordsRef.current,
      durationSec: Math.round(elapsedSec)
    });
  }, [user]);
  useEffect(() => {
    if (!running) return;
    tickRef.current = setInterval(() => {
      aiRef.current = Math.min(100, aiRef.current + 0.55);
      setAiPct(aiRef.current);
      const left = Math.max(0, RACE_SECONDS - Math.floor((Date.now() - startRef.current) / 1000));
      setRemaining(left);
      if (aiRef.current >= 100) {
        endGame(false);
        return;
      }
      if (left <= 0) {
        endGame(playerRef.current >= aiRef.current);
      }
    }, 100);
    return () => clearInterval(tickRef.current);
  }, [running, endGame]);
  useEffect(() => {
    if (!running) return;
    function handleKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key === 'Backspace') return;
      const c = currentRef.current;
      if (!c) return;
      const physKey = physicalKeyFromEvent(e);
      if (physKey === null) return;
      e.preventDefault();
      const expected = c.decomposed[c.typedCount];
      if (!expected) return;
      const expectedKey = (expected.key || '').toString().toUpperCase();
      const pressedKey = physKey.toUpperCase();
      const isSpaceMatch = expected.key === ' ' && physKey === ' ';
      const correct = isSpaceMatch || pressedKey === expectedKey && (!!expected.shift === !!e.shiftKey || expected.passthrough);
      totalKeyRef.current += 1;
      if (!correct) errKeyRef.current += 1;
      setFlash({
        key: expected.key,
        correct
      });
      setTimeout(() => setFlash(null), 150);
      if (correct) {
        c.typedCount += 1;
        if (c.typedCount >= c.decomposed.length) {
          wordsRef.current += 1;
          setWordsDone(wordsRef.current);
          playerRef.current = Math.min(100, playerRef.current + STEP);
          setPlayerPct(playerRef.current);
          if (playerRef.current >= 100) {
            endGame(true);
            return;
          }
          spawnWord();
          return;
        }
        setCurrent({
          ...c
        });
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [running, endGame, spawnWord]);
  const nextEntry = current ? current.decomposed[current.typedCount] : null;
  const nextFinger = nextEntry ? KEY_INFO[(nextEntry.key || '').toUpperCase()] ? KEY_INFO[(nextEntry.key || '').toUpperCase()].finger : 'thumb' : null;
  return /*#__PURE__*/React.createElement("div", {
    className: "screen"
  }, /*#__PURE__*/React.createElement("div", {
    className: "screen-header"
  }, /*#__PURE__*/React.createElement("h2", null, "🚀 வேக பந்தயம் · Rocket Race"), /*#__PURE__*/React.createElement("button", {
    className: "home-btn",
    onClick: onExit
  }, "← Home")), /*#__PURE__*/React.createElement("div", {
    className: "stat-bar"
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat time"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num"
  }, remaining, "s"), /*#__PURE__*/React.createElement("div", {
    className: "lbl"
  }, "TIME LEFT")), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num"
  }, wordsDone), /*#__PURE__*/React.createElement("div", {
    className: "lbl"
  }, "WORDS"))), /*#__PURE__*/React.createElement("div", {
    className: "race-track"
  }, /*#__PURE__*/React.createElement("div", {
    className: "race-lane"
  }, /*#__PURE__*/React.createElement("div", {
    className: "race-label"
  }, "You"), /*#__PURE__*/React.createElement("div", {
    className: "race-bar"
  }, /*#__PURE__*/React.createElement("div", {
    className: "race-fill you",
    style: {
      width: `${playerPct}%`
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "race-rocket",
    style: {
      left: `${playerPct}%`
    }
  }, "🚀"))), /*#__PURE__*/React.createElement("div", {
    className: "race-lane"
  }, /*#__PURE__*/React.createElement("div", {
    className: "race-label"
  }, "AI"), /*#__PURE__*/React.createElement("div", {
    className: "race-bar"
  }, /*#__PURE__*/React.createElement("div", {
    className: "race-fill ai",
    style: {
      width: `${aiPct}%`
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "race-rocket",
    style: {
      left: `${aiPct}%`
    }
  }, "🛸"))), current && running && /*#__PURE__*/React.createElement("div", {
    className: "race-word"
  }, current.decomposed.map((d, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    className: `wch ${i < current.typedCount ? 'done' : i === current.typedCount ? 'cur' : ''}`
  }, d.char))), !running && /*#__PURE__*/React.createElement("div", {
    className: "game-overlay-msg"
  }, over ? /*#__PURE__*/React.createElement("div", null, won ? '🏆 You won the race!' : 'Race over — try again!', " (", wordsDone, " words typed)") : /*#__PURE__*/React.createElement("div", null, "Type each word correctly to launch your rocket forward — reach the finish line before the AI does!"), /*#__PURE__*/React.createElement("button", {
    className: "big-play-btn",
    onClick: start
  }, over ? 'Race Again' : 'Start Race'))), nextEntry && running && /*#__PURE__*/React.createElement("div", {
    className: "finger-hint"
  }, "Next key: ", /*#__PURE__*/React.createElement("b", null, nextEntry.key === ' ' ? 'SPACE' : nextEntry.key), nextEntry.shift ? /*#__PURE__*/React.createElement("b", null, " + SHIFT") : null, " → use", /*#__PURE__*/React.createElement("span", {
    className: "finger-dot",
    style: {
      color: HAND_COLOR[nextFinger] || '#8a8a8a',
      background: HAND_COLOR[nextFinger] || '#8a8a8a'
    }
  }), /*#__PURE__*/React.createElement("b", null, FINGER_LABEL[nextFinger] || 'Thumb')), /*#__PURE__*/React.createElement(Keyboard, {
    activeKey: nextEntry ? nextEntry.key : null,
    activeShift: nextEntry ? nextEntry.shift : false,
    flash: flash
  }));
}

/* =========================================================================
   REPORTS — graphical + written
   ========================================================================= */
function LineChart({
  data,
  color,
  unit,
  max
}) {
  if (!data.length) return null;
  const w = 640,
    h = 160,
    pad = 24;
  const maxVal = (max || Math.max(...data, 10)) * 1.15;
  const stepX = data.length > 1 ? (w - pad * 2) / (data.length - 1) : 0;
  const pts = data.map((v, i) => {
    const x = pad + i * stepX;
    const y = h - pad - v / (maxVal || 1) * (h - pad * 2);
    return [x, y];
  });
  const polyline = pts.map(p => p.join(',')).join(' ');
  return /*#__PURE__*/React.createElement("div", {
    className: "chart-wrap"
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: `0 0 ${w} ${h}`,
    className: "line-chart",
    preserveAspectRatio: "none"
  }, /*#__PURE__*/React.createElement("line", {
    x1: pad,
    y1: h - pad,
    x2: w - pad,
    y2: h - pad,
    stroke: "var(--gold-line)",
    strokeWidth: "1"
  }), /*#__PURE__*/React.createElement("polyline", {
    points: polyline,
    fill: "none",
    stroke: color,
    strokeWidth: "2.5"
  }), pts.map(([x, y], i) => /*#__PURE__*/React.createElement("circle", {
    key: i,
    cx: x,
    cy: y,
    r: "3.2",
    fill: color
  }))), /*#__PURE__*/React.createElement("div", {
    className: "chart-caption"
  }, "Last ", data.length, " session", data.length === 1 ? '' : 's', unit ? ` · ${unit}` : ''));
}
function Reports({
  user,
  onExit
}) {
  const profile = loadProfile(user);
  const sessions = profile.sessions;
  const recent = sessions.slice(0, 20).slice().reverse(); // oldest -> newest for the chart
  const wpmSeries = recent.map(s => s.wpm || 0);
  const accSeries = recent.map(s => s.accuracy != null ? s.accuracy : 100);
  const typeLabel = t => ({
    'speed': 'Free Speed Test',
    'level-letter': 'Letter Level',
    'level-paragraph': 'Paragraph Level',
    'game-falling': 'Falling Letters',
    'game-wordpop': 'Word Bubble Pop',
    'game-race': 'Rocket Race'
  })[t] || t;
  const totalSessions = sessions.length;
  const bestWpm = sessions.reduce((m, s) => Math.max(m, s.wpm || 0), 0);
  const avgAcc = sessions.length ? Math.round(sessions.reduce((a, s) => a + (s.accuracy || 0), 0) / sessions.length) : 0;
  const totalTime = sessions.reduce((a, s) => a + (s.durationSec || 0), 0);
  function resultLabel(s) {
    if (s.passed != null) return s.passed ? '✅ Passed' : '❌ Failed';
    if (s.won != null) return s.won ? '🏆 Won' : '— Lost';
    if (s.score != null) return 'Score ' + s.score;
    return '—';
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "screen"
  }, /*#__PURE__*/React.createElement("div", {
    className: "screen-header"
  }, /*#__PURE__*/React.createElement("h2", null, "📈 அறிக்கை · Reports"), /*#__PURE__*/React.createElement("button", {
    className: "home-btn",
    onClick: onExit
  }, "← Dashboard")), /*#__PURE__*/React.createElement("div", {
    className: "stat-bar"
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num"
  }, totalSessions), /*#__PURE__*/React.createElement("div", {
    className: "lbl"
  }, "SESSIONS")), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num"
  }, bestWpm), /*#__PURE__*/React.createElement("div", {
    className: "lbl"
  }, "BEST WPM")), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num"
  }, avgAcc, "%"), /*#__PURE__*/React.createElement("div", {
    className: "lbl"
  }, "AVG ACCURACY")), /*#__PURE__*/React.createElement("div", {
    className: "stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "num"
  }, Math.round(totalTime / 60), "m"), /*#__PURE__*/React.createElement("div", {
    className: "lbl"
  }, "TOTAL PRACTICE"))), sessions.length === 0 ? /*#__PURE__*/React.createElement("div", {
    className: "report-empty"
  }, "No sessions yet — complete a level, speed test or game to see your report here.") : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("h3", {
    className: "section-title"
  }, "WPM over recent sessions"), /*#__PURE__*/React.createElement(LineChart, {
    data: wpmSeries,
    color: "var(--gold-bright)",
    unit: "wpm"
  }), /*#__PURE__*/React.createElement("h3", {
    className: "section-title"
  }, "Accuracy over recent sessions"), /*#__PURE__*/React.createElement(LineChart, {
    data: accSeries,
    color: "var(--success)",
    unit: "%",
    max: 100
  }), /*#__PURE__*/React.createElement("h3", {
    className: "section-title"
  }, "Session log"), /*#__PURE__*/React.createElement("div", {
    className: "report-table-wrap"
  }, /*#__PURE__*/React.createElement("table", {
    className: "report-table"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Date"), /*#__PURE__*/React.createElement("th", null, "Mode"), /*#__PURE__*/React.createElement("th", null, "Level"), /*#__PURE__*/React.createElement("th", null, "WPM"), /*#__PURE__*/React.createElement("th", null, "Accuracy"), /*#__PURE__*/React.createElement("th", null, "Result"))), /*#__PURE__*/React.createElement("tbody", null, sessions.slice(0, 50).map(s => /*#__PURE__*/React.createElement("tr", {
    key: s.id
  }, /*#__PURE__*/React.createElement("td", null, new Date(s.date).toLocaleString()), /*#__PURE__*/React.createElement("td", null, typeLabel(s.type)), /*#__PURE__*/React.createElement("td", null, s.level || '—'), /*#__PURE__*/React.createElement("td", null, s.wpm != null ? s.wpm : '—'), /*#__PURE__*/React.createElement("td", null, s.accuracy != null ? s.accuracy + '%' : '—'), /*#__PURE__*/React.createElement("td", null, resultLabel(s)))))))));
}

/* =========================================================================
   HELP — instructions + letter identification guide
   ========================================================================= */
function Help({
  onExit
}) {
  const [tab, setTab] = useState('guide'); // guide | letters

  return /*#__PURE__*/React.createElement("div", {
    className: "screen"
  }, /*#__PURE__*/React.createElement("div", {
    className: "screen-header"
  }, /*#__PURE__*/React.createElement("h2", null, "❓ உதவி · Help"), /*#__PURE__*/React.createElement("button", {
    className: "home-btn",
    onClick: onExit
  }, "← Dashboard")), /*#__PURE__*/React.createElement("div", {
    className: "login-tabs help-tabs"
  }, /*#__PURE__*/React.createElement("button", {
    className: tab === 'guide' ? 'active' : '',
    onClick: () => setTab('guide')
  }, "Instructions"), /*#__PURE__*/React.createElement("button", {
    className: tab === 'letters' ? 'active' : '',
    onClick: () => setTab('letters')
  }, "Letter Guide")), tab === 'guide' && /*#__PURE__*/React.createElement("div", {
    className: "help-content"
  }, /*#__PURE__*/React.createElement("h3", null, "Getting started"), /*#__PURE__*/React.createElement("ul", null, /*#__PURE__*/React.createElement("li", null, "Create an account or log in — your level progress and reports are saved to this browser."), /*#__PURE__*/React.createElement("li", null, "Typing is layout-independent: it reads the physical key you press, so it behaves the same whether your keyboard is labelled in English or Tamil99."), /*#__PURE__*/React.createElement("li", null, "The finger-guide keyboard at the bottom always lights up the next key, color-coded by which finger should press it.")), /*#__PURE__*/React.createElement("h3", null, "Letter Levels (20 levels)"), /*#__PURE__*/React.createElement("ul", null, /*#__PURE__*/React.createElement("li", null, "Each level drills a growing set of Tamil letters, starting with a few vowels and adding more letters as you go up."), /*#__PURE__*/React.createElement("li", null, "Finish a level with at least ", PASS_ACCURACY, "% accuracy to unlock the next one. Unlocked levels can be replayed any time.")), /*#__PURE__*/React.createElement("h3", null, "Paragraph Levels (20 levels)"), /*#__PURE__*/React.createElement("ul", null, /*#__PURE__*/React.createElement("li", null, "Each level gives you a longer real Tamil paragraph to type from start to finish."), /*#__PURE__*/React.createElement("li", null, "Same ", PASS_ACCURACY, "% accuracy rule unlocks the next level.")), /*#__PURE__*/React.createElement("h3", null, "Free Speed Test"), /*#__PURE__*/React.createElement("ul", null, /*#__PURE__*/React.createElement("li", null, "Pick 1, 3 or 5 minutes. The timer starts the instant you press the first key and runs non-stop until time is up."), /*#__PURE__*/React.createElement("li", null, "Backspace lets you correct mistakes during the test and during level drills.")), /*#__PURE__*/React.createElement("h3", null, "Games"), /*#__PURE__*/React.createElement("ul", null, /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("b", null, "Falling Letters"), " — press the matching physical key before each letter reaches the floor."), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("b", null, "Word Bubble Pop"), " — type the whole floating word, key by key, before it lands."), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("b", null, "Rocket Race"), " — type words correctly to launch your rocket ahead of the AI before the ", 45, "-second clock runs out.")), /*#__PURE__*/React.createElement("h3", null, "Reports"), /*#__PURE__*/React.createElement("ul", null, /*#__PURE__*/React.createElement("li", null, "Every completed session — level, speed test or game — is logged automatically."), /*#__PURE__*/React.createElement("li", null, "The Reports page shows WPM and accuracy trend charts plus a full written session log.")), /*#__PURE__*/React.createElement("h3", null, "How WPM & accuracy are calculated"), /*#__PURE__*/React.createElement("ul", null, /*#__PURE__*/React.createElement("li", null, "WPM = (correct characters ÷ 5) ÷ minutes elapsed — the standard \"5 characters = 1 word\" convention."), /*#__PURE__*/React.createElement("li", null, "Accuracy = (correct keystrokes ÷ total keystrokes) × 100."))), tab === 'letters' && /*#__PURE__*/React.createElement("div", {
    className: "help-content"
  }, /*#__PURE__*/React.createElement("p", null, "Every Tamil letter below shows the physical key you press and which finger to use. Colors match the keyboard."), /*#__PURE__*/React.createElement("div", {
    className: "letter-guide-grid"
  }, ROWS.flat().filter(e => e.key !== ' ').map(e => {
    const finger = KEY_INFO[e.key] ? KEY_INFO[e.key].finger : 'thumb';
    const color = HAND_COLOR[finger] || '#8a8a8a';
    return /*#__PURE__*/React.createElement("div", {
      key: e.key,
      className: "letter-guide-tile",
      style: {
        '--fc': color
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "lg-base"
    }, e.base), e.shift && /*#__PURE__*/React.createElement("div", {
      className: "lg-shift"
    }, "⇧ ", e.shift), /*#__PURE__*/React.createElement("div", {
      className: "lg-key"
    }, e.key === ' ' ? 'SPACE' : e.key), /*#__PURE__*/React.createElement("div", {
      className: "lg-finger"
    }, FINGER_LABEL[finger]));
  })), /*#__PURE__*/React.createElement("h3", {
    style: {
      marginTop: '22px'
    }
  }, "Full finger-guide keyboard"), /*#__PURE__*/React.createElement(Keyboard, {
    activeKey: null
  })));
}

/* =========================================================================
   APP ROOT
   ========================================================================= */
function App() {
  const [user, setUser] = useState(() => getStoredUser());
  const [screen, setScreen] = useState(() => getStoredUser() ? 'dashboard' : 'login');
  const [levelCtx, setLevelCtx] = useState(null);
  function handleLogin(username) {
    setUser(username);
    setScreen('dashboard');
  }
  function handleLogout() {
    clearStoredUser();
    setUser(null);
    setScreen('login');
  }
  function goTo(nextScreen, ctx) {
    if (ctx) setLevelCtx(ctx);
    setScreen(nextScreen);
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "app-shell"
  }, /*#__PURE__*/React.createElement("div", {
    className: "topbar"
  }, /*#__PURE__*/React.createElement("div", {
    className: "brand"
  }, /*#__PURE__*/React.createElement("div", {
    className: "brand-mark"
  }, "த"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "brand-title"
  }, "Tamil Master Typing"), /*#__PURE__*/React.createElement("div", {
    className: "brand-sub"
  }, "TAMIL99 TYPING TUTOR"))), user && /*#__PURE__*/React.createElement("div", {
    className: "topbar-right"
  }, /*#__PURE__*/React.createElement("span", {
    className: "user-pill"
  }, "👤 ", user), screen !== 'dashboard' && /*#__PURE__*/React.createElement("button", {
    className: "home-btn",
    onClick: () => setScreen('dashboard')
  }, "← Dashboard"), /*#__PURE__*/React.createElement("button", {
    className: "home-btn",
    onClick: handleLogout
  }, "Logout"))), screen === 'login' && /*#__PURE__*/React.createElement(Login, {
    onLogin: handleLogin
  }), screen === 'dashboard' && user && /*#__PURE__*/React.createElement(Dashboard, {
    user: user,
    onNav: goTo
  }), screen === 'letterLevels' && user && /*#__PURE__*/React.createElement(LevelSelect, {
    user: user,
    type: "letter",
    onNav: goTo
  }), screen === 'paragraphLevels' && user && /*#__PURE__*/React.createElement(LevelSelect, {
    user: user,
    type: "paragraph",
    onNav: goTo
  }), screen === 'levelPlay' && user && levelCtx && /*#__PURE__*/React.createElement(LevelPlay, {
    key: `${levelCtx.type}-${levelCtx.level}`,
    user: user,
    type: levelCtx.type,
    level: levelCtx.level,
    onExit: () => setScreen(levelCtx.type === 'letter' ? 'letterLevels' : 'paragraphLevels'),
    onNav: goTo
  }), screen === 'speed' && user && /*#__PURE__*/React.createElement(SpeedTest, {
    onExit: () => setScreen('dashboard'),
    user: user
  }), screen === 'gameFalling' && user && /*#__PURE__*/React.createElement(FallingLettersGame, {
    onExit: () => setScreen('dashboard'),
    user: user
  }), screen === 'gameWordPop' && user && /*#__PURE__*/React.createElement(WordPopGame, {
    onExit: () => setScreen('dashboard'),
    user: user
  }), screen === 'gameRace' && user && /*#__PURE__*/React.createElement(RaceGame, {
    onExit: () => setScreen('dashboard'),
    user: user
  }), screen === 'reports' && user && /*#__PURE__*/React.createElement(Reports, {
    user: user,
    onExit: () => setScreen('dashboard')
  }), screen === 'help' && /*#__PURE__*/React.createElement(Help, {
    onExit: () => setScreen(user ? 'dashboard' : 'login')
  }));
}
/* Mobile / tablet typing bridge: the on-screen keyboard writes into this input.
   Each character is forwarded as a keyboard event so existing Tamil99 logic
   remains identical on phones, tablets, laptops and desktops. */
(function installTouchTypingBridge(){
  if (document.getElementById('mobile-typing-input')) return;
  const wrap = document.createElement('div');
  wrap.className = 'mobile-typing-dock';
  wrap.innerHTML = '<label for="mobile-typing-input">Mobile typing: tap here, then type with your device keyboard</label><textarea id="mobile-typing-input" rows="1" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type here using your device keyboard"></textarea>';
  document.body.appendChild(wrap);
  const input = wrap.querySelector('textarea');
  function forwardKey(key, shift){
    let code = '';
    if (/^[a-z]$/i.test(key)) code = 'Key' + key.toUpperCase();
    else if (/^[0-9]$/.test(key)) code = 'Digit' + key;
    else if (key === ' ') code = 'Space';
    const event = new KeyboardEvent('keydown', {key, code, shiftKey: !!shift, bubbles: true, cancelable: true});
    document.dispatchEvent(event);
  }
  input.addEventListener('input', function(){
    const value = input.value;
    if (value) {
      for (const char of value) forwardKey(char, char !== char.toLowerCase() && char === char.toUpperCase());
      input.value = '';
    }
  });
  input.addEventListener('beforeinput', function(e){
    if (e.inputType === 'deleteContentBackward') {
      e.preventDefault();
      document.dispatchEvent(new KeyboardEvent('keydown', {key:'Backspace', code:'Backspace', bubbles:true, cancelable:true}));
    }
  });
})();

ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(App, null));
