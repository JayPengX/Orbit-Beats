// A song's title, from its number: two words that go together (霓虹夜行, Neon Drive), or now and then a whole phrase
// (別說晚安, Don't Say Goodnight). Over three thousand in all, each [zh, en]. The same number is the same title for good:
// the songs people kept are known by theirs.
//
//   titleOf(seed) -> [zh, en]     titleAt(seed) -> which of them it is (two songs with one title have one)
//
// Numbers from FRESH up (songs made from 2026-12-29, lib/radio.mjs newSeed) draw from more words as
// well (Jay 12-28: "make more orbit beats music cover and music name"); every number under it keeps
// the title it always had.

const FIRST = [
  ['霓虹', 'Neon'], ['午夜', 'Midnight'], ['潮汐', 'Tidal'], ['微光', 'Glow'], ['星塵', 'Stardust'], ['熱浪', 'Heatwave'], ['晨霧', 'Morning'], ['雨季', 'Rainy'],
  ['海風', 'Sea'], ['黃昏', 'Golden'], ['冷焰', 'Cold'], ['銀河', 'Galaxy'], ['街角', 'Corner'], ['迴旋', 'Spiral'], ['心跳', 'Heart'], ['低語', 'Whisper'],
  ['遠方', 'Faraway'], ['電光', 'Electric'], ['月色', 'Moonlit'], ['沙漠', 'Desert'], ['夏日', 'Summer'], ['冬夜', 'Winter'], ['琥珀', 'Amber'], ['紫色', 'Violet'],
  ['玻璃', 'Glass'], ['天鵝絨', 'Velvet'], ['絲綢', 'Silk'], ['鉻金', 'Chrome'], ['極光', 'Aurora'], ['彗星', 'Comet'], ['城市', 'City'], ['屋頂', 'Rooftop'],
  ['地鐵', 'Subway'], ['高速', 'Highway'], ['港口', 'Harbor'], ['島嶼', 'Island'], ['森林', 'Forest'], ['野火', 'Wildfire'], ['寂靜', 'Silent'], ['無重力', 'Weightless'],
  ['秘密', 'Hidden'], ['失眠', 'Sleepless'], ['甜蜜', 'Sugar'], ['蜜桃', 'Peach'], ['檸檬', 'Lemon'], ['薄荷', 'Mint'], ['咖啡', 'Coffee'], ['日落', 'Sunset'],
  ['破曉', 'Daybreak'], ['光速', 'Lightspeed'], ['磁浮', 'Magnetic'], ['數位', 'Digital'], ['類比', 'Analog'], ['復古', 'Retro'], ['永恆', 'Forever'], ['最後', 'Last']
];
const THEN = [
  ['夜行', 'Drive'], ['漂流', 'Drift'], ['飛行', 'Flight'], ['狂想', 'Dream'], ['節拍', 'Groove'], ['之歌', 'Song'], ['派對', 'Party'], ['邊境', 'Border'],
  ['旅程', 'Journey'], ['迷宮', 'Maze'], ['訊號', 'Signal'], ['脈搏', 'Pulse'], ['花火', 'Sparks'], ['引擎', 'Engine'], ['浪潮', 'Waves'], ['序曲', 'Prelude'],
  ['回聲', 'Echo'], ['奔跑', 'Run'], ['慢舞', 'Sway'], ['密語', 'Secrets'], ['電台', 'Radio'], ['來信', 'Letters'], ['禮物', 'Gift'], ['天空', 'Sky'],
  ['燈塔', 'Lighthouse'], ['公路', 'Road'], ['碎片', 'Pieces'], ['倒影', 'Mirror'], ['花園', 'Garden'], ['宇宙', 'Cosmos'], ['列車', 'Express'], ['漫步', 'Stroll'],
  ['戀曲', 'Romance'], ['藍調', 'Blues'], ['煙火', 'Fireworks'], ['熱線', 'Hotline'], ['日記', 'Diary'], ['明信片', 'Postcard'], ['樂園', 'Paradise'], ['之心', 'Heart'],
  ['軌道', 'Orbit'], ['風暴', 'Storm'], ['雨滴', 'Raindrops'], ['氣泡', 'Bubbles'], ['霓光', 'Lights'], ['舞池', 'Dancefloor'], ['時差', 'Jetlag'], ['盡頭', 'Horizon'],
  ['頻率', 'Frequency'], ['迴路', 'Circuit'], ['幻影', 'Mirage'], ['輪廓', 'Silhouette'], ['溫度', 'Fever'], ['速度', 'Velocity'], ['季節', 'Season'], ['約定', 'Promise']
];
const WHOLE = [
  ['別說晚安', "Don't Say Goodnight"], ['再一次就好', 'Just One More'], ['今晚不回家', 'Not Going Home'], ['把燈關掉', 'Lights Off'], ['等你下班', 'After Your Shift'],
  ['三點半的雨', '3:30 Rain'], ['不要停', "Don't Stop"], ['最後一班車', 'Last Train'], ['想你的時候', 'When I Miss You'], ['夏天還沒走', 'Summer Stays'],
  ['走路回家', 'Walking Home'], ['窗外的海', 'Sea Outside'], ['慢慢來', 'Take It Slow'], ['晚風吹過', 'Evening Breeze'], ['你的名字', 'Your Name'],
  ['留一盞燈', 'Leave a Light On'], ['我們的歌', 'Our Song'], ['起飛前', 'Before Takeoff'], ['天亮以前', 'Before Dawn'], ['一起跳舞', 'Dance With Me'],
  ['城市睡了', 'City Asleep'], ['沒有地圖', 'No Map'], ['十七歲', 'Seventeen'], ['星期五', 'Friday'], ['星期天早上', 'Sunday Morning'],
  ['冰淇淋融化', 'Melting Ice Cream'], ['打開收音機', 'Turn the Radio On'], ['在路上', 'On the Road'], ['兩個人', 'Just Us Two'], ['不想長大', 'Never Grow Up'],
  ['跟著節奏', 'Follow the Beat'], ['好天氣', 'Good Weather'], ['像風一樣', 'Like the Wind'], ['往南開', 'Driving South'], ['月亮代班', 'Moon on Duty'],
  ['迷路也好', 'Lost Is Fine'], ['第一千次', 'The Thousandth Time'], ['我在這裡', "I'm Right Here"], ['雨停了', 'Rain Stopped'], ['回到原點', 'Back to Start'],
  ['你先睡', 'You Sleep First'], ['偷偷喜歡', 'Secret Crush'], ['頂樓的風', 'Rooftop Wind'], ['熱帶低壓', 'Tropical Low'], ['加速前進', 'Full Speed'],
  ['一路順風', 'Safe Travels'], ['半夜的麵', 'Midnight Noodles'], ['時間暫停', 'Time Stands Still'], ['重新開始', 'Start Over'], ['夢的另一邊', 'Other Side of a Dream']
];

// (More words, for numbers from FRESH up only.)
export const FRESH = 4e9;
const FIRST_MORE = [
  ['薰衣草', 'Lavender'], ['焦糖', 'Caramel'], ['海鹽', 'Sea Salt'], ['柑橘', 'Citrus'], ['珊瑚', 'Coral'], ['青苔', 'Moss'], ['霜降', 'Frost'], ['暖陽', 'Warm Sun'],
  ['白晝', 'Daylight'], ['深海', 'Deep Sea'], ['山嵐', 'Mountain Mist'], ['稻浪', 'Rice Field'], ['夜市', 'Night Market'], ['騎樓', 'Arcade'], ['巷口', 'Alley'], ['捷運', 'Metro'],
  ['便利店', 'Corner Store'], ['海岸線', 'Coastline'], ['北極', 'Arctic'], ['赤道', 'Equator'], ['火山', 'Volcano'], ['雷雨', 'Thunder'], ['晴朗', 'Sunny'], ['流星', 'Meteor'],
  ['紙飛機', 'Paper Plane'], ['腳踏車', 'Bicycle'], ['卡帶', 'Cassette'], ['霓虹燈', 'Neon Sign'], ['藍莓', 'Blueberry'], ['西瓜', 'Watermelon'], ['可樂', 'Cola'], ['汽水', 'Soda'],
  ['橘子', 'Tangerine'], ['奶茶', 'Milk Tea'], ['綠洲', 'Oasis'], ['迷幻', 'Psychedelic'], ['慢速', 'Slow'], ['無線', 'Wireless'], ['量子', 'Quantum'], ['透明', 'Clear']
];
const THEN_MORE = [
  ['散步', 'Walk'], ['假期', 'Holiday'], ['週末', 'Weekend'], ['宵夜', 'Late Snack'], ['車窗', 'Window'], ['耳機', 'Headphones'], ['唱盤', 'Turntable'], ['合唱', 'Chorus'],
  ['節奏', 'Rhythm'], ['心情', 'Mood'], ['方向', 'Direction'], ['入口', 'Entrance'], ['出口', 'Exit'], ['轉角', 'Turn'], ['蟬聲', 'Cicadas'], ['晨光', 'Dawn'],
  ['雲層', 'Clouds'], ['潮聲', 'Tides'], ['火花', 'Spark'], ['光圈', 'Halo'], ['漣漪', 'Ripples'], ['旋律', 'Melody'], ['夜曲', 'Nocturne'], ['冒險', 'Adventure'],
  ['捷徑', 'Shortcut'], ['燈火', 'Lanterns'], ['星座', 'Constellation'], ['海灣', 'Bay'], ['小島', 'Isle'], ['高架', 'Overpass'], ['月台', 'Platform'], ['跑道', 'Runway'],
  ['留聲機', 'Gramophone'], ['調頻', 'FM'], ['暗號', 'Code'], ['密室', 'Hideout'], ['夢遊', 'Sleepwalk'], ['倒數', 'Countdown'], ['重播', 'Replay'], ['終點', 'Finish Line']
];
const WHOLE_MORE = [
  ['下雨天不出門', 'Staying In on Rainy Days'], ['再聽一遍', 'Play It Again'], ['騎車去海邊', 'Biking to the Sea'], ['凌晨四點', '4 AM'], ['放學以後', 'After School'],
  ['夏天的尾巴', 'End of Summer'], ['一個人的旅行', 'Travelling Alone'], ['頂樓看星星', 'Stars from the Roof'], ['路燈下', 'Under the Streetlight'], ['沒電的手機', 'Dead Phone'],
  ['剛好遇見你', 'Just Met You'], ['不睡也沒關係', 'Fine Without Sleep'], ['今天也辛苦了', 'Long Day Done'], ['把音量開大', 'Turn It Up'], ['海邊的便利店', 'Seaside Corner Store'],
  ['慢車往南', 'Slow Train South'], ['晚安城市', 'Goodnight City'], ['第一場雪', 'First Snow'], ['跳上公車', 'Jump on the Bus'], ['陽台的花', 'Balcony Flowers'],
  ['等紅燈', 'Waiting at the Light'], ['手寫的信', 'Handwritten Letter'], ['日出前出發', 'Leave Before Sunrise'], ['熱可可', 'Hot Cocoa'], ['小小的勇氣', 'A Little Courage'],
  ['風往哪裡吹', 'Where the Wind Blows'], ['還沒說再見', 'Not Goodbye Yet'], ['明天見', 'See You Tomorrow'], ['跑起來', 'Start Running'], ['亮晶晶', 'Sparkling']
];
const F2 = [...FIRST, ...FIRST_MORE], T2 = [...THEN, ...THEN_MORE], W2 = [...WHOLE, ...WHOLE_MORE];

// (The number is mixed first, so neighbouring ones don't share a word.)
function drawn(seed) {
  let x = Math.imul((seed >>> 0) ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  x = (x ^ (x >>> 16)) >>> 0;
  if (!(seed >= FRESH)) return x % 7 === 0 ? [Math.floor(x / 7) % WHOLE.length] : [(x >>> 3) % FIRST.length, (x >>> 11) % THEN.length];
  // (A fresh number: the words marked as from the larger lists, so its name is never an old one's by chance of index.)
  // (Its words' places in the larger lists; one that the old lists have too is named as an old one is,
  // so two songs with one title still have one, whichever range they're from.)
  if (x % 6 === 0) {
    const k = Math.floor(x / 6) % W2.length;
    return [k < WHOLE.length ? k : `w${k}`];
  }
  const a = (x >>> 3) % F2.length, b = (x >>> 11) % T2.length;
  return a < FIRST.length && b < THEN.length ? [a, b] : [`f${a}`, `t${b}`];
}
export const titleAt = seed => drawn(seed).join('.');
export function titleOf(seed) {
  const [a, b] = drawn(seed);
  if (typeof a === 'string') {
    const k = +a.slice(1);
    if (b == null) return W2[k];
    const f = F2[k], t = T2[+String(b).slice(1)];
    return [f[0] + t[0], `${f[1]} ${t[1]}`];
  }
  return b == null ? WHOLE[a] : [FIRST[a][0] + THEN[b][0], `${FIRST[a][1]} ${THEN[b][1]}`];
}
