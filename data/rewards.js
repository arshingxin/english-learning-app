// Costumes and backgrounds unlock when total stars reach their cost; stars are never spent.
export const DAILY_STARS = 3;

export const CHARACTERS = [
  { id: 'dog', name: '小狗', cost: 0 },
  { id: 'pond-turtle', name: '澤龜', cost: 0 },
  { id: 'tortoise', name: '陸龜', cost: 0 },
  { id: 'rabbit', name: '小兔子', cost: 0 },
  { id: 'cat', name: '小貓咪', cost: 0 },
  { id: 'elephant', name: '小大象', cost: 0 },
  { id: 'hippo', name: '小河馬', cost: 0 },
  { id: 'giraffe', name: '長頸鹿', cost: 0 },
  { id: 'panda', name: '小熊貓', cost: 0 },
  { id: 'penguin', name: '小企鵝', cost: 0 },
];

export const COSTUME_CATEGORIES = [
  {
    id: 'hat',
    name: '🎩 帽子',
    items: [
      { id: 'hat', name: '小帽子', cost: 3 },
      { id: 'cap', name: '鴨舌帽', cost: 7 },
      { id: 'crown', name: '小皇冠', cost: 14 },
      { id: 'flower', name: '小花朵', cost: 18 },
      { id: 'bunny-ears', name: '兔耳朵髮箍', cost: 24 },
      { id: 'beret', name: '畫家帽', cost: 30 },
      { id: 'chef-hat', name: '廚師帽', cost: 42 },
      { id: 'halo', name: '小天使環', cost: 60 },
      { id: 'party-hat', name: '派對帽', cost: 90 },
      { id: 'wizard', name: '魔法師帽', cost: 130 },
    ],
  },
  {
    id: 'face',
    name: '👓 眼鏡與臉飾',
    items: [
      { id: 'cat-whiskers', name: '小貓鬍鬚', cost: 4 },
      { id: 'round-glasses', name: '圓框眼鏡', cost: 10 },
      { id: 'rainbow-cheeks', name: '彩虹臉頰', cost: 15 },
      { id: 'glasses', name: '太陽眼鏡', cost: 25 },
      { id: 'monocle', name: '單片眼鏡', cost: 35 },
      { id: 'star-glasses', name: '星星眼鏡', cost: 50 },
      { id: 'sleep-mask', name: '可愛眼罩', cost: 65 },
      { id: 'heart-glasses', name: '愛心眼鏡', cost: 75 },
      { id: 'heart-stickers', name: '愛心貼紙', cost: 95 },
      { id: 'blush-stickers', name: '星星貼紙', cost: 110 },
    ],
  },
  {
    id: 'neck',
    name: '🧣 頸飾',
    items: [
      { id: 'bandana', name: '三角領巾', cost: 6 },
      { id: 'scarf', name: '紅圍巾', cost: 8 },
      { id: 'bell', name: '小鈴鐺', cost: 16 },
      { id: 'tie', name: '小領帶', cost: 28 },
      { id: 'bow', name: '蝴蝶結', cost: 45 },
      { id: 'flower-lei', name: '花環項鍊', cost: 55 },
      { id: 'medal', name: '金牌獎章', cost: 70 },
      { id: 'star-necklace', name: '星星項鍊', cost: 85 },
      { id: 'pearl', name: '珍珠項鍊', cost: 120 },
      { id: 'emerald-pendant', name: '寶石項鍊', cost: 140 },
    ],
  },
  {
    id: 'body',
    name: '🎒 身上裝備',
    items: [
      { id: 'raincoat', name: '小雨衣', cost: 12 },
      { id: 'backpack', name: '小書包', cost: 22 },
      { id: 'vest', name: '小背心', cost: 26 },
      { id: 'wings', name: '小翅膀', cost: 40 },
      { id: 'apron', name: '小圍裙', cost: 55 },
      { id: 'fairy-wings', name: '蝴蝶翅膀', cost: 65 },
      { id: 'cape', name: '小披風', cost: 80 },
      { id: 'sweater', name: '條紋毛衣', cost: 105 },
      { id: 'knight-armor', name: '騎士盔甲', cost: 160 },
      { id: 'astronaut', name: '太空頭盔', cost: 200 },
    ],
  },
  {
    id: 'prop',
    name: '🎈 身邊小物',
    items: [
      { id: 'balloon', name: '紅氣球', cost: 5 },
      { id: 'lollipop', name: '棒棒糖', cost: 9 },
      { id: 'book', name: '故事書', cost: 18 },
      { id: 'wand', name: '魔法棒', cost: 35 },
      { id: 'camera', name: '小相機', cost: 48 },
      { id: 'icecream', name: '冰淇淋', cost: 65 },
      { id: 'guitar', name: '小吉他', cost: 78 },
      { id: 'umbrella', name: '小雨傘', cost: 95 },
      { id: 'teddy', name: '泰迪熊', cost: 115 },
      { id: 'trophy', name: '冠軍獎盃', cost: 150 },
    ],
  },
];

export const COSTUMES = COSTUME_CATEGORIES.flatMap((cat) => cat.items.map((item) => ({ ...item, category: cat.id })));

export const BACKGROUNDS = [
  { id: 'meadow', name: '草地', cost: 0 },
  { id: 'night', name: '星空', cost: 6 },
  { id: 'beach', name: '海邊', cost: 12 },
  { id: 'sakura', name: '櫻花公園', cost: 20 },
  { id: 'forest', name: '森林', cost: 30 },
  { id: 'candy', name: '糖果屋', cost: 45 },
  { id: 'pond', name: '池塘', cost: 60 },
  { id: 'snow', name: '雪地', cost: 80 },
  { id: 'rainbow', name: '彩虹山坡', cost: 100 },
  { id: 'castle', name: '夢幻城堡', cost: 130 },
  { id: 'space', name: '外太空', cost: 160 },
  { id: 'underwater', name: '海底世界', cost: 190 },
];

// Extra milestone stickers earned along the 40-day journey (beyond the 12 unit stickers).
export const BONUS_STICKERS = [
  { id: 'days-3', emoji: '🌱', name: '小小發芽貼紙', check: (p) => p.completed.length >= 3 },
  { id: 'streak-3', emoji: '🔥', name: '連續 3 天貼紙', check: (p) => p.streak.count >= 3 },
  { id: 'stars-15', emoji: '🌟', name: '閃亮星星貼紙', check: (p, stars) => stars >= 15 },
  { id: 'days-10', emoji: '🎈', name: '十天探險貼紙', check: (p) => p.completed.length >= 10 },
  { id: 'streak-7', emoji: '⚡', name: '超級連續貼紙', check: (p) => p.streak.count >= 7 },
  { id: 'stars-50', emoji: '💎', name: '鑽石星星貼紙', check: (p, stars) => stars >= 50 },
  { id: 'days-20', emoji: '🚀', name: '完成一半貼紙', check: (p) => p.completed.length >= 20 },
  { id: 'stars-100', emoji: '👑', name: '百星王者貼紙', check: (p, stars) => stars >= 100 },
  { id: 'days-30', emoji: '🦄', name: '衝刺達人貼紙', check: (p) => p.completed.length >= 30 },
  { id: 'days-40', emoji: '🎓', name: '40 天畢業貼紙', check: (p) => p.completed.length >= 40 },
];
