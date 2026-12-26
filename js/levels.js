'use strict';
// Кварталы Серогорска. floor: 0 — улица, 1 — крыши.
// Тексты — [русский, украинский, английский]. В надписях «|» — новая строка, «~» — перенос внутри слова.
// theme — облик домов и неба (js/scenery.js), weather — погода по умолчанию, covers — укрытия на крышах.
// loot — находка на крыше (nib | chrome | neon), size у стены — во сколько раз она больше обычной.
// guards: kind — характер охранника (TRAITS в js/world.js).
const word = kind => (x, floor, words, colors) => ({ x, floor, kind, words, colors });
const tagSpot = word('tag'), pieceSpot = word('piece'), rollerSpot = word('roller');
const stencilSpot = (x, floor, art, name, colors) => ({ x, floor, kind: 'stencil', art, name, colors });
const FOX = ['#1fd6c1', '#14121a', '#f4f4f0'];
const FOX_NAME = ['Лисёнок', 'Лисеня', 'Fox'];

const LEVELS = [
  {
    name: ['Литейный двор', 'Ливарний двір', 'Foundry Yard'],
    story: [
      'Мэр Бетонов запустил программу «Чистый фасад»: весь город закатывают в серый.\nДвижение бирюзового лисёнка ТОСА ФЕБА выходит на смену. Начни со своего двора.',
      'Мер Бетонов запустив програму «Чистий фасад»: усе місто закочують у сірий.\nРух бірюзового лисеняти ТОСА ФЕБА виходить на зміну. Почни зі свого двору.',
      'Mayor Betonov has launched “Clean Façade”: the whole city is going grey.\nThe turquoise fox crew TOSA FEBA clocks in for the night. Start with your own yard.'],
    theme: 'foundry', weather: 'leaves',
    width: 2600,
    sky: ['#0b1026', '#3a2350'],
    start: 120,
    roofs: [[1250, 1850]],
    ladders: [1290],
    bins: [760, 1650],
    covers: [{ x: 1430, kind: 'chimney' }, { x: 1775, kind: 'vent' }],
    spots: [
      tagSpot(470, 0, ['ТОСА', 'ТОСА', 'TOSA'], ['#1fd6c1']),
      stencilSpot(1600, 1, 'fox', FOX_NAME, FOX),
      pieceSpot(2200, 0, ['ОКРА~ШЕНО', 'ФАРБО~ВАНО', 'WET|PAINT'], ['#ff2e63', '#f4f4f0']),
    ],
    guards: [{ kind: 'lazy', floor: 0, a: 1050, b: 1900, speed: 70 }],
  },
  {
    name: ['Трамвайное депо', 'Трамвайне депо', 'Tram Depot'],
    story: [
      'Депо перекрашивают в «бетон-7», даже трамваи. Охрана удвоена.\nПустые баллоны (клавиша G) отлично звенят вдалеке от тебя.',
      'Депо перефарбовують у «бетон-7», навіть трамваї. Охорону подвоєно.\nПорожні балони (клавіша G) чудово дзвенять подалік від тебе.',
      'The depot is being repainted “Concrete-7”, trams included. Twice the guards.\nEmpty cans (G) make a lovely noise somewhere far from you.'],
    theme: 'depot', weather: 'rain',
    width: 3400,
    sky: ['#061a22', '#1d4a4a'],
    start: 110,
    roofs: [[600, 1300], [2100, 2800]],
    ladders: [640, 2760],
    bins: [420, 1500, 1980, 3000],
    covers: [{ x: 770, kind: 'chimney' }, { x: 1180, kind: 'vent' }, { x: 2210, kind: 'tank' }, { x: 2640, kind: 'vent' }],
    loot: [{ x: 1272, kind: 'nib' }],
    spots: [
      rollerSpot(960, 1, ['БЕЗ|БИЛЕТА', 'БЕЗ|КВИТКА', 'NO|TICKET'], ['#f4f4f0']),
      pieceSpot(1720, 0, ['ФЕБА', 'ФЕБА', 'FEBA'], ['#1fd6c1', '#14121a']),
      tagSpot(2420, 1, ['ЗАЯЦ', 'ЗАЄЦЬ', 'RIDER'], ['#ffd60a']),
      stencilSpot(3180, 0, 'eye', ['Контролёр', 'Контролер', 'Inspector'], ['#8b5cf6']),
    ],
    guards: [
      { kind: 'lazy', floor: 0, a: 700, b: 1500, speed: 75 },
      { kind: 'rookie', floor: 0, a: 2000, b: 3000, speed: 85 },
    ],
  },
  {
    name: ['Рыночные ряды', 'Ринкові ряди', 'Market Rows'],
    story: [
      'Торговцам велели перекрасить ларьки в казённый серый.\nРынок просыпается рано — успей до первой машины с рыбой.',
      'Торговцям наказали перефарбувати ятки в казенний сірий.\nРинок прокидається рано — встигни до першої машини з рибою.',
      'The stallholders were told to repaint in regulation grey.\nThe market wakes up early: be done before the first fish truck.'],
    theme: 'market', weather: 'leaves',
    width: 3000,
    sky: ['#140f2a', '#5a3040'],
    start: 110,
    roofs: [[900, 1900]],
    ladders: [960, 1840],
    bins: [700, 1720, 2060, 2560],
    covers: [{ x: 1150, kind: 'pigeons' }, { x: 1670, kind: 'tank' }],
    spots: [
      tagSpot(400, 0, ['ТОРГ', 'ТОРГ', 'HAGGLE'], ['#ffd60a']),
      stencilSpot(1400, 1, 'sprayCan', ['Свежий завоз', 'Свіжий завіз', 'Fresh Delivery'], ['#ff8c1a']),
      rollerSpot(2300, 0, ['СКИДКА', 'ЗНИЖКА', 'SALE'], ['#39d353']),
      pieceSpot(2760, 0, ['БЕРУ|ВСЁ', 'БЕРУ|ВСЕ', 'TAKE|IT ALL'], ['#ff8c1a', '#f4f4f0']),
    ],
    guards: [
      { kind: 'rookie', floor: 0, a: 650, b: 1500, speed: 75 },
      // раньше доходил до 2850 и топтался прямо у последней стены
      { kind: 'fan', floor: 0, a: 1600, b: 2330, speed: 75 },
    ],
  },
  {
    name: ['Набережная', 'Набережна', 'The Embankment'],
    story: [
      'Вдоль реки поставили щиты «Здесь будет красиво и однотонно».\nНа крышах лодочных сараев тоже дежурят — прячься за трубами.',
      'Уздовж річки поставили щити «Тут буде гарно й однотонно».\nНа дахах човнових сараїв теж чергують — ховайся за трубами.',
      'Signs along the river promise “something beautiful and monochrome”.\nThe boathouse roofs are patrolled too: hide behind the chimneys.'],
    theme: 'quay', weather: 'rain',
    width: 3300,
    sky: ['#04142c', '#155066'],
    start: 110,
    roofs: [[400, 1000], [1900, 2700]],
    ladders: [440, 1940],
    bins: [1130, 1700, 2650],
    covers: [{ x: 570, kind: 'chimney' }, { x: 945, kind: 'vent' }, { x: 2110, kind: 'chimney' }, { x: 2500, kind: 'tank' }],
    spots: [
      pieceSpot(770, 1, ['КЛЁВА|НЕТ', 'НЕ|КЛЮЄ', 'GONE|FISHIN'], ['#12c4ff', '#f4f4f0']),
      tagSpot(1350, 0, ['ЧАЙКА', 'ЧАЙКА', 'GULL'], ['#39d353']),
      stencilSpot(2300, 1, 'heart', ['Сердце с трещиной', 'Серце з тріщиною', 'Cracked Heart'], ['#ff2e63']),
      rollerSpot(3000, 0, ['ГЛУ~БОКО', 'ГЛИ~БОКО', 'DEEP|END'], ['#12c4ff']),
    ],
    guards: [
      { kind: 'lazy', floor: 0, a: 900, b: 1900, speed: 80 },
      { kind: 'veteran', floor: 1, a: 1950, b: 2650, speed: 55 },
      { kind: 'rookie', floor: 0, a: 2150, b: 2850, speed: 80 },
    ],
  },
  {
    name: ['Товарная станция', 'Товарна станція', 'Freight Station'],
    story: [
      'Ночью сюда пришёл состав: сорок цистерн серой краски.\nВагоны отцепить не выйдет. А вот расписать склад — запросто.',
      'Уночі сюди прийшов состав: сорок цистерн сірої фарби.\nВагони відчепити не вийде. А от розписати склад — залюбки.',
      'A train rolled in overnight: forty tank cars of grey paint.\nYou can’t uncouple the cars. Painting the warehouse is another matter.'],
    theme: 'freight', weather: 'snow',
    width: 3600,
    sky: ['#10131c', '#3c3a4e'],
    start: 110,
    roofs: [[800, 1600], [2400, 3200]],
    ladders: [840, 3160],
    bins: [690, 1500, 2300, 3000],
    covers: [{ x: 1030, kind: 'vent' }, { x: 1480, kind: 'vent' }, { x: 2590, kind: 'tank' }, { x: 3010, kind: 'chimney' }],
    loot: [{ x: 1572, kind: 'chrome' }],
    spots: [
      rollerSpot(450, 0, ['НЕ|ГРУЗИ', 'НЕ|ВАНТАЖ', 'OVER|LOAD'], ['#ff8c1a']),
      tagSpot(1250, 1, ['ТРАНЗИТ', 'ТРАНЗИТ', 'TRANSIT'], ['#f4f4f0']),
      pieceSpot(1970, 0, ['НОЧНОЙ|РЕЙС', 'НІЧНИЙ|РЕЙС', 'NIGHT|FREIGHT'], ['#ffd60a', '#14121a']),
      stencilSpot(2800, 1, 'bolt', ['Высокое напряжение', 'Висока напруга', 'High Voltage'], ['#ffd60a']),
      tagSpot(3400, 0, ['ТАРА', 'ТАРА', 'CARGO'], ['#ff2e63']),
    ],
    guards: [
      { kind: 'rookie', floor: 0, a: 900, b: 1800, speed: 85 },
      { kind: 'veteran', floor: 0, a: 2200, b: 3220, speed: 85 },
      { kind: 'lazy', floor: 1, a: 850, b: 1550, speed: 60 },
    ],
  },
  {
    name: ['Спальный район', 'Спальний район', 'Tower Blocks'],
    story: [
      'Дворы, где ты вырос, назначены «объектом единого тона».\nВ окнах не спят: половина дома тайком болеет за тебя.',
      'Двори, де ти виріс, призначено «об’єктом єдиного тону».\nУ вікнах не сплять: пів будинку потайки вболіває за тебе.',
      'The yards you grew up in are now a “single-tone facility”.\nSome windows are still lit: half the block is secretly rooting for you.'],
    theme: 'estate', weather: 'snow',
    width: 3600,
    sky: ['#0a0c24', '#2c2f63'],
    start: 110,
    roofs: [[300, 1400], [1800, 3300]],
    ladders: [340, 1360, 1840, 3260],
    bins: [1150, 2060, 2600, 3450],
    covers: [{ x: 560, kind: 'vent' }, { x: 1170, kind: 'tank' }, { x: 2070, kind: 'pigeons' }, { x: 2560, kind: 'vent' }, { x: 2950, kind: 'chimney' }],
    spots: [
      tagSpot(600, 0, ['ДВОР', 'ДВІР', 'YARD'], ['#ff8c1a']),
      pieceSpot(850, 1, ['ТИХИЙ|ЧАС', 'ТИХА|ГОДИНА', 'QUIET|HOURS'], ['#8b5cf6', '#f4f4f0']),
      stencilSpot(1600, 0, 'star', ['Звезда двора', 'Зірка двору', 'Local Star'], ['#ffd60a']),
      rollerSpot(2300, 1, ['ЛИФТ|СТОИТ', 'ЛІФТ|СТОЇТЬ', 'LIFT|IS OUT'], ['#ff2e63']),
      pieceSpot(2900, 0, ['МАМ, Я|ДОМА', 'МАМ, Я|ВДОМА', 'MUM,|I’M HOME'], ['#39d353', '#14121a']),
    ],
    guards: [
      { kind: 'fan', floor: 0, a: 900, b: 1900, speed: 85 },
      { kind: 'lazy', floor: 1, a: 1900, b: 3200, speed: 65 },
      { kind: 'veteran', floor: 0, a: 2300, b: 3400, speed: 90 },
    ],
  },
  {
    name: ['Университетский городок', 'Університетське містечко', 'University Campus'],
    story: [
      'Факультет лисёнка ТОСА ФЕБА: отсюда всё началось.\nРектору приказано закрасить даже мел на асфальте.',
      'Факультет лисеняти ТОСА ФЕБА: звідси все почалося.\nРекторові наказано зафарбувати навіть крейду на асфальті.',
      'Home faculty of the TOSA FEBA fox: this is where it all began.\nThe rector has orders to paint over even the chalk on the pavement.'],
    theme: 'campus', weather: 'leaves',
    width: 3800,
    sky: ['#071b2b', '#3b3566'],
    start: 110,
    roofs: [[700, 1700], [2200, 3400]],
    ladders: [740, 1660, 2240, 3360],
    bins: [600, 1450, 2500, 3150],
    covers: [{ x: 950, kind: 'skylight' }, { x: 1440, kind: 'vent' }, { x: 2460, kind: 'skylight' }, { x: 3060, kind: 'chimney' }],
    spots: [
      tagSpot(420, 0, ['ЛИС', 'ЛИС', 'FOX'], ['#1fd6c1']),
      pieceSpot(1200, 1, ['НАУ', 'НАУ', 'NAU'], ['#1fd6c1', '#f4f4f0']),
      stencilSpot(1950, 0, 'fox', ['Лисёнок факультета', 'Лисеня факультету', 'Faculty Fox'], FOX),
      rollerSpot(2800, 1, ['ПЕРЕ~СДАЧА', 'ПЕРЕ~ЗДАЧА', 'RE~TAKE'], ['#ffd60a']),
      stencilSpot(3620, 0, 'crown', ['Корона сессии', 'Корона сесії', 'Exam Crown'], ['#ffd60a']),
    ],
    guards: [
      { kind: 'rookie', floor: 0, a: 900, b: 1800, speed: 90 },
      { kind: 'fan', floor: 1, a: 2300, b: 3300, speed: 65 },
      { kind: 'veteran', floor: 0, a: 2500, b: 3440, speed: 90 },
    ],
  },
  {
    name: ['Телевышка', 'Телевежа', 'TV Tower'],
    story: [
      'Мэр объявил по всем каналам, что город доволен.\nКамеры на крыше включены круглые сутки. Попади в кадр — но только буквами.',
      'Мер оголосив на всіх каналах, що місто задоволене.\nКамери на даху ввімкнені цілодобово. Потрап у кадр — але тільки літерами.',
      'The mayor told every channel that the city is delighted.\nThe rooftop cameras roll around the clock. Get in shot, letters only.'],
    theme: 'tower', weather: 'snow',
    width: 3800,
    sky: ['#1c0b30', '#46306e'],
    start: 110,
    roofs: [[500, 1300], [1700, 2500], [2900, 3600]],
    ladders: [540, 1740, 3560],
    bins: [330, 1150, 2350, 3050],
    covers: [{ x: 700, kind: 'dish' }, { x: 1110, kind: 'vent' }, { x: 1900, kind: 'dish' }, { x: 2330, kind: 'vent' }, { x: 3060, kind: 'dish' }, { x: 3440, kind: 'vent' }],
    loot: [{ x: 1272, kind: 'neon' }],
    spots: [
      tagSpot(900, 1, ['ПОМЕХА', 'ЗАВАДА', 'STATIC'], ['#39d353']),
      stencilSpot(1500, 0, 'eye', ['Прямой эфир', 'Прямий ефір', 'Live'], ['#ff2e63']),
      pieceSpot(2100, 1, ['ПОСЛЕ|РЕКЛАМЫ', 'ПІСЛЯ|РЕКЛАМИ', 'AFTER|THE ADS'], ['#ff2e63', '#f4f4f0']),
      pieceSpot(2700, 0, ['ПОВТОР', 'ПОВТОР', 'RERUN'], ['#f4f4f0', '#14121a']),
      rollerSpot(3250, 1, ['БЕЗ|ЗВУКА', 'БЕЗ|ЗВУКУ', 'ON|MUTE'], ['#12c4ff']),
    ],
    guards: [
      { kind: 'veteran', floor: 0, a: 700, b: 1650, speed: 90 },
      { kind: 'rookie', floor: 0, a: 1900, b: 2850, speed: 90 },
      { kind: 'lazy', floor: 1, a: 2950, b: 3550, speed: 65 },
      { kind: 'fan', floor: 1, a: 1750, b: 2450, speed: 55 },
    ],
  },
  {
    name: ['Площадь мэрии', 'Площа мерії', 'City Hall Square'],
    story: [
      'Прямо под окнами мэра. Охраны столько, будто тут хранят золото.\nА хранят серую краску: весь подвал.',
      'Просто під вікнами мера. Охорони стільки, ніби тут зберігають золото.\nА зберігають сіру фарбу: цілий підвал.',
      'Right under the mayor’s windows, guarded as if it held gold.\nIt holds grey paint. A whole basement of it.'],
    theme: 'cityhall', weather: 'rain',
    width: 4000,
    sky: ['#200a14', '#7a3830'],
    start: 110,
    roofs: [[900, 1800], [2300, 3200]],
    ladders: [940, 1760, 2340, 3160],
    bins: [760, 1600, 2500, 3400],
    covers: [{ x: 1130, kind: 'chimney' }, { x: 1570, kind: 'skylight' }, { x: 2530, kind: 'chimney' }, { x: 3000, kind: 'skylight' }],
    spots: [
      pieceSpot(500, 0, ['ПРИЁМА|НЕТ', 'ПРИЙОМУ|НЕМАЄ', 'OUT TO|LUNCH'], ['#ff2e63', '#ffd60a']),
      stencilSpot(1350, 1, 'crown', ['Корона мэра', 'Корона мера', 'The Mayor’s Crown'], ['#ffd60a']),
      rollerSpot(2050, 0, ['ЖДИТЕ|ОТВЕТА', 'ЧЕКАЙТЕ|ВІДПОВІДІ', 'PLEASE|HOLD'], ['#ff8c1a']),
      pieceSpot(2750, 1, ['ОЧЕРЕДЬ', 'ЧЕРГА', 'QUEUE'], ['#12c4ff', '#f4f4f0']),
      stencilSpot(3650, 0, 'fox', ['Лисёнок у ворот', 'Лисеня біля воріт', 'Fox at the Gate'], FOX),
    ],
    guards: [
      { kind: 'veteran', floor: 0, a: 750, b: 1700, speed: 90 },
      { kind: 'fan', floor: 1, a: 950, b: 1750, speed: 60 },
      { kind: 'lazy', floor: 0, a: 1900, b: 2700, speed: 95 },
      { kind: 'veteran', floor: 0, a: 2750, b: 3500, speed: 90 },
    ],
  },
  {
    name: ['Крыши над проспектом', 'Дахи над проспектом', 'Roofs over the Avenue'],
    story: [
      'Утром по проспекту поедет кортеж мэра.\nСамое время оставить пару слов на уровне его окон.',
      'Уранці проспектом поїде кортеж мера.\nСаме час залишити кілька слів на рівні його вікон.',
      'In the morning the mayor’s motorcade rolls down the avenue.\nTime to leave a few words at window height.'],
    theme: 'avenue', weather: 'snow',
    width: 4000,
    sky: ['#1a0a1e', '#6b2a3a'],
    start: 110,
    roofs: [[500, 1500], [1900, 3500]],
    ladders: [540, 1488, 1940, 3460],
    bins: [330, 1100, 1720, 2500, 3300, 3600],
    covers: [{ x: 700, kind: 'tank' }, { x: 1240, kind: 'vent' }, { x: 2110, kind: 'pigeons' }, { x: 2650, kind: 'tank' }, { x: 3230, kind: 'chimney' }],
    spots: [
      pieceSpot(920, 1, ['ВИД|СВЕРХУ', 'ВИД|ЗГОРИ', 'TOP|VIEW'], ['#ffd60a', '#14121a']),
      stencilSpot(1350, 0, 'fox', ['Знак движения', 'Знак руху', 'Crew Sign'], FOX),
      rollerSpot(2350, 1, ['ДОБРОЕ|УТРО', 'ДОБРОГО|РАНКУ', 'GOOD|MORNING'], ['#ff2e63']),
      tagSpot(2940, 1, ['ВЫСОТА', 'ВИСОТА', 'HEIGHT'], ['#39d353']),
      pieceSpot(3760, 0, ['ТОСА|ФЕБА', 'ТОСА|ФЕБА', 'TOSA|FEBA'], ['#1fd6c1', '#f4f4f0']),
    ],
    guards: [
      { kind: 'rookie', floor: 0, a: 700, b: 1650, speed: 85 },
      { kind: 'fan', floor: 1, a: 1950, b: 3400, speed: 65 },
      { kind: 'veteran', floor: 0, a: 2600, b: 3580, speed: 90 },
    ],
  },
  {
    name: ['Крыша мэрии', 'Дах мерії', 'City Hall Roof'],
    story: [
      'Последняя стена — самая большая в городе, прямо над кабинетом мэра.\nСюда согнали всю охрану Серогорска. Одна стена, три части. Ты знаешь, что писать.',
      'Остання стіна — найбільша в місті, просто над кабінетом мера.\nСюди зігнали всю охорону Сірогорська. Одна стіна, три частини. Ти знаєш, що писати.',
      'The last wall is the biggest in town, right above the mayor’s office.\nEvery guard in Greyburg is here. One wall, three parts. You know what to write.'],
    theme: 'cityhall', weather: 'clear',
    width: 3400,
    sky: ['#0d0a26', '#6a2f4e'],
    start: 110,
    roofs: [[400, 3000]],
    ladders: [440, 1000, 2400, 2960],
    bins: [300, 780, 1500, 2150, 3150],
    covers: [{ x: 700, kind: 'chimney' }, { x: 1108, kind: 'tank' }, { x: 2292, kind: 'vent' }, { x: 2700, kind: 'chimney' }],
    // одна стена из трёх частей вплотную
    spots: [
      { ...pieceSpot(1342, 1, ['ТОСА', 'ТОСА', 'TOSA'], ['#ff2e63', '#f4f4f0']), size: 1.6 },
      { ...stencilSpot(1700, 1, 'fox', FOX_NAME, FOX), size: 1.6 },
      { ...pieceSpot(2058, 1, ['ФЕБА', 'ФЕБА', 'FEBA'], ['#ffd60a', '#14121a']), size: 1.6 },
    ],
    guards: [
      { kind: 'veteran', floor: 1, a: 560, b: 1420, speed: 70 },
      { kind: 'fan', floor: 1, a: 1250, b: 2150, speed: 60 },
      { kind: 'rookie', floor: 1, a: 1980, b: 2850, speed: 75 },
      { kind: 'lazy', floor: 0, a: 550, b: 1350, speed: 85 },
      { kind: 'veteran', floor: 0, a: 1450, b: 2300, speed: 90 },
      { kind: 'rookie', floor: 0, a: 2350, b: 3100, speed: 90 },
    ],
  },
];

// Эскизы считаются небыстро, поэтому один и тот же эскиз строится один раз.
const designCache = new Map();

// Подставляет в точку язык: надпись, название и эскиз.
function localizeSpot(s) {
  const out = { ...s, lang: Settings.lang };
  if (s.kind === 'free') return { ...out, title: tr('freeTitle', s.n), sign: tr('freeSign') };
  if (s.kind === 'stencil') {
    out.title = loc(s.name);
    out.design = Designs[s.art];
  } else {
    const raw = loc(s.words), key = s.kind + raw;
    out.title = raw.replace('~', '').replace('|', ' ');
    if (!designCache.has(key)) designCache.set(key, Designs[s.kind](...raw.split(/[|~]/)));
    out.design = designCache.get(key);
  }
  if (s.from !== undefined) out.sign = `${tr('kind_' + s.kind)} · ${s.from + 1}. ${loc(LEVELS[s.from].name)}`;
  return out;
}
