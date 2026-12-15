// Hand-drawn kawaii cartoon scenes & mascots as inline SVG: no image files, works offline.
const scenes = {
  morningMeet: `
<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" focusable="false">
  <rect width="320" height="180" rx="20" fill="#d4f1ff"/>
  <!-- Soft fluffy clouds -->
  <g fill="#ffffff" opacity="0.9">
    <circle cx="54" cy="36" r="14"/><circle cx="70" cy="32" r="17"/><circle cx="86" cy="37" r="12"/>
    <circle cx="176" cy="44" r="11"/><circle cx="190" cy="40" r="14"/><circle cx="204" cy="45" r="10"/>
  </g>
  <!-- Smiling Sun -->
  <circle cx="264" cy="42" r="22" fill="#ffe066" stroke="#f7b731" stroke-width="2.5"/>
  <g stroke="#ffd43b" stroke-width="3.5" stroke-linecap="round">
    <path d="M264 10v7M264 67v7M232 42h7M289 42h7M241 19l5 5M282 60l5 5M287 19l-5 5M246 60l-5 5"/>
  </g>
  <circle cx="258" cy="40" r="2" fill="#5c4033"/><circle cx="270" cy="40" r="2" fill="#5c4033"/>
  <path d="M260 46q4 4 8 0" stroke="#5c4033" stroke-width="2" fill="none" stroke-linecap="round"/>
  <!-- Meadow hill & flowers -->
  <ellipse cx="160" cy="190" rx="220" ry="50" fill="#9be07a"/>
  <circle cx="38" cy="158" r="4" fill="#ff9ebb"/><circle cx="38" cy="158" r="1.8" fill="#ffe066"/>
  <circle cx="288" cy="154" r="4" fill="#ffffff"/><circle cx="288" cy="154" r="1.8" fill="#ffe066"/>
  <!-- Kawaii Mia -->
  <rect x="74" y="120" width="44" height="38" rx="16" fill="#ff8fa3" stroke="#d65a72" stroke-width="2"/>
  <path d="M114 128l20-16" stroke="#ffd9b3" stroke-width="9" stroke-linecap="round"/>
  <circle cx="96" cy="94" r="28" fill="#ffe0c2" stroke="#c9956b" stroke-width="2"/>
  <path d="M68 90c0-24 14-35 28-35s28 11 28 35c-8-13-18-17-28-17s-20 4-28 17z" fill="#6b4226"/>
  <circle cx="72" cy="70" r="7" fill="#ff5d8f"/><circle cx="120" cy="70" r="7" fill="#ff5d8f"/>
  <circle cx="86" cy="96" r="4" fill="#3b2f2f"/><circle cx="84.7" cy="94.5" r="1.4" fill="#fff"/>
  <circle cx="106" cy="96" r="4" fill="#3b2f2f"/><circle cx="104.7" cy="94.5" r="1.4" fill="#fff"/>
  <ellipse cx="79" cy="103" rx="4.5" ry="2.5" fill="#ff9ebb" opacity="0.7"/>
  <ellipse cx="113" cy="103" rx="4.5" ry="2.5" fill="#ff9ebb" opacity="0.7"/>
  <path d="M90 105q6 6 12 0" stroke="#3b2f2f" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <!-- Kawaii Puppy -->
  <ellipse cx="220" cy="142" rx="32" ry="24" fill="#f7c07b" stroke="#b57435" stroke-width="2"/>
  <ellipse cx="220" cy="146" rx="18" ry="14" fill="#fff3d6"/>
  <ellipse cx="195" cy="102" rx="10" ry="18" fill="#c9823a" stroke="#9e5f22" stroke-width="2" transform="rotate(10 195 102)"/>
  <ellipse cx="245" cy="102" rx="10" ry="18" fill="#c9823a" stroke="#9e5f22" stroke-width="2" transform="rotate(-10 245 102)"/>
  <circle cx="220" cy="104" r="26" fill="#f7c07b" stroke="#b57435" stroke-width="2"/>
  <circle cx="211" cy="102" r="4" fill="#3b2f2f"/><circle cx="209.7" cy="100.5" r="1.4" fill="#fff"/>
  <circle cx="229" cy="102" r="4" fill="#3b2f2f"/><circle cx="227.7" cy="100.5" r="1.4" fill="#fff"/>
  <ellipse cx="203" cy="109" rx="4.5" ry="2.5" fill="#ff9ebb" opacity="0.7"/>
  <ellipse cx="237" cy="109" rx="4.5" ry="2.5" fill="#ff9ebb" opacity="0.7"/>
  <ellipse cx="220" cy="110" rx="4.5" ry="3.2" fill="#4a3728"/>
  <path d="M214 115q3 4 6 0q3 4 6 0" stroke="#4a3728" stroke-width="2.2" fill="none" stroke-linecap="round"/>
</svg>`,
};

// Most units use a simple emoji scene: a coloured backdrop with three big emoji.
function emojiSvg({ bg, items }) {
  const xs = [70, 160, 250];
  const text = items
    .map((e, i) => `<text x="${xs[i]}" y="${i === 1 ? 108 : 120}" font-size="${i === 1 ? 80 : 58}" text-anchor="middle">${e}</text>`)
    .join('');
  return `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" focusable="false"><rect width="320" height="180" rx="20" fill="${bg}"/><rect y="140" width="320" height="40" fill="rgba(0,0,0,0.06)"/>${text}</svg>`;
}

export function sceneElement(scene) {
  const div = document.createElement('div');
  div.className = 'scene';
  div.setAttribute('role', 'img');
  div.setAttribute('aria-label', scene.label);
  div.innerHTML = scene.name ? scenes[scene.name] : emojiSvg(scene);
  return div;
}

// Flat-vector orchard landscape hero banner for the home screen.
export function orchardBannerElement() {
  const div = document.createElement('div');
  div.className = 'orchard-banner';
  div.setAttribute('role', 'img');
  div.setAttribute('aria-label', '果園風景');
  div.innerHTML = `
<svg viewBox="0 0 640 190" xmlns="http://www.w3.org/2000/svg" focusable="false">
  <defs>
    <linearGradient id="orchard-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#87dbe8"/>
      <stop offset="100%" stop-color="#e3f8fb"/>
    </linearGradient>
  </defs>
  <rect width="640" height="190" fill="url(#orchard-sky)"/>
  <!-- Sun & soft halo -->
  <circle cx="290" cy="64" r="34" fill="#fff7d6" opacity="0.45"/>
  <circle cx="290" cy="64" r="20" fill="#fff3b0"/>
  <!-- Flying birds -->
  <g stroke="#ffffff" stroke-width="2.5" fill="none" stroke-linecap="round">
    <path d="M92 38q6-7 12 0q6-7 12 0"/>
    <path d="M138 52q5-5 10 0q5-5 10 0"/>
  </g>
  <!-- Distant warm mountains -->
  <polygon points="0,126 110,58 220,126" fill="#f4b58f"/>
  <polygon points="150,126 270,74 390,126" fill="#f7c8a4"/>
  <polygon points="310,126 440,34 570,126" fill="#ef9c73"/>
  <polygon points="480,126 585,68 640,110 640,126" fill="#e58665"/>
  <!-- Midground pine forest & lake -->
  <rect y="114" width="640" height="32" fill="#cdeee7"/>
  <path d="M0 116l18-26 18 26 16-22 16 22 20-28 20 28 18-24 18 24 16-20 16 20 18-26 18 26 16-20 16 20 18-24 18 24 20-26 20 26 18-22 18 22 20-28 20 28 18-24 18 24 20-26 20 26 18-20 18 20 20-26 20 26 18-22 18 22 18-24 18 24 18-22 18 22V126H0z" fill="#e67668" opacity="0.85"/>
  <path d="M445 142q40-22 95-14t100-8v26H445z" fill="#1b8a8f"/>
  <!-- Pine trees -->
  <polygon points="152,138 164,92 176,138" fill="#176b70"/>
  <polygon points="484,136 498,86 512,136" fill="#176b70"/>
  <polygon points="558,142 574,80 590,142" fill="#0f5357"/>
  <!-- Meadow foreground -->
  <rect y="140" width="640" height="50" fill="#a8df74"/>
  <path d="M0 140h640v8H0z" fill="#8fd158"/>
  <!-- Cute Red Barn on left -->
  <rect x="44" y="96" width="84" height="54" rx="4" fill="#b83b32"/>
  <rect x="44" y="84" width="84" height="16" fill="#ffffff"/>
  <polygon points="36,86 86,62 136,86" fill="#465359"/>
  <rect x="64" y="114" width="44" height="36" fill="#7d231d"/>
  <path d="M66 116l20 32M86 116l-20 32M88 116l18 32M106 116l-18 32" stroke="#ffffff" stroke-width="2"/>
  <circle cx="86" cy="102" r="8" fill="#ffffff"/>
  <ellipse cx="86" cy="102" rx="4" ry="5.5" fill="none" stroke="#465359" stroke-width="2"/>
  <!-- Wooden Signpost on right -->
  <rect x="524" y="128" width="6" height="24" fill="#7a4c2d"/>
  <rect x="560" y="128" width="6" height="24" fill="#7a4c2d"/>
  <rect x="506" y="108" width="78" height="24" rx="4" fill="#9c633b" stroke="#7a4c2d" stroke-width="2"/>
  <text x="545" y="125" font-size="13" font-weight="800" fill="#fff7e6" text-anchor="middle" font-family="system-ui, sans-serif">英文果園</text>
  <!-- Little white flowers on grass -->
  <circle cx="192" cy="166" r="5" fill="#ffffff"/><circle cx="192" cy="166" r="2.2" fill="#ffd43b"/>
  <circle cx="446" cy="162" r="5" fill="#ffffff"/><circle cx="446" cy="162" r="2.2" fill="#ffd43b"/>
  <circle cx="604" cy="168" r="4.5" fill="#ff9ebb"/><circle cx="604" cy="168" r="2" fill="#ffd43b"/>
</svg>`;
  return div;
}

const backgrounds = {
  meadow:
    '<rect width="200" height="200" rx="24" fill="#cdeeff"/><circle cx="42" cy="36" r="11" fill="#fff" opacity="0.85"/><circle cx="55" cy="34" r="13" fill="#fff" opacity="0.85"/><circle cx="164" cy="36" r="16" fill="#ffe066"/><ellipse cx="100" cy="208" rx="150" ry="58" fill="#9be07a"/><circle cx="34" cy="172" r="4" fill="#ff9ebb"/><circle cx="166" cy="168" r="4" fill="#fff"/>',
  night:
    '<rect width="200" height="200" rx="24" fill="#1e2a5e"/><circle cx="30" cy="30" r="3" fill="#fff9db"/><circle cx="70" cy="22" r="2" fill="#fff"/><circle cx="160" cy="24" r="2.5" fill="#fff9db"/><circle cx="176" cy="70" r="3" fill="#fff"/><circle cx="25" cy="86" r="2.2" fill="#fff9db"/><circle cx="152" cy="42" r="15" fill="#ffe9a8"/><circle cx="158" cy="38" r="13" fill="#1e2a5e"/><ellipse cx="100" cy="212" rx="150" ry="50" fill="#2c3e75"/>',
  beach:
    '<rect width="200" height="200" rx="24" fill="#bfe9ff"/><circle cx="164" cy="34" r="16" fill="#ffd95a"/><rect y="128" width="200" height="72" fill="#ffe9a8"/><path d="M0 128q25-14 50 0t50 0t50 0t50 0v-18H0z" fill="#58b8e8"/><circle cx="36" cy="176" r="5" fill="#ff9ebb" opacity="0.8"/>',
  sakura:
    '<rect width="200" height="200" rx="24" fill="#ffe6f0"/><ellipse cx="100" cy="208" rx="150" ry="55" fill="#b7e4a8"/><circle cx="28" cy="36" r="18" fill="#ffb3cf"/><circle cx="48" cy="28" r="14" fill="#ffc9de"/><circle cx="170" cy="38" r="16" fill="#ffb3cf"/><ellipse cx="64" cy="64" rx="4" ry="2.5" fill="#ff85b3" transform="rotate(25 64 64)"/><ellipse cx="144" cy="74" rx="4" ry="2.5" fill="#ff85b3" transform="rotate(-20 144 74)"/><ellipse cx="156" cy="120" rx="3.5" ry="2" fill="#ff9ebb" transform="rotate(30 156 120)"/>',
  forest:
    '<rect width="200" height="200" rx="24" fill="#d8f5d0"/><polygon points="22,162 46,68 70,162" fill="#4aa150"/><polygon points="130,162 154,64 178,162" fill="#3a8f40"/><circle cx="46" cy="150" r="4" fill="#ffe066"/><ellipse cx="100" cy="210" rx="150" ry="55" fill="#77cc58"/>',
  candy:
    '<rect width="200" height="200" rx="24" fill="#f3e5ff"/><ellipse cx="100" cy="208" rx="150" ry="55" fill="#ffc8dd"/><rect x="34" y="106" width="5" height="58" rx="2" fill="#fff"/><circle cx="36.5" cy="96" r="16" fill="#ff75a0"/><circle cx="36.5" cy="96" r="10" fill="none" stroke="#fff" stroke-width="3"/><rect x="160" y="114" width="5" height="50" rx="2" fill="#fff"/><circle cx="162.5" cy="104" r="14" fill="#72efdd"/><circle cx="162.5" cy="104" r="8" fill="none" stroke="#fff" stroke-width="2.5"/>',
  pond:
    '<rect width="200" height="200" rx="24" fill="#d9f4ff"/><ellipse cx="100" cy="176" rx="124" ry="48" fill="#5cc4f0"/><ellipse cx="40" cy="166" rx="20" ry="8" fill="#6cc24a"/><circle cx="40" cy="160" r="6" fill="#ff9ebb"/><ellipse cx="160" cy="172" rx="18" ry="7" fill="#6cc24a"/>',
  snow:
    '<rect width="200" height="200" rx="24" fill="#cfe9ff"/><ellipse cx="100" cy="208" rx="150" ry="56" fill="#ffffff"/><circle cx="34" cy="36" r="4" fill="#fff"/><circle cx="72" cy="52" r="3" fill="#fff"/><circle cx="156" cy="32" r="4.5" fill="#fff"/><circle cx="172" cy="84" r="3" fill="#fff"/><circle cx="28" cy="108" r="3.5" fill="#fff"/>',
  rainbow:
    '<rect width="200" height="200" rx="24" fill="#d4f0ff"/><path d="M14 154a86 86 0 0 1 172 0" fill="none" stroke="#ff8585" stroke-width="8"/><path d="M22 154a78 78 0 0 1 156 0" fill="none" stroke="#ffe066" stroke-width="8"/><path d="M30 154a70 70 0 0 1 140 0" fill="none" stroke="#8ce99a" stroke-width="8"/><path d="M38 154a62 62 0 0 1 124 0" fill="none" stroke="#74c0fc" stroke-width="8"/><ellipse cx="100" cy="210" rx="150" ry="55" fill="#9be07a"/>',
  castle:
    '<rect width="200" height="200" rx="24" fill="#dff0ff"/><rect x="26" y="88" width="28" height="80" fill="#fff0f6" stroke="#f3c6d8" stroke-width="2"/><polygon points="22,88 40,56 58,88" fill="#ff85b3"/><rect x="146" y="88" width="28" height="80" fill="#fff0f6" stroke="#f3c6d8" stroke-width="2"/><polygon points="142,88 160,56 178,88" fill="#74c0fc"/><ellipse cx="100" cy="210" rx="150" ry="52" fill="#a8e6a3"/>',
  space:
    '<rect width="200" height="200" rx="24" fill="#161d42"/><circle cx="34" cy="34" r="2.8" fill="#fff9db"/><circle cx="166" cy="36" r="2.5" fill="#fff"/><circle cx="150" cy="120" r="2" fill="#fff"/><circle cx="42" cy="130" r="2.5" fill="#fff9db"/><circle cx="156" cy="56" r="15" fill="#ff9f6b"/><ellipse cx="156" cy="56" rx="25" ry="5.5" fill="none" stroke="#ffe9a8" stroke-width="2.5" transform="rotate(-18 156 56)"/><circle cx="42" cy="78" r="9" fill="#9775fa"/>',
  underwater:
    '<rect width="200" height="200" rx="24" fill="#66d9e8"/><ellipse cx="100" cy="210" rx="150" ry="48" fill="#ffe8a3"/><path d="M26 184q-8-22 4-42q10-16 0-34" stroke="#40c057" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M174 184q8-20-4-38q-10-16 2-32" stroke="#51cf66" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="40" cy="54" r="6" fill="#fff" opacity="0.55"/><circle cx="52" cy="38" r="4" fill="#fff" opacity="0.55"/><circle cx="162" cy="48" r="5" fill="#fff" opacity="0.55"/>',
};

// Costumes drawn behind the character body (wings, cape).
const backCostumes = {
  wings: '<path d="M64 148c-26-26-44-10-32 10c-12 6-2 22 18 14z" fill="#ffffff" stroke="#a5d8ff" stroke-width="2.5" stroke-linejoin="round"/><path d="M136 148c26-26 44-10 32 10c12 6 2 22-18 14z" fill="#ffffff" stroke="#a5d8ff" stroke-width="2.5" stroke-linejoin="round"/>',
  'fairy-wings': '<path d="M66 144c-30-30-46-4-28 16c-14 10 0 26 22 12z" fill="#ffc9de" fill-opacity="0.85" stroke="#ff6b9d" stroke-width="2.2"/><path d="M134 144c30-30 46-4 28 16c14 10 0 26-22 12z" fill="#ffc9de" fill-opacity="0.85" stroke="#ff6b9d" stroke-width="2.2"/><circle cx="48" cy="148" r="5" fill="#fff9db"/><circle cx="152" cy="148" r="5" fill="#fff9db"/>',
  cape: '<path d="M62 132L36 188h128l-26-56z" fill="#6741d9" stroke="#492aa8" stroke-width="2.5" stroke-linejoin="round"/>',
};

// Costumes drawn in front of the character, layered in order: body -> neck -> face -> hat -> helmet -> prop.
const frontCostumes = {
  // Body
  raincoat: '<path d="M66 136h68l10 48H56z" fill="#ffd43b" stroke="#f08c00" stroke-width="2.4" stroke-linejoin="round"/><path d="M100 136v48" stroke="#f08c00" stroke-width="2.2"/><circle cx="94" cy="150" r="2.8" fill="#ff6b81"/><circle cx="94" cy="164" r="2.8" fill="#ff6b81"/>',
  backpack: '<path d="M66 134q8 24 0 42" stroke="#ffd43b" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M134 134q-8 24 0 42" stroke="#ffd43b" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="74" y="150" width="52" height="8" rx="4" fill="#ff922b"/>',
  vest: '<path d="M72 138h18v44H66zM110 138h18l6 44h-24z" fill="#74c0fc" stroke="#228be6" stroke-width="2.2" stroke-linejoin="round"/><circle cx="84" cy="152" r="2.5" fill="#fff"/><circle cx="84" cy="166" r="2.5" fill="#fff"/>',
  apron: '<path d="M74 140h52l6 44H68z" fill="#a5d8ff" stroke="#4dabf7" stroke-width="2.2" stroke-linejoin="round"/><rect x="86" y="156" width="28" height="16" rx="6" fill="#ffffff" stroke="#4dabf7" stroke-width="1.8"/><path d="M68 184q8 6 16 0t16 0t16 0t16 0" fill="none" stroke="#ffffff" stroke-width="3"/>',
  cape: '<circle cx="100" cy="136" r="6" fill="#ffe066" stroke="#d99a00" stroke-width="1.8"/>',
  sweater: '<path d="M68 138h64l8 44H60z" fill="#ff8787" stroke="#c92a2a" stroke-width="2.2" stroke-linejoin="round"/><path d="M66 152h68M64 166h72" stroke="#fff9db" stroke-width="5"/>',
  'knight-armor': '<path d="M68 136h64l6 46H62z" fill="#dee2e6" stroke="#868e96" stroke-width="2.4" stroke-linejoin="round"/><polygon points="100,144 108,158 100,172 92,158" fill="#ffd43b" stroke="#d99a00" stroke-width="1.8"/>',
  // Neck
  bandana: '<path d="M68 130q32 14 64 0l-32 34z" fill="#51cf66" stroke="#2b8a3e" stroke-width="2.2" stroke-linejoin="round"/><circle cx="100" cy="144" r="4" fill="#fff"/>',
  scarf: '<path d="M64 128q36 18 72 0v15q-36 18-72 0z" fill="#ff595e" stroke="#c92a2a" stroke-width="2"/><rect x="116" y="135" width="16" height="36" rx="7" fill="#ff595e" stroke="#c92a2a" stroke-width="2"/><path d="M74 137q26 12 52 0" stroke="#ffe066" stroke-width="3" fill="none" stroke-linecap="round"/>',
  bell: '<path d="M68 131q32 14 64 0" stroke="#ff6b81" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="100" cy="142" r="9" fill="#ffd43b" stroke="#c99a00" stroke-width="2"/><circle cx="100" cy="144" r="2.2" fill="#5c4033"/><path d="M97 146h6" stroke="#5c4033" stroke-width="1.8" stroke-linecap="round"/>',
  tie: '<polygon points="100,134 92,144 100,172 108,144" fill="#339af0" stroke="#1864ab" stroke-width="2" stroke-linejoin="round"/><circle cx="100" cy="135" r="5" fill="#1c7ed6"/>',
  bow: '<polygon points="100,136 76,122 76,150" fill="#ff6b9d" stroke="#d6336c" stroke-width="2" stroke-linejoin="round"/><polygon points="100,136 124,122 124,150" fill="#ff6b9d" stroke="#d6336c" stroke-width="2" stroke-linejoin="round"/><circle cx="100" cy="136" r="7" fill="#ffe066" stroke="#d99a00" stroke-width="2"/>',
  'flower-lei': '<g stroke="#d6336c" stroke-width="1.2"><circle cx="74" cy="133" r="6" fill="#ff9ebb"/><circle cx="87" cy="138" r="6" fill="#ffe066"/><circle cx="100" cy="140" r="6.5" fill="#ff8787"/><circle cx="113" cy="138" r="6" fill="#ffe066"/><circle cx="126" cy="133" r="6" fill="#ff9ebb"/></g>',
  medal: '<path d="M84 132l16 24l16-24" fill="none" stroke="#4dabf7" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="100" cy="158" r="12" fill="#ffd43b" stroke="#d99a00" stroke-width="2.2"/><polygon points="100,151 102.5,156 108,156.5 104,160 105,165 100,162.5 95,165 96,160 92,156.5 97.5,156" fill="#fff9db"/>',
  'star-necklace': '<path d="M72 132q28 16 56 0" stroke="#f08c00" stroke-width="2.5" fill="none"/><polygon points="100,138 103,145 110,145 104,149 106,156 100,152 94,156 96,149 90,145 97,145" fill="#ffd43b" stroke="#f08c00" stroke-width="1.8"/>',
  pearl: '<g fill="#ffffff" stroke="#ced4da" stroke-width="1.5"><circle cx="72" cy="132" r="5"/><circle cx="81" cy="136" r="5"/><circle cx="90" cy="139" r="5"/><circle cx="100" cy="140" r="5.5"/><circle cx="110" cy="139" r="5"/><circle cx="119" cy="136" r="5"/><circle cx="128" cy="132" r="5"/></g>',
  'emerald-pendant': '<path d="M72 132q28 16 56 0" stroke="#ffd43b" stroke-width="3" fill="none"/><polygon points="100,140 108,149 100,158 92,149" fill="#20c997" stroke="#099268" stroke-width="2"/>',
  // Face
  'cat-whiskers': '<path d="M54 102h18M56 110h16M128 102h18M128 110h16" stroke="#5c4033" stroke-width="2.6" stroke-linecap="round"/>',
  'round-glasses': '<circle cx="82" cy="95" r="13" fill="#ffffff" fill-opacity="0.25" stroke="#5c4033" stroke-width="3"/><circle cx="118" cy="95" r="13" fill="#ffffff" fill-opacity="0.25" stroke="#5c4033" stroke-width="3"/><path d="M95 95h10" stroke="#5c4033" stroke-width="3"/>',
  'rainbow-cheeks': '<path d="M62 106q8-6 16 0M122 106q8-6 16 0" stroke="#ff6b6b" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M62 109q8-6 16 0M122 109q8-6 16 0" stroke="#ffd43b" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M62 112q8-6 16 0M122 112q8-6 16 0" stroke="#74c0fc" stroke-width="3" fill="none" stroke-linecap="round"/>',
  glasses: '<rect x="66" y="84" width="28" height="20" rx="8" fill="#343a40" stroke="#fff" stroke-width="2"/><rect x="106" y="84" width="28" height="20" rx="8" fill="#343a40" stroke="#fff" stroke-width="2"/><path d="M94 93h12" stroke="#343a40" stroke-width="3.5"/><path d="M72 89l6 6M112 89l6 6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.6"/>',
  monocle: '<circle cx="118" cy="95" r="13" fill="#e7f5ff" fill-opacity="0.3" stroke="#d99a00" stroke-width="3"/><path d="M131 98q4 18-2 30" stroke="#d99a00" stroke-width="2" fill="none"/>',
  'star-glasses': '<polygon points="82,79 86,89 97,89 88,96 91,107 82,100 73,107 76,96 67,89 78,89" fill="#ffd43b" fill-opacity="0.7" stroke="#f08c00" stroke-width="2.2"/><polygon points="118,79 122,89 133,89 124,96 127,107 118,100 109,107 112,96 103,89 114,89" fill="#ffd43b" fill-opacity="0.7" stroke="#f08c00" stroke-width="2.2"/><path d="M94 94h12" stroke="#f08c00" stroke-width="3"/>',
  'sleep-mask': '<rect x="66" y="82" width="68" height="22" rx="11" fill="#b197fc" stroke="#7950f2" stroke-width="2.2"/><path d="M78 93q5 4 10 0M112 93q5 4 10 0" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
  'heart-glasses': '<path d="M82 105c-10-6-15-13-11-19c3-4 9-3 11 2c2-5 8-6 11-2c4 6-1 13-11 19z" fill="#ff6b9d" fill-opacity="0.65" stroke="#d6336c" stroke-width="2.2"/><path d="M118 105c-10-6-15-13-11-19c3-4 9-3 11 2c2-5 8-6 11-2c4 6-1 13-11 19z" fill="#ff6b9d" fill-opacity="0.65" stroke="#d6336c" stroke-width="2.2"/><path d="M94 93h12" stroke="#d6336c" stroke-width="3"/>',
  'heart-stickers': '<path d="M70 115c-5-3-7-7-5-10c1.5-2 4-1.5 5 1c1-2.5 3.5-3 5-1c2 3 0 7-5 10z" fill="#ff6b9d" stroke="#d6336c" stroke-width="1.2"/><path d="M130 115c-5-3-7-7-5-10c1.5-2 4-1.5 5 1c1-2.5 3.5-3 5-1c2 3 0 7-5 10z" fill="#ff6b9d" stroke="#d6336c" stroke-width="1.2"/>',
  'blush-stickers': '<polygon points="70,104 72,109 77,109 73,112 74.5,117 70,114 65.5,117 67,112 63,109 68,109" fill="#ffd43b" stroke="#f08c00" stroke-width="1.2"/><polygon points="130,104 132,109 137,109 133,112 134.5,117 130,114 125.5,117 127,112 123,109 128,109" fill="#ffd43b" stroke="#f08c00" stroke-width="1.2"/>',
  // Hat
  hat: '<path d="M76 62l24-42 24 42z" fill="#ff6b81" stroke="#c94058" stroke-width="2.5" stroke-linejoin="round"/><path d="M84 48h32" stroke="#ffe066" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="18" r="7" fill="#ffe066"/>',
  cap: '<path d="M70 62a30 24 0 0 1 60 0z" fill="#339af0" stroke="#1864ab" stroke-width="2.5"/><path d="M92 62h46a8 5 0 0 1-8 6H92z" fill="#228be6" stroke="#1864ab" stroke-width="2"/>',
  crown: '<path d="M72 62l7-30 21 17 21-17 7 30z" fill="#ffd43b" stroke="#d99a00" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="51" r="4" fill="#ff5d8f"/><circle cx="84" cy="53" r="3" fill="#4dabf7"/><circle cx="116" cy="53" r="3" fill="#4dabf7"/>',
  flower: '<g transform="translate(100 54)"><circle cx="0" cy="-10" r="8" fill="#ff9ebb"/><circle cx="10" cy="-3" r="8" fill="#ff9ebb"/><circle cx="6" cy="8" r="8" fill="#ff9ebb"/><circle cx="-6" cy="8" r="8" fill="#ff9ebb"/><circle cx="-10" cy="-3" r="8" fill="#ff9ebb"/><circle cx="0" cy="0" r="7" fill="#ffe066"/></g>',
  'bunny-ears': '<path d="M72 64q28-10 56 0" stroke="#ff85b3" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="82" cy="40" rx="8" ry="20" fill="#fff" stroke="#ff85b3" stroke-width="2.2" transform="rotate(-10 82 40)"/><ellipse cx="118" cy="40" rx="8" ry="20" fill="#fff" stroke="#ff85b3" stroke-width="2.2" transform="rotate(10 118 40)"/>',
  beret: '<ellipse cx="100" cy="56" rx="34" ry="14" fill="#ff595e" stroke="#c92a2a" stroke-width="2.5" transform="rotate(-8 100 56)"/><path d="M100 42q4-8 8-4" stroke="#c92a2a" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
  'chef-hat': '<rect x="74" y="48" width="52" height="16" rx="4" fill="#fff" stroke="#adb5bd" stroke-width="2"/><circle cx="82" cy="40" r="14" fill="#fff" stroke="#adb5bd" stroke-width="2"/><circle cx="100" cy="34" r="16" fill="#fff" stroke="#adb5bd" stroke-width="2"/><circle cx="118" cy="40" r="14" fill="#fff" stroke="#adb5bd" stroke-width="2"/>',
  halo: '<ellipse cx="100" cy="40" rx="28" ry="8" fill="none" stroke="#ffe066" stroke-width="5"/><ellipse cx="100" cy="40" rx="28" ry="8" fill="none" stroke="#fff9db" stroke-width="2"/>',
  'party-hat': '<polygon points="100,18 76,64 124,64" fill="#4dabf7" stroke="#1864ab" stroke-width="2.5" stroke-linejoin="round"/><circle cx="100" cy="42" r="4" fill="#ffe066"/><circle cx="90" cy="54" r="3.5" fill="#ff6b9d"/><circle cx="110" cy="54" r="3.5" fill="#51cf66"/><circle cx="100" cy="16" r="6" fill="#ff6b9d"/>',
  wizard: '<path d="M60 64h80l-12-8-28-42-28 42z" fill="#5f3dc4" stroke="#3b1d8f" stroke-width="2.5" stroke-linejoin="round"/><circle cx="100" cy="38" r="4.5" fill="#ffe066"/><circle cx="88" cy="50" r="2.8" fill="#ffe066"/><circle cx="112" cy="48" r="2.5" fill="#fff"/>',
  // Helmet (over head)
  astronaut: '<circle cx="100" cy="98" r="50" fill="#e7f5ff" fill-opacity="0.28" stroke="#74c0fc" stroke-width="4"/><path d="M66 76a38 38 0 0 1 26-20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.85"/><ellipse cx="100" cy="144" rx="34" ry="7" fill="#dee2e6" stroke="#adb5bd" stroke-width="2"/>',
  // Prop (beside the pet)
  balloon: '<path d="M168 92q-6 34-12 66" stroke="#adb5bd" stroke-width="2" fill="none"/><ellipse cx="168" cy="68" rx="18" ry="22" fill="#ff6b81" stroke="#c94058" stroke-width="2.2"/><ellipse cx="162" cy="60" rx="4" ry="6" fill="#fff" opacity="0.65" transform="rotate(-20 162 60)"/>',
  lollipop: '<path d="M166 138v42" stroke="#ced4da" stroke-width="4" stroke-linecap="round"/><circle cx="166" cy="122" r="16" fill="#ff6b9d" stroke="#d6336c" stroke-width="2"/><circle cx="166" cy="122" r="10" fill="none" stroke="#fff" stroke-width="3"/><circle cx="166" cy="122" r="4" fill="#ffe066"/>',
  book: '<rect x="148" y="142" width="34" height="40" rx="4" fill="#4dabf7" stroke="#1864ab" stroke-width="2"/><rect x="154" y="146" width="24" height="32" rx="2" fill="#fff"/><path d="M158 154h16M158 162h16M158 170h10" stroke="#adb5bd" stroke-width="2" stroke-linecap="round"/>',
  wand: '<path d="M150 174l22-56" stroke="#ff9ebb" stroke-width="5" stroke-linecap="round"/><polygon points="174,102 178,112 189,112 180,119 183,129 174,123 165,129 168,119 159,112 170,112" fill="#ffe066" stroke="#f08c00" stroke-width="2"/>',
  camera: '<rect x="146" y="148" width="38" height="28" rx="6" fill="#495057" stroke="#212529" stroke-width="2"/><rect x="156" y="142" width="14" height="6" rx="2" fill="#868e96"/><circle cx="165" cy="162" r="8" fill="#74c0fc" stroke="#fff" stroke-width="2"/><circle cx="177" cy="154" r="2.5" fill="#ffe066"/>',
  icecream: '<polygon points="154,152 178,152 166,184" fill="#f2b880" stroke="#c9823a" stroke-width="2" stroke-linejoin="round"/><circle cx="166" cy="145" r="13" fill="#ff9ebb" stroke="#d65a72" stroke-width="1.8"/><circle cx="166" cy="131" r="11" fill="#fff9db" stroke="#e9c46a" stroke-width="1.8"/><circle cx="166" cy="119" r="4" fill="#ff595e"/>',
  guitar: '<path d="M168 106v36" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/><ellipse cx="168" cy="162" rx="16" ry="20" fill="#ff922b" stroke="#d9480f" stroke-width="2.2"/><circle cx="168" cy="158" r="6" fill="#5c4033"/>',
  umbrella: '<path d="M34 114v58q0 8 8 8" stroke="#8a5a2b" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M10 116a24 22 0 0 1 48 0z" fill="#74c0fc" stroke="#339af0" stroke-width="2"/><path d="M22 116a12 22 0 0 1 24 0z" fill="#ffe066"/>',
  teddy: '<circle cx="164" cy="166" r="14" fill="#d99a5b" stroke="#8a5a2b" stroke-width="2"/><circle cx="154" cy="140" r="6" fill="#d99a5b" stroke="#8a5a2b" stroke-width="1.8"/><circle cx="174" cy="140" r="6" fill="#d99a5b" stroke="#8a5a2b" stroke-width="1.8"/><circle cx="164" cy="148" r="11" fill="#d99a5b" stroke="#8a5a2b" stroke-width="2"/><circle cx="160" cy="146" r="1.8" fill="#3b2f2f"/><circle cx="168" cy="146" r="1.8" fill="#3b2f2f"/><ellipse cx="164" cy="151" rx="4" ry="3" fill="#fff3d6"/>',
  trophy: '<rect x="152" y="176" width="28" height="8" rx="3" fill="#8a5a2b"/><rect x="162" y="164" width="8" height="12" fill="#ffd43b"/><path d="M150 134h32v14a16 16 0 0 1-32 0z" fill="#ffd43b" stroke="#d99a00" stroke-width="2"/><path d="M150 138c-8 0-8 12 0 12M182 138c8 0 8 12 0 12" fill="none" stroke="#d99a00" stroke-width="2.5"/>',
};

const LAYER_ORDER = ['body', 'neck', 'face', 'hat', 'prop'];

const characters = {
  dog: `
<ellipse cx="100" cy="160" rx="38" ry="28" fill="#f7c07b" stroke="#b57435" stroke-width="2.5"/>
<ellipse cx="100" cy="164" rx="22" ry="17" fill="#fff3d6"/>
<ellipse cx="72" cy="180" rx="11" ry="8" fill="#f7c07b" stroke="#b57435" stroke-width="2"/>
<ellipse cx="128" cy="180" rx="11" ry="8" fill="#f7c07b" stroke="#b57435" stroke-width="2"/>
<ellipse cx="60" cy="96" rx="15" ry="27" fill="#c9823a" stroke="#96591e" stroke-width="2.5" transform="rotate(10 60 96)"/>
<ellipse cx="140" cy="96" rx="15" ry="27" fill="#c9823a" stroke="#96591e" stroke-width="2.5" transform="rotate(-10 140 96)"/>
<circle cx="100" cy="98" r="41" fill="#f7c07b" stroke="#b57435" stroke-width="2.5"/>
<ellipse cx="100" cy="113" rx="16" ry="12" fill="#fff3d6"/>
<circle cx="84" cy="95" r="6.5" fill="#3b2f2f"/><circle cx="81.8" cy="92.5" r="2.3" fill="#fff"/><circle cx="86" cy="97.5" r="1.1" fill="#fff"/>
<circle cx="116" cy="95" r="6.5" fill="#3b2f2f"/><circle cx="113.8" cy="92.5" r="2.3" fill="#fff"/><circle cx="118" cy="97.5" r="1.1" fill="#fff"/>
<ellipse cx="72" cy="107" rx="7" ry="4" fill="#ff9ebb" opacity="0.65"/>
<ellipse cx="128" cy="107" rx="7" ry="4" fill="#ff9ebb" opacity="0.65"/>
<ellipse cx="100" cy="108" rx="6.5" ry="4.5" fill="#4a3728"/>
<path d="M91 116q4.5 6 9 0q4.5 6 9 0" stroke="#4a3728" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  'pond-turtle': `
<ellipse cx="58" cy="172" rx="14" ry="8.5" fill="#6b7462" stroke="#3d4438" stroke-width="2.2" transform="rotate(-18 58 172)"/>
<ellipse cx="142" cy="172" rx="14" ry="8.5" fill="#6b7462" stroke="#3d4438" stroke-width="2.2" transform="rotate(18 142 172)"/>
<ellipse cx="100" cy="154" rx="46" ry="30" fill="#5e422e" stroke="#382518" stroke-width="3"/>
<ellipse cx="100" cy="153" rx="39" ry="24" fill="#6e4e37"/>
<path d="M100 126V182M80 130Q72 154 80 179M120 130Q128 154 120 179" stroke="#ffe066" stroke-width="4.6" fill="none" stroke-linecap="round"/>
<ellipse cx="100" cy="100" rx="36" ry="33" fill="#6b7462" stroke="#3d4438" stroke-width="2.5"/>
<path d="M66 93Q73 91 77 96M65 103Q73 102 77 107M134 93Q127 91 123 96M135 103Q127 102 123 107" stroke="#ffe066" stroke-width="3.2" fill="none" stroke-linecap="round"/>
<circle cx="85" cy="95" r="6.5" fill="#232020"/><circle cx="82.8" cy="92.5" r="2.3" fill="#fff"/><circle cx="87" cy="97.5" r="1.1" fill="#fff"/>
<circle cx="115" cy="95" r="6.5" fill="#232020"/><circle cx="112.8" cy="92.5" r="2.3" fill="#fff"/><circle cx="117" cy="97.5" r="1.1" fill="#fff"/>
<ellipse cx="75" cy="108" rx="6.5" ry="3.8" fill="#ff9ebb" opacity="0.65"/>
<ellipse cx="125" cy="108" rx="6.5" ry="3.8" fill="#ff9ebb" opacity="0.65"/>
<path d="M91 112q9 8 18 0" stroke="#232020" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  tortoise: `
<rect x="58" y="156" width="19" height="24" rx="9" fill="#d9ad73" stroke="#8a5a2b" stroke-width="2.2"/>
<rect x="123" y="156" width="19" height="24" rx="9" fill="#d9ad73" stroke="#8a5a2b" stroke-width="2.2"/>
<path d="M50 164a50 44 0 0 1 100 0z" fill="#b87b3e" stroke="#6e4520" stroke-width="3"/>
<path d="M64 156a36 32 0 0 1 72 0z" fill="#d49a57"/>
<path d="M66 146h68M84 128l-8 32M116 128l8 32" stroke="#ffe3b3" stroke-width="2.4" fill="none" opacity="0.8"/>
<circle cx="100" cy="98" r="35" fill="#e6be85" stroke="#8a5a2b" stroke-width="2.5"/>
<circle cx="85" cy="95" r="6.5" fill="#3b2f2f"/><circle cx="82.8" cy="92.5" r="2.3" fill="#fff"/><circle cx="87" cy="97.5" r="1.1" fill="#fff"/>
<circle cx="115" cy="95" r="6.5" fill="#3b2f2f"/><circle cx="112.8" cy="92.5" r="2.3" fill="#fff"/><circle cx="117" cy="97.5" r="1.1" fill="#fff"/>
<ellipse cx="74" cy="107" rx="7" ry="4" fill="#ff9ebb" opacity="0.65"/>
<ellipse cx="126" cy="107" rx="7" ry="4" fill="#ff9ebb" opacity="0.65"/>
<path d="M91 112q9 7 18 0" stroke="#3b2f2f" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  rabbit: `
<ellipse cx="100" cy="162" rx="34" ry="26" fill="#ffffff" stroke="#d4b8c7" stroke-width="2.5"/>
<ellipse cx="100" cy="165" rx="20" ry="15" fill="#ffe6f0"/>
<ellipse cx="80" cy="48" rx="11" ry="28" fill="#ffffff" stroke="#d4b8c7" stroke-width="2.5" transform="rotate(-10 80 48)"/>
<ellipse cx="80" cy="50" rx="5.5" ry="19" fill="#ffb3cf" transform="rotate(-10 80 50)"/>
<ellipse cx="120" cy="48" rx="11" ry="28" fill="#ffffff" stroke="#d4b8c7" stroke-width="2.5" transform="rotate(10 120 48)"/>
<ellipse cx="120" cy="50" rx="5.5" ry="19" fill="#ffb3cf" transform="rotate(10 120 50)"/>
<circle cx="100" cy="100" r="39" fill="#ffffff" stroke="#d4b8c7" stroke-width="2.5"/>
<circle cx="85" cy="97" r="6.5" fill="#3b2f2f"/><circle cx="82.8" cy="94.5" r="2.3" fill="#fff"/><circle cx="87" cy="99.5" r="1.1" fill="#fff"/>
<circle cx="115" cy="97" r="6.5" fill="#3b2f2f"/><circle cx="112.8" cy="94.5" r="2.3" fill="#fff"/><circle cx="117" cy="99.5" r="1.1" fill="#fff"/>
<ellipse cx="73" cy="108" rx="7" ry="4" fill="#ff9ebb" opacity="0.7"/>
<ellipse cx="127" cy="108" rx="7" ry="4" fill="#ff9ebb" opacity="0.7"/>
<polygon points="100,106 96,102 104,102" fill="#ff75a0"/>
<path d="M92 113q4 5 8 0q4 5 8 0" stroke="#5c4033" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
  cat: `
<ellipse cx="100" cy="162" rx="35" ry="26" fill="#ffd199" stroke="#c98944" stroke-width="2.5"/>
<ellipse cx="100" cy="165" rx="20" ry="15" fill="#fff5e6"/>
<polygon points="64,84 70,50 94,70" fill="#ffd199" stroke="#c98944" stroke-width="2.5" stroke-linejoin="round"/>
<polygon points="70,79 73,58 88,71" fill="#ffb3cf"/>
<polygon points="136,84 130,50 106,70" fill="#ffd199" stroke="#c98944" stroke-width="2.5" stroke-linejoin="round"/>
<polygon points="130,79 127,58 112,71" fill="#ffb3cf"/>
<circle cx="100" cy="100" r="39" fill="#ffd199" stroke="#c98944" stroke-width="2.5"/>
<path d="M92 64v10M100 62v12M108 64v10" stroke="#d98e3b" stroke-width="3.5" stroke-linecap="round"/>
<circle cx="84" cy="97" r="6.5" fill="#3b2f2f"/><circle cx="81.8" cy="94.5" r="2.3" fill="#fff"/><circle cx="86" cy="99.5" r="1.1" fill="#fff"/>
<circle cx="116" cy="97" r="6.5" fill="#3b2f2f"/><circle cx="113.8" cy="94.5" r="2.3" fill="#fff"/><circle cx="118" cy="99.5" r="1.1" fill="#fff"/>
<ellipse cx="72" cy="107" rx="6.5" ry="3.8" fill="#ff9ebb" opacity="0.7"/>
<ellipse cx="128" cy="107" rx="6.5" ry="3.8" fill="#ff9ebb" opacity="0.7"/>
<path d="M56 102h14M58 110h12M130 102h14M130 110h12" stroke="#8a5a2b" stroke-width="2.2" stroke-linecap="round"/>
<polygon points="100,107 96,103 104,103" fill="#ff75a0"/>
<path d="M92 114q4 5 8 0q4 5 8 0" stroke="#5c4033" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
  elephant: `
<ellipse cx="100" cy="162" rx="40" ry="27" fill="#a8d1e7" stroke="#6897b5" stroke-width="2.5"/>
<ellipse cx="100" cy="166" rx="22" ry="15" fill="#e1f2fa"/>
<ellipse cx="52" cy="98" rx="22" ry="30" fill="#a8d1e7" stroke="#6897b5" stroke-width="2.5"/>
<ellipse cx="54" cy="100" rx="13" ry="20" fill="#ffc9de"/>
<ellipse cx="148" cy="98" rx="22" ry="30" fill="#a8d1e7" stroke="#6897b5" stroke-width="2.5"/>
<ellipse cx="146" cy="100" rx="13" ry="20" fill="#ffc9de"/>
<circle cx="100" cy="98" r="39" fill="#a8d1e7" stroke="#6897b5" stroke-width="2.5"/>
<circle cx="84" cy="94" r="6.5" fill="#2f2a2a"/><circle cx="81.8" cy="91.5" r="2.3" fill="#fff"/><circle cx="86" cy="96.5" r="1.1" fill="#fff"/>
<circle cx="116" cy="94" r="6.5" fill="#2f2a2a"/><circle cx="113.8" cy="91.5" r="2.3" fill="#fff"/><circle cx="118" cy="96.5" r="1.1" fill="#fff"/>
<ellipse cx="73" cy="106" rx="7" ry="4" fill="#ff9ebb" opacity="0.65"/>
<ellipse cx="127" cy="106" rx="7" ry="4" fill="#ff9ebb" opacity="0.65"/>
<path d="M100 104q2 22 14 22" stroke="#85b7d4" stroke-width="14" fill="none" stroke-linecap="round"/>
<path d="M100 104q2 22 14 22" stroke="#a8d1e7" stroke-width="10" fill="none" stroke-linecap="round"/>`,
  hippo: `
<ellipse cx="100" cy="162" rx="42" ry="27" fill="#c3aed6" stroke="#8568a3" stroke-width="2.5"/>
<ellipse cx="100" cy="166" rx="24" ry="15" fill="#ede4f5"/>
<circle cx="72" cy="68" r="11" fill="#c3aed6" stroke="#8568a3" stroke-width="2.2"/><circle cx="72" cy="68" r="5.5" fill="#ffb3cf"/>
<circle cx="128" cy="68" r="11" fill="#c3aed6" stroke="#8568a3" stroke-width="2.2"/><circle cx="128" cy="68" r="5.5" fill="#ffb3cf"/>
<circle cx="100" cy="94" r="36" fill="#c3aed6" stroke="#8568a3" stroke-width="2.5"/>
<ellipse cx="100" cy="112" rx="34" ry="22" fill="#d8c7e8" stroke="#8568a3" stroke-width="2.5"/>
<circle cx="84" cy="86" r="6" fill="#2f2a2a"/><circle cx="82" cy="83.8" r="2.1" fill="#fff"/>
<circle cx="116" cy="86" r="6" fill="#2f2a2a"/><circle cx="114" cy="83.8" r="2.1" fill="#fff"/>
<ellipse cx="88" cy="106" rx="4" ry="2.8" fill="#8568a3"/><ellipse cx="112" cy="106" rx="4" ry="2.8" fill="#8568a3"/>
<rect x="86" y="121" width="7" height="7" rx="2" fill="#fff" stroke="#8568a3" stroke-width="1.5"/>
<rect x="107" y="121" width="7" height="7" rx="2" fill="#fff" stroke="#8568a3" stroke-width="1.5"/>
<path d="M84 119q16 8 32 0" stroke="#5c4673" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
  giraffe: `
<rect x="82" y="126" width="36" height="58" rx="16" fill="#ffe066" stroke="#c99a1e" stroke-width="2.5"/>
<circle cx="92" cy="154" r="6" fill="#d98e3b"/><circle cx="110" cy="166" r="5" fill="#d98e3b"/>
<path d="M84 64l-6-18M116 64l6-18" stroke="#c99a1e" stroke-width="5" stroke-linecap="round"/>
<circle cx="78" cy="44" r="6.5" fill="#b56b2a"/><circle cx="122" cy="44" r="6.5" fill="#b56b2a"/>
<ellipse cx="62" cy="82" rx="13" ry="8" fill="#ffe066" stroke="#c99a1e" stroke-width="2.2" transform="rotate(-15 62 82)"/>
<ellipse cx="138" cy="82" rx="13" ry="8" fill="#ffe066" stroke="#c99a1e" stroke-width="2.2" transform="rotate(15 138 82)"/>
<ellipse cx="100" cy="98" rx="36" ry="38" fill="#ffe066" stroke="#c99a1e" stroke-width="2.5"/>
<circle cx="76" cy="76" r="6" fill="#d98e3b"/><circle cx="124" cy="78" r="5" fill="#d98e3b"/>
<ellipse cx="100" cy="116" rx="24" ry="15" fill="#fff3c4"/>
<circle cx="85" cy="94" r="6.5" fill="#3b2f2f"/><circle cx="82.8" cy="91.5" r="2.3" fill="#fff"/><circle cx="87" cy="96.5" r="1.1" fill="#fff"/>
<circle cx="115" cy="94" r="6.5" fill="#3b2f2f"/><circle cx="112.8" cy="91.5" r="2.3" fill="#fff"/><circle cx="117" cy="96.5" r="1.1" fill="#fff"/>
<ellipse cx="73" cy="105" rx="6.5" ry="3.8" fill="#ff9ebb" opacity="0.65"/>
<ellipse cx="127" cy="105" rx="6.5" ry="3.8" fill="#ff9ebb" opacity="0.65"/>
<path d="M91 116q9 7 18 0" stroke="#5c4033" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  panda: `
<ellipse cx="100" cy="162" rx="38" ry="27" fill="#ffffff" stroke="#3b3b3b" stroke-width="2.5"/>
<path d="M68 144q32 14 64 0v14q-32 14-64 0z" fill="#3b3b3b"/>
<circle cx="68" cy="68" r="14" fill="#3b3b3b"/><circle cx="132" cy="68" r="14" fill="#3b3b3b"/>
<circle cx="100" cy="99" r="40" fill="#ffffff" stroke="#3b3b3b" stroke-width="2.5"/>
<ellipse cx="82" cy="97" rx="13" ry="11" fill="#3b3b3b" transform="rotate(-18 82 97)"/>
<ellipse cx="118" cy="97" rx="13" ry="11" fill="#3b3b3b" transform="rotate(18 118 97)"/>
<circle cx="84" cy="96" r="4.8" fill="#1a1a1a"/><circle cx="82.5" cy="94.2" r="2" fill="#fff"/>
<circle cx="116" cy="96" r="4.8" fill="#1a1a1a"/><circle cx="114.5" cy="94.2" r="2" fill="#fff"/>
<ellipse cx="70" cy="110" rx="6.5" ry="3.8" fill="#ff9ebb" opacity="0.7"/>
<ellipse cx="130" cy="110" rx="6.5" ry="3.8" fill="#ff9ebb" opacity="0.7"/>
<ellipse cx="100" cy="108" rx="6" ry="4" fill="#3b3b3b"/>
<path d="M92 116q4 5 8 0q4 5 8 0" stroke="#3b3b3b" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
  penguin: `
<ellipse cx="60" cy="150" rx="13" ry="24" fill="#43577a" stroke="#2c3a54" stroke-width="2.2" transform="rotate(18 60 150)"/>
<ellipse cx="140" cy="150" rx="13" ry="24" fill="#43577a" stroke="#2c3a54" stroke-width="2.2" transform="rotate(-18 140 150)"/>
<ellipse cx="82" cy="184" rx="12" ry="6" fill="#ffa94d" stroke="#d97706" stroke-width="2"/>
<ellipse cx="118" cy="184" rx="12" ry="6" fill="#ffa94d" stroke="#d97706" stroke-width="2"/>
<ellipse cx="100" cy="134" rx="44" ry="52" fill="#43577a" stroke="#2c3a54" stroke-width="2.5"/>
<ellipse cx="100" cy="144" rx="31" ry="38" fill="#ffffff"/>
<circle cx="100" cy="96" r="38" fill="#43577a" stroke="#2c3a54" stroke-width="2.5"/>
<path d="M68 102a24 22 0 0 1 32-18a24 22 0 0 1 32 18a32 28 0 0 1-64 0z" fill="#ffffff"/>
<circle cx="84" cy="96" r="6.2" fill="#2f2a2a"/><circle cx="82" cy="93.8" r="2.2" fill="#fff"/>
<circle cx="116" cy="96" r="6.2" fill="#2f2a2a"/><circle cx="114" cy="93.8" r="2.2" fill="#fff"/>
<ellipse cx="73" cy="107" rx="6.5" ry="3.8" fill="#ff9ebb" opacity="0.7"/>
<ellipse cx="127" cy="107" rx="6.5" ry="3.8" fill="#ff9ebb" opacity="0.7"/>
<polygon points="100,112 91,103 109,103" fill="#ffa94d" stroke="#d97706" stroke-width="1.8" stroke-linejoin="round"/>`,
};

// Custom kawaii cartoon SVGs for words whose emoji are unclear or abstract.
const WORD_SVGS = {
  hit: `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" focusable="false"><rect width="80" height="80" rx="18" fill="#fff3d6"/><path d="M16 58l28-28" stroke="#c97b36" stroke-width="9" stroke-linecap="round"/><circle cx="54" cy="28" r="11" fill="#ff6b81" stroke="#c94058" stroke-width="2"/><circle cx="50.5" cy="26.5" r="1.8" fill="#fff"/><path d="M46 12l2 6M66 16l-5 4M70 35l-6-1" stroke="#ffa94d" stroke-width="3.5" stroke-linecap="round"/></svg>`,
  rug: `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" focusable="false"><rect width="80" height="80" rx="18" fill="#fff0f6"/><rect x="13" y="22" width="54" height="36" rx="8" fill="#ff8fa3" stroke="#d65a72" stroke-width="2"/><rect x="20" y="28" width="40" height="24" rx="5" fill="#ffe066"/><rect x="28" y="34" width="24" height="12" rx="4" fill="#8ce99a"/><path d="M8 26h4M8 35h4M8 44h4M8 53h4M68 26h4M68 35h4M68 44h4M68 53h4" stroke="#d65a72" stroke-width="3" stroke-linecap="round"/></svg>`,
  chin: `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" focusable="false"><rect width="80" height="80" rx="18" fill="#e7f5ff"/><circle cx="40" cy="36" r="23" fill="#ffe0c2" stroke="#c9956b" stroke-width="2"/><circle cx="32" cy="33" r="3" fill="#3b2f2f"/><circle cx="31" cy="32" r="1" fill="#fff"/><circle cx="48" cy="33" r="3" fill="#3b2f2f"/><circle cx="47" cy="32" r="1" fill="#fff"/><ellipse cx="26" cy="39" rx="3.5" ry="2" fill="#ff9ebb" opacity="0.7"/><ellipse cx="54" cy="39" rx="3.5" ry="2" fill="#ff9ebb" opacity="0.7"/><path d="M34 42q6 5 12 0" stroke="#3b2f2f" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M40 73v-11m-5 4l5-5 5 5" stroke="#ff5d8f" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  but: `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" focusable="false"><rect width="80" height="80" rx="18" fill="#eef6ff"/><path d="M16 52h24v-24h24" stroke="#4dabf7" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M55 20l9 8-9 8" stroke="#ff6b81" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="24" r="4" fill="#ffe066"/></svg>`,
  the: `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" focusable="false"><rect width="80" height="80" rx="18" fill="#fff3d6"/><rect x="12" y="18" width="56" height="44" rx="14" fill="#ff8a3d" stroke="#d96a1f" stroke-width="2.5"/><text x="40" y="47" font-size="22" font-weight="800" fill="#fff" text-anchor="middle" font-family="system-ui, sans-serif">the</text><circle cx="64" cy="18" r="5" fill="#ffe066"/></svg>`,
  is: `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" focusable="false"><rect width="80" height="80" rx="18" fill="#e6f7ed"/><circle cx="22" cy="40" r="11" fill="#69db7c" stroke="#2f9e44" stroke-width="2"/><circle cx="20" cy="38" r="1.5" fill="#2f2a2a"/><circle cx="25" cy="38" r="1.5" fill="#2f2a2a"/><path d="M36 36h10M36 44h10" stroke="#3b2f2f" stroke-width="4" stroke-linecap="round"/><circle cx="58" cy="40" r="11" fill="#ffe066" stroke="#d99a00" stroke-width="2"/><circle cx="55.5" cy="38" r="1.5" fill="#2f2a2a"/><circle cx="60.5" cy="38" r="1.5" fill="#2f2a2a"/></svg>`,
};

export function wordPictureElement(word, fallbackEmoji, attrs = {}) {
  const div = document.createElement('div');
  div.className = 'picture';
  for (const [k, v] of Object.entries(attrs)) div.setAttribute(k, v);
  if (WORD_SVGS[word]) div.innerHTML = WORD_SVGS[word];
  else div.textContent = fallbackEmoji ?? '';
  return div;
}

const ROLE_THEMES = {
  'game-rps': { bg: '#fff3bf', ring: '#fab005', badge: '<circle cx="162" cy="40" r="24" fill="#f08c00"/><text x="162" y="49" font-size="24" text-anchor="middle">✋</text>' },
  'game-slang': { bg: '#d8f5a2', ring: '#74b816', badge: '<circle cx="162" cy="40" r="24" fill="#5c940d"/><text x="162" y="49" font-size="22" text-anchor="middle">🎤</text>' },
  'game-idiom': { bg: '#ffdeeb', ring: '#e64980', badge: '<circle cx="162" cy="40" r="24" fill="#c2255c"/><text x="162" y="49" font-size="22" text-anchor="middle">💬</text>' },
  'game-alpha': { bg: '#d0ebff', ring: '#49c5e0', badge: '<circle cx="162" cy="40" r="24" fill="#1b5e75"/><text x="162" y="49" font-size="26" font-weight="800" fill="#ffffff" text-anchor="middle" font-family="system-ui, sans-serif">A</text>' },
  'game-memory': { bg: '#d3f9d8', ring: '#51cf66', badge: '<circle cx="162" cy="40" r="24" fill="#2b7a3d"/><polygon points="165,22 151,42 162,42 158,58 174,36 163,36" fill="#ffe066"/>' },
  'game-sentence': { bg: '#ffe8cc', ring: '#fd7e14', badge: '<circle cx="162" cy="40" r="24" fill="#d9480f"/><text x="162" y="49" font-size="22" text-anchor="middle">📝</text>' },
  'util-farmer': { bg: '#fff9db', ring: '#f59f00', badge: '<circle cx="162" cy="40" r="24" fill="#e67700"/><text x="162" y="49" font-size="22" text-anchor="middle">🌾</text>' },
  'util-fertilizer': { bg: '#ebfbee', ring: '#40c057', badge: '<circle cx="162" cy="40" r="24" fill="#2b8a3e"/><text x="162" y="48" font-size="20" font-weight="800" fill="#fff" text-anchor="middle" font-family="system-ui, sans-serif">+2</text>' },
  'util-mama': { bg: '#fff0f6', ring: '#ff6b9d', badge: '<circle cx="162" cy="40" r="24" fill="#d6336c"/><text x="162" y="49" font-size="22" text-anchor="middle">❤️</text>' },
  'util-time': { bg: '#e7f5ff', ring: '#339af0', badge: '<circle cx="162" cy="40" r="24" fill="#1864ab"/><text x="162" y="48" font-size="20" font-weight="800" fill="#fff" text-anchor="middle" font-family="system-ui, sans-serif">2x</text>' },
  'util-harvest': { bg: '#fff3bf', ring: '#fcc419', badge: '<circle cx="162" cy="40" r="24" fill="#e67700"/><rect x="148" y="34" width="28" height="16" rx="4" fill="#fff9db"/><circle cx="162" cy="32" r="5" fill="#ff6b6b"/>' },
  'util-water': { bg: '#e7f5ff', ring: '#339af0', badge: '<circle cx="162" cy="40" r="24" fill="#1864ab"/><path d="M162 24c7 9 11 14 11 18a11 11 0 0 1-22 0c0-4 4-9 11-18z" fill="#a5d8ff"/>' },
  'util-seed': { bg: '#f3d9fa', ring: '#ae3ec9', badge: '<circle cx="162" cy="40" r="24" fill="#862e9c"/><text x="162" y="49" font-size="22" text-anchor="middle">🎓</text>' },
};

const GARDEN_SCENES = {
  apple: `<defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c9f0ff"/><stop offset="100%" stop-color="#e9f7df"/></linearGradient></defs>
    <rect width="600" height="220" fill="url(#ga)"/>
    <circle class="sc-sun" cx="520" cy="42" r="24" fill="#ffe066" opacity="0.9"/>
    <g class="sc-cloud-1" fill="#ffffff" opacity="0.85"><ellipse cx="140" cy="40" rx="28" ry="12"/><ellipse cx="160" cy="36" rx="20" ry="11"/></g>
    <g class="sc-cloud-2" fill="#ffffff" opacity="0.82"><ellipse cx="430" cy="48" rx="26" ry="11"/><ellipse cx="448" cy="44" rx="16" ry="9"/></g>
    <path d="M0 165 Q150 130 300 160 T600 152 L600 220 L0 220 Z" fill="#b2f2bb"/>
    <path d="M0 185 Q200 158 400 182 T600 176 L600 220 L0 220 Z" fill="#8ce99a"/>
    <g class="sc-sway"><rect x="52" y="112" width="16" height="68" rx="6" fill="#a66b38"/><circle cx="60" cy="94" r="42" fill="#51cf66"/><circle cx="38" cy="104" r="26" fill="#40c057"/><circle cx="84" cy="106" r="24" fill="#69db7c"/><circle cx="48" cy="86" r="6" fill="#ff6b6b"/><circle cx="72" cy="96" r="6" fill="#ff6b6b"/><circle cx="56" cy="112" r="5.5" fill="#fa5252"/></g>
    <g class="sc-sway sc-delay"><rect x="530" y="116" width="16" height="64" rx="6" fill="#a66b38"/><circle cx="538" cy="98" r="40" fill="#51cf66"/><circle cx="516" cy="108" r="24" fill="#69db7c"/><circle cx="560" cy="108" r="24" fill="#40c057"/><circle cx="528" cy="92" r="6" fill="#ff6b6b"/><circle cx="550" cy="104" r="6" fill="#fa5252"/><circle cx="536" cy="116" r="5.5" fill="#ff6b6b"/></g>
    <g fill="#ffffff" opacity="0.9"><circle cx="130" cy="186" r="4"/><circle cx="136" cy="186" r="4"/><circle cx="133" cy="182" r="4"/><circle cx="133" cy="186" r="2.5" fill="#ffd43b"/><circle cx="470" cy="190" r="4"/><circle cx="476" cy="190" r="4"/><circle cx="473" cy="186" r="4"/><circle cx="473" cy="190" r="2.5" fill="#ffd43b"/></g>`,
  sakura: `<defs><linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffd6e7"/><stop offset="100%" stop-color="#fff0f6"/></linearGradient></defs>
    <rect width="600" height="220" fill="url(#gs)"/>
    <path d="M0 170 Q150 138 300 165 T600 158 L600 220 L0 220 Z" fill="#ffc9de"/>
    <path d="M0 190 Q210 166 420 188 T600 180 L600 220 L0 220 Z" fill="#ffb3d1"/>
    <g class="sc-sway"><path d="M0 80 Q46 92 86 72" stroke="#8d5524" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="28" cy="64" r="34" fill="#ff8fab"/><circle cx="66" cy="72" r="28" fill="#ffb3c6"/><circle cx="42" cy="92" r="24" fill="#ffa3bc"/><circle cx="96" cy="60" r="20" fill="#ffc2d4"/></g>
    <g class="sc-sway sc-delay"><path d="M600 84 Q550 96 512 74" stroke="#8d5524" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="572" cy="66" r="34" fill="#ff8fab"/><circle cx="534" cy="74" r="28" fill="#ffb3c6"/><circle cx="558" cy="94" r="24" fill="#ffa3bc"/><circle cx="504" cy="62" r="20" fill="#ffc2d4"/></g>
    <g class="sc-petal-1" fill="#ff8fab" opacity="0.85"><ellipse cx="145" cy="30" rx="7" ry="4" transform="rotate(-25 145 30)"/><ellipse cx="445" cy="24" rx="7" ry="4" transform="rotate(30 445 24)"/><ellipse cx="122" cy="80" rx="6" ry="3.5" transform="rotate(15 122 80)"/></g>
    <g class="sc-petal-2" fill="#ffa3bc" opacity="0.85"><ellipse cx="188" cy="20" rx="6" ry="3.5" transform="rotate(20 188 20)"/><ellipse cx="415" cy="36" rx="6" ry="3.5" transform="rotate(-18 415 36)"/><ellipse cx="480" cy="66" rx="7" ry="4" transform="rotate(-20 480 66)"/></g>
    <g><circle cx="76" cy="180" r="10" fill="#ff6b9d"/><circle cx="76" cy="180" r="4" fill="#fff3bf"/><circle cx="524" cy="182" r="10" fill="#ff6b9d"/><circle cx="524" cy="182" r="4" fill="#fff3bf"/></g>`,
  candy: `<defs><linearGradient id="gc" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f3d9fa"/><stop offset="100%" stop-color="#fff0f6"/></linearGradient></defs>
    <rect width="600" height="220" fill="url(#gc)"/>
    <g class="sc-cloud-1" fill="#ffffff" opacity="0.8"><ellipse cx="135" cy="42" rx="30" ry="13"/></g>
    <g class="sc-cloud-2" fill="#ffffff" opacity="0.8"><ellipse cx="465" cy="46" rx="32" ry="13"/></g>
    <path d="M0 168 Q150 138 300 164 T600 158 L600 220 L0 220 Z" fill="#e5dbff"/>
    <path d="M0 190 Q190 168 380 190 T600 180 L600 220 L0 220 Z" fill="#d0bfff"/>
    <g class="sc-lollipop"><rect x="56" y="102" width="8" height="86" rx="4" fill="#ffffff"/><circle cx="60" cy="84" r="30" fill="#ff6b9d"/><circle cx="60" cy="84" r="20" fill="none" stroke="#fff0f6" stroke-width="5"/><circle cx="60" cy="84" r="9" fill="#ffd43b"/></g>
    <g class="sc-lollipop sc-delay"><rect x="536" y="106" width="8" height="82" rx="4" fill="#ffffff"/><circle cx="540" cy="88" r="28" fill="#4dabf7"/><circle cx="540" cy="88" r="18" fill="none" stroke="#e7f5ff" stroke-width="5"/><circle cx="540" cy="88" r="8" fill="#ff9ebb"/></g>
    <g class="sc-sway"><rect x="112" y="138" width="6" height="48" rx="3" fill="#ffffff"/><circle cx="115" cy="128" r="16" fill="#63e6be"/><circle cx="115" cy="128" r="8" fill="#ffffff"/></g>
    <g class="sc-sway sc-delay"><rect x="484" y="142" width="6" height="44" rx="3" fill="#ffffff"/><circle cx="487" cy="132" r="16" fill="#ffa94d"/><circle cx="487" cy="132" r="8" fill="#fff9db"/></g>
    <g class="sc-float" opacity="0.85"><rect x="172" y="62" width="12" height="5" rx="2.5" fill="#ff6b6b" transform="rotate(25 172 62)"/><rect x="424" y="66" width="12" height="5" rx="2.5" fill="#ffd43b" transform="rotate(-20 424 66)"/><circle cx="152" cy="108" r="5" fill="#74c0fc"/><circle cx="448" cy="112" r="5" fill="#ff8fab"/></g>`,
  ocean: `<defs><linearGradient id="go" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a5d8ff"/><stop offset="100%" stop-color="#dff7ff"/></linearGradient></defs>
    <rect width="600" height="220" fill="url(#go)"/>
    <polygon points="100,0 165,0 120,220 40,220" fill="#ffffff" opacity="0.18"/>
    <polygon points="440,0 505,0 560,220 480,220" fill="#ffffff" opacity="0.18"/>
    <path d="M0 176 Q150 156 300 176 T600 172 L600 220 L0 220 Z" fill="#ffe8cc"/>
    <g class="sc-bubble-1" fill="none" stroke="#ffffff" stroke-width="2.5" opacity="0.8"><circle cx="88" cy="144" r="9"/><circle cx="112" cy="126" r="5"/><circle cx="496" cy="136" r="8"/></g>
    <g class="sc-bubble-2" fill="none" stroke="#ffffff" stroke-width="2.5" opacity="0.8"><circle cx="136" cy="152" r="7"/><circle cx="520" cy="142" r="11"/><circle cx="468" cy="156" r="5"/></g>
    <g class="sc-sway" stroke="#20c997" stroke-width="10" stroke-linecap="round" fill="none"><path d="M44 196 Q32 152 48 118"/><path d="M68 196 Q82 158 64 128"/></g>
    <g class="sc-sway sc-delay" stroke="#20c997" stroke-width="10" stroke-linecap="round" fill="none"><path d="M554 196 Q568 154 550 120"/><path d="M530 196 Q518 162 534 134"/></g>
    <g><circle cx="102" cy="172" r="18" fill="#ff8787"/><circle cx="86" cy="180" r="14" fill="#ffa8a8"/><circle cx="118" cy="182" r="14" fill="#ff6b6b"/></g>
    <g><circle cx="498" cy="174" r="18" fill="#ffa94d"/><circle cx="516" cy="182" r="14" fill="#ffc078"/><circle cx="482" cy="184" r="13" fill="#ff922b"/></g>
    <g class="sc-fish-r"><ellipse cx="140" cy="116" rx="14" ry="9" fill="#ffd43b"/><polygon points="126,116 116,108 116,124" fill="#fcc419"/><circle cx="146" cy="114" r="2" fill="#2f2519"/></g>
    <g class="sc-fish-l"><ellipse cx="460" cy="96" rx="14" ry="9" fill="#ff8fab"/><polygon points="474,96 484,88 484,104" fill="#ff6b9d"/><circle cx="454" cy="94" r="2" fill="#2f2519"/></g>`,
  space: `<defs><linearGradient id="gp" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#141d47"/><stop offset="100%" stop-color="#2b3a7d"/></linearGradient></defs>
    <rect width="600" height="220" fill="url(#gp)"/>
    <circle cx="96" cy="120" r="68" fill="#5c7cfa" opacity="0.16"/>
    <circle cx="508" cy="96" r="74" fill="#ae3ec9" opacity="0.18"/>
    <g class="sc-twinkle-1" fill="#fff3bf"><circle cx="48" cy="36" r="2.5"/><circle cx="186" cy="68" r="3"/><circle cx="468" cy="64" r="2.2"/><circle cx="134" cy="156" r="2.5"/><circle cx="556" cy="168" r="2.2"/></g>
    <g class="sc-twinkle-2" fill="#ffd43b"><circle cx="142" cy="28" r="2.2"/><circle cx="418" cy="34" r="2.5"/><circle cx="560" cy="40" r="3"/><circle cx="462" cy="154" r="2.5"/></g>
    <g class="sc-float"><ellipse cx="82" cy="98" rx="46" ry="12" fill="none" stroke="#ffd43b" stroke-width="5" transform="rotate(-18 82 98)"/><circle cx="82" cy="98" r="24" fill="#ff922b"/><circle cx="74" cy="90" r="6" fill="#ffc078" opacity="0.6"/></g>
    <g class="sc-float sc-delay"><circle cx="516" cy="78" r="24" fill="#ffe066"/><circle cx="526" cy="72" r="21" fill="#1e2a5e"/></g>
    <g class="sc-rocket"><g transform="translate(490, 144) rotate(-25)"><path d="M18 0 C26 10 26 24 22 32 L14 32 C10 24 10 10 18 0 Z" fill="#ffffff"/><circle cx="18" cy="14" r="4.5" fill="#74c0fc"/><polygon points="12,24 4,34 14,32" fill="#ff6b6b"/><polygon points="24,24 32,34 22,32" fill="#ff6b6b"/><polygon points="15,32 18,42 21,32" fill="#ffd43b"/></g></g>`,
};

export function pondTurtleIconElement() {
  const span = document.createElement('span');
  span.className = 'tab-icon';
  span.setAttribute('aria-hidden', 'true');
  span.setAttribute('data-pet-icon', 'pond-turtle');
  span.innerHTML = `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" focusable="false">
    <ellipse cx="11" cy="17" rx="4.2" ry="2.6" fill="#6b7462" stroke="#3d4438" stroke-width="1.2" transform="rotate(-25 11 17)"/>
    <ellipse cx="29" cy="17" rx="4.2" ry="2.6" fill="#6b7462" stroke="#3d4438" stroke-width="1.2" transform="rotate(25 29 17)"/>
    <ellipse cx="12" cy="30" rx="4" ry="2.5" fill="#6b7462" stroke="#3d4438" stroke-width="1.2" transform="rotate(25 12 30)"/>
    <ellipse cx="28" cy="30" rx="4" ry="2.5" fill="#6b7462" stroke="#3d4438" stroke-width="1.2" transform="rotate(-25 28 30)"/>
    <circle cx="20" cy="9" r="5" fill="#6b7462" stroke="#3d4438" stroke-width="1.2"/>
    <path d="M16 8.5l2 1.5M24 8.5l-2 1.5" stroke="#ffe066" stroke-width="1.3" stroke-linecap="round"/>
    <circle cx="18.2" cy="7.5" r="1" fill="#232020"/><circle cx="21.8" cy="7.5" r="1" fill="#232020"/>
    <ellipse cx="20" cy="24" rx="10.5" ry="12" fill="#5e422e" stroke="#382518" stroke-width="1.6"/>
    <path d="M20 13V35M14.5 15Q12.2 24 14.5 33M25.5 15Q27.8 24 25.5 33" stroke="#ffe066" stroke-width="2.1" fill="none" stroke-linecap="round"/>
  </svg>`;
  return span;
}

export function gardenSceneElement(themeId) {
  const div = document.createElement('div');
  div.className = 'garden-scene';
  div.setAttribute('data-testid', 'garden-scene');
  div.setAttribute('data-theme', themeId);
  div.setAttribute('aria-hidden', 'true');
  div.innerHTML = `<svg viewBox="0 0 600 220" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" focusable="false">${GARDEN_SCENES[themeId] ?? GARDEN_SCENES.apple}</svg>`;
  return div;
}

export function giftBoxElement(ready = false) {
  const div = document.createElement('div');
  div.className = ready ? 'streak-gift-box gift-ready' : 'streak-gift-box gift-wiggle';
  div.setAttribute('data-testid', 'streak-gift');
  div.setAttribute('role', 'img');
  div.setAttribute('aria-label', ready ? '第 7 天大禮物盒（可領取）' : '第 7 天大禮物盒（連續 7 天解鎖）');
  div.innerHTML = `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" focusable="false">
    <path d="M40 24 C30 10, 14 14, 18 24 C21 30, 34 28, 40 26 Z" fill="#ffd43b" stroke="#c92a2a" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M40 24 C50 10, 66 14, 62 24 C59 30, 46 28, 40 26 Z" fill="#ffd43b" stroke="#c92a2a" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="40" cy="24" r="5" fill="#fff3bf" stroke="#c92a2a" stroke-width="2.5"/>
    <rect x="10" y="26" width="60" height="14" rx="5" fill="#ff6b6b" stroke="#c92a2a" stroke-width="2.5"/>
    <rect x="14" y="40" width="52" height="32" rx="6" fill="#fa5252" stroke="#c92a2a" stroke-width="2.5"/>
    <rect x="34" y="26" width="12" height="46" fill="#ffd43b"/>
    <rect x="14" y="51" width="52" height="9" fill="#ffd43b"/>
    <rect x="18" y="30" width="12" height="4" rx="2" fill="#ffa8a8" opacity="0.8"/>
    <circle cx="23" cy="46" r="2.2" fill="#fff3bf"/>
    <circle cx="57" cy="46" r="2.2" fill="#fff3bf"/>
    <circle cx="23" cy="65" r="2.2" fill="#fff3bf"/>
    <circle cx="57" cy="65" r="2.2" fill="#fff3bf"/>
  </svg>`;
  return div;
}

export function chestElement(opened = false) {
  const div = document.createElement('div');
  div.className = opened ? 'chest-art opened' : 'chest-art';
  div.setAttribute('aria-hidden', 'true');
  div.innerHTML = opened
    ? `<svg viewBox="0 0 80 70" xmlns="http://www.w3.org/2000/svg" focusable="false"><rect x="10" y="30" width="60" height="32" rx="6" fill="#d97706" stroke="#92400e" stroke-width="3"/><path d="M8 30l8-20h48l8 20z" fill="#fbbf24" stroke="#92400e" stroke-width="3" stroke-linejoin="round"/><rect x="16" y="32" width="48" height="12" fill="#fef08a"/><circle cx="40" cy="46" r="6" fill="#fde047" stroke="#92400e" stroke-width="2"/></svg>`
    : `<svg viewBox="0 0 80 70" xmlns="http://www.w3.org/2000/svg" focusable="false"><rect x="10" y="24" width="60" height="38" rx="6" fill="#d97706" stroke="#92400e" stroke-width="3"/><rect x="10" y="36" width="60" height="6" fill="#fbbf24"/><rect x="33" y="33" width="14" height="14" rx="3" fill="#fef08a" stroke="#92400e" stroke-width="2.5"/><circle cx="40" cy="40" r="2.5" fill="#92400e"/></svg>`;
  return div;
}

export function shopPetElement(roleId, characterId, label) {
  const div = document.createElement('div');
  div.className = 'shop-turtle-art';
  div.setAttribute('role', 'img');
  div.setAttribute('aria-label', label);
  const theme = ROLE_THEMES[roleId] ?? ROLE_THEMES['game-alpha'];
  const charSvg = characters[characterId] ?? characters.dog;
  div.innerHTML = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" focusable="false"><rect width="200" height="200" rx="36" fill="${theme.bg}" stroke="${theme.ring}" stroke-width="6"/>${charSvg}${theme.badge}</svg>`;
  return div;
}

// label: spoken description for screen readers (and tests).
export function mascotElement({ character = { id: 'dog', name: '小狗' }, name = '', costumes = [], background }) {
  const div = document.createElement('div');
  div.className = 'mascot';
  div.setAttribute('role', 'img');
  const who = name ? `${name}（${character.name}）` : character.name;
  const costumeDesc = costumes.length ? `穿著${costumes.map((c) => c.name).join('、')}` : '沒有造型';
  div.setAttribute('aria-label', `${who}，${costumeDesc}，背景${background.name}`);
  const ordered = [...costumes].sort((a, b) => LAYER_ORDER.indexOf(a.category) - LAYER_ORDER.indexOf(b.category));
  const backSvg = ordered.map((c) => backCostumes[c.id] ?? '').join('');
  const frontSvg = ordered
    .filter((c) => c.id !== 'astronaut')
    .map((c) => frontCostumes[c.id] ?? '')
    .join('');
  const helmetSvg = ordered.some((c) => c.id === 'astronaut') ? frontCostumes.astronaut : '';
  div.innerHTML = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" focusable="false">${backgrounds[background.id] ?? backgrounds.meadow}${backSvg}${characters[character.id] ?? characters.dog}${frontSvg}${helmetSvg}</svg>`;
  return div;
}
