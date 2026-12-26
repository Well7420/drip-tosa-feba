'use strict';
// Все тексты игры. Каждая запись — [русский, украинский, английский].
const LANGS = ['ru', 'uk', 'en'];
const LANG_NAMES = { uk: 'Українська', ru: 'Русский', en: 'English' };

const STR = {
  gameTitle: ['ПОДТЁК', 'ПАТЬОК', 'DRIP'],
  docTitle: ['ПОДТЁК — ночная смена', 'ПАТЬОК — нічна зміна', 'DRIP — night shift'],
  tagline: ['движение лисёнка ТОСА ФЕБА против города без красок', 'рух лисеняти ТОСА ФЕБА проти міста без барв', 'the TOSA FEBA fox crew vs. the city without colour'],

  // меню
  menuContinue: ['Продолжить', 'Продовжити', 'Continue'],
  menuStart: ['На смену', 'На зміну', 'Start the shift'],
  menuAlbum: ['Фотоальбом', 'Фотоальбом', 'Photo album'],
  statRep: ['Репутация {0}', 'Репутація {0}', 'Rep {0}'],
  statLevels: ['Кварталы {0}/{1}', 'Квартали {0}/{1}', 'Districts {0}/{1}'],
  statTrials: ['Испытания {0}/{1}', 'Випробування {0}/{1}', 'Challenges {0}/{1}'],
  statFinds: ['Находки {0}/{1}', 'Знахідки {0}/{1}', 'Finds {0}/{1}'],
  menuLevels: ['Уровни', 'Рівні', 'Levels'],
  menuStroll: ['Свободная прогулка', 'Вільна прогулянка', 'Free stroll'],
  menuFree: ['Свободная стена', 'Вільна стіна', 'Free wall'],
  menuSettings: ['Настройки', 'Налаштування', 'Settings'],
  menuKeys: ['↑ ↓ Enter — выбор    M — звук    V — эффекты', '↑ ↓ Enter — вибір    M — звук    V — ефекти', '↑ ↓ Enter — select    M — sound    V — effects'],
  locked: ['закрыто', 'закрито', 'locked'],
  notPlayed: ['не пройден', 'не пройдено', 'not cleared'],
  back: ['Назад (Esc)', 'Назад (Esc)', 'Back (Esc)'],

  // репутация, гардероб, выбор работы
  menuWardrobe: ['Гардероб', 'Гардероб', 'Wardrobe'],
  repGrows: ['Репутация ТОСА ФЕБА растёт!', 'Репутація ТОСА ФЕБА зростає!', 'TOSA FEBA’s reputation is growing!'],
  repNext: ['До открытия ещё {0}', 'До відкриття ще {0}', '{0} to the next unlock'],
  repMax: ['Открыто всё', 'Відкрито все', 'Everything unlocked'],
  movement: ['Движение:', 'Рух:', 'The crew:'],
  lookoutNews: ['Дозорные движения: стрелки 12 секунд показывают охрану', 'Дозорні руху: стрілки 12 секунд показують охорону', 'Crew lookouts: arrows show the guards for 12 seconds'],
  jacketHead: ['КУРТКА', 'КУРТКА', 'JACKET'],
  signHead: ['ПОДПИСЬ ПОД РАБОТОЙ', 'ПІДПИС ПІД РОБОТОЮ', 'SIGNATURE ON YOUR PIECES'],
  inkHead: ['КРАСКИ ДВИЖЕНИЯ', 'ФАРБИ РУХУ', 'CREW PAINTS'],
  type_jacket: ['Куртка', 'Куртка', 'Jacket'],
  type_ink: ['Краска', 'Фарба', 'Paint'],
  type_sign: ['Подпись', 'Підпис', 'Signature'],
  type_perk: ['Помощь', 'Допомога', 'Help'],
  jacket_fox: ['бирюза', 'бірюза', 'teal'],
  jacket_crimson: ['малина', 'малина', 'crimson'],
  jacket_violet: ['фиолет', 'фіолет', 'violet'],
  jacket_gold: ['золото', 'золото', 'gold'],
  ink_11: ['лайм', 'лайм', 'lime'],
  ink_12: ['розовый', 'рожевий', 'pink'],
  ink_13: ['медь', 'мідь', 'copper'],
  sign_none: ['нет', 'немає', 'none'],
  sign_name: ['имя', 'ім’я', 'name'],
  sign_fox: ['лис', 'лис', 'fox'],
  sign_crown: ['корона', 'корона', 'crown'],
  sign_full: ['движение', 'рух', 'crew'],
  perk_tips: ['советы перед кварталом', 'поради перед кварталом', 'advice before each district'],
  perk_lookout: ['дозорные на старте', 'дозорні на старті', 'lookouts at the start'],
  signName: ['ТОСА', 'ТОСА', 'TOSA'],
  signCrew: ['ТОСА ФЕБА', 'ТОСА ФЕБА', 'TOSA FEBA'],
  chooseHead: ['Насколько рискуем?', 'Наскільки ризикуємо?', 'How much will you risk?'],
  chooseHint: ['Чем больше работа, тем дольше стоять спиной к улице и тем больше репутации', 'Що більша робота, то довше стояти спиною до вулиці й то більше репутації', 'A bigger work keeps your back to the street longer and earns more rep'],
  chooseSmall: ['ПОСКРОМНЕЕ', 'СКРОМНІШЕ', 'PLAY IT SAFE'],
  chooseBig: ['ПОБОЛЬШЕ', 'БІЛЬШЕ', 'GO BIG'],
  chooseMult: ['Репутация ×{0}', 'Репутація ×{0}', 'Rep ×{0}'],
  choosePick: ['Выбрать', 'Обрати', 'Pick'],

  // фотоальбом
  albumEmpty: ['Пока пусто. Сдай любую работу — снимок появится здесь.', 'Поки порожньо. Здай будь-яку роботу — знімок з’явиться тут.', 'Nothing yet. Hand in any piece and its photo lands here.'],
  albumPage: ['{0} из {1}', '{0} з {1}', '{0} of {1}'],
  albumStroll: ['Свободная прогулка', 'Вільна прогулянка', 'Free stroll'],
  albumFree: ['Свободная стена', 'Вільна стіна', 'Free wall'],
  albumHint: ['← → — листать    клик — рассмотреть', '← → — гортати    клік — роздивитися', '← → — turn pages    click — take a closer look'],

  // испытания
  trials: ['Испытания', 'Випробування', 'Challenges'],
  trialsLocked: ['Откроются, когда пройдёшь квартал', 'Відкриються, коли пройдеш квартал', 'Clear the district to unlock these'],
  trialsOpen: ['Здесь открылись испытания: вернись и пройди квартал по-другому, +300 за каждое', 'Тут відкрилися випробування: повернись і пройди квартал інакше, +300 за кожне', 'Challenges unlocked here: come back and play it differently, +300 each'],
  trialsBonus: ['+300 за каждое', '+300 за кожне', '+300 each'],
  trial_quiet: ['Ни одной погони', 'Без жодної погоні', 'Never chased'],
  trial_nocans: ['Без баллонов', 'Без балонів', 'No thrown cans'],
  trial_mono: ['Одним цветом', 'Одним кольором', 'One colour'],
  trial_timed: ['За три минуты', 'За три хвилини', 'Three minutes'],
  trialFailed: ['Испытание сорвано: {0}', 'Випробування зірвано: {0}', 'Challenge failed: {0}'],
  noCansToast: ['Испытание: баллоны остались дома', 'Випробування: балони лишилися вдома', 'Challenge: you left your cans at home'],
  monoToast: ['Испытание: цвет один на весь квартал', 'Випробування: колір один на весь квартал', 'Challenge: one colour for the whole district'],

  // находки на крышах
  lootTip: ['Говорят, на здешних крышах кто-то припрятал чемоданчик. Чутьё (Q) подскажет.', 'Кажуть, на тутешніх дахах хтось приховав валізку. Чуття (Q) підкаже.', 'Word is, somebody stashed a case on these roofs. Your sixth sense (Q) will help.'],
  found_nib: ['Находка: каллиграфический кэп! У стены — клавиша 4', 'Знахідка: каліграфічний кеп! Біля стіни — клавіша 4', 'Found: the calligraphy cap! Press 4 at the wall'],
  found_chrome: ['Находка: хром! Новая краска в палитре', 'Знахідка: хром! Нова фарба в палітрі', 'Found: chrome! A new paint in your palette'],
  found_neon: ['Находка: неон! Новая краска светится в темноте', 'Знахідка: неон! Нова фарба світиться в темряві', 'Found: neon! This paint glows in the dark'],
  cap3: ['перо', 'перо', 'nib'],

  // бригада мэра
  crewToast: ['Бригада закрасила «{0}» серым. Стену можно расписать заново', 'Бригада зафарбувала «{0}» сірим. Стіну можна розписати знову', 'The crew greyed out “{0}”. The wall is free again'],
  crewAweToast: ['На «{0}» у бригады рука не поднялась! +50', 'На «{0}» у бригади рука не піднялася! +50', 'The crew couldn’t bring themselves to touch “{0}”! +50'],
  crewScaredToast: ['Рабочий сбежал, но ещё вернётся', 'Робітник утік, але ще повернеться', 'The painter ran off, but they’ll be back'],
  crewNoteC: ['Такое бригада закрасит серым.\nСпугни рабочего звоном баллона (G)', 'Таке бригада зафарбує сірим.\nСполохай робітника дзвоном балона (G)', 'The crew will grey this one out.\nScare the painter off with a can (G)'],
  crewNoteS: ['На такое у бригады рука не поднимется', 'На таке в бригади рука не підніметься', 'The crew won’t dare touch this one'],

  // свой трафарет
  stencilLoad: ['Трафарет из картинки (T)', 'Трафарет із картинки (T)', 'Stencil from image (T)'],
  stencilTitle: ['Свой трафарет', 'Свій трафарет', 'Custom stencil'],
  stencilInvert: ['Инверсия', 'Інверсія', 'Invert'],
  stencilLess: ['− Прорези', '− Прорізи', '− Cut-outs'],
  stencilMore: ['+ Прорези', '+ Прорізи', '+ Cut-outs'],
  stencilHello: ['Трафарет готов. Не нравится — подправь кнопками вверху', 'Трафарет готовий. Не подобається — підправ кнопками вгорі', 'Stencil ready. Tweak it with the buttons above'],
  stencilBad: ['Из этой картинки трафарет не вырезать: нужен рисунок поконтрастнее', 'З цієї картинки трафарет не вирізати: потрібен контрастніший малюнок', 'Can’t cut a stencil from this image: try one with more contrast'],

  // настройки
  graphics: ['ГРАФИКА', 'ГРАФІКА', 'GRAPHICS'],
  low: ['Низкая', 'Низька', 'Low'],
  medium: ['Средняя', 'Середня', 'Medium'],
  high: ['Высокая', 'Висока', 'High'],
  rays: ['Лунные лучи', 'Місячні промені', 'Moon rays'],
  reflect: ['Отражения в лужах', 'Відбиття в калюжах', 'Puddle reflections'],
  bloom: ['Свечение', 'Світіння', 'Bloom'],
  rain: ['Осадки', 'Опади', 'Precipitation'],
  shadows: ['Тени персонажей', 'Тіні персонажів', 'Character shadows'],
  senseStyle: ['Вид чутья', 'Вигляд чуття', 'Sense style'],
  senseStyle_neon: ['неон', 'неон', 'neon'],
  senseStyle_xray: ['рентген', 'рентген', 'X-ray'],
  weather: ['Погода', 'Погода', 'Weather'],
  weather_auto: ['по кварталу', 'за кварталом', 'by district'],
  weather_rain: ['дождь', 'дощ', 'rain'],
  weather_snow: ['снег', 'сніг', 'snow'],
  weather_leaves: ['листопад', 'листопад', 'leaves'],
  weather_clear: ['ясно', 'ясно', 'clear'],
  on: ['вкл', 'увімк', 'on'],
  off: ['выкл', 'вимк', 'off'],
  noWebgl: ['WebGL недоступен: лучи, отражения и свечение не работают', 'WebGL недоступний: промені, відбиття й світіння не працюють', 'WebGL is unavailable: rays, reflections and bloom are off'],
  sound: ['ЗВУК', 'ЗВУК', 'SOUND'],
  volMaster: ['Общая', 'Загальна', 'Master'],
  volMusic: ['Музыка', 'Музика', 'Music'],
  volSfx: ['Эффекты', 'Ефекти', 'Effects'],
  muteHint: ['M — быстро выключить весь звук', 'M — швидко вимкнути весь звук', 'M — mute everything'],
  gameSection: ['ИГРА', 'ГРА', 'GAME'],
  unlockAll: ['Открыть все уровни', 'Відкрити всі рівні', 'Unlock all levels'],
  language: ['Язык', 'Мова', 'Language'],

  // брифинг
  streetHead: ['Улица', 'Вулиця', 'Street'],
  // «клавиши|что делают»; пробел разделяет клавиши, «_» — пробел внутри клавиши
  streetKeys: [
    'A D|Идти\nShift|Тихий шаг: обычный слышно\nW S|Лестница\nE|Рисовать\nF|Спрятаться\nG|Бросить пустой баллон\nQ|Чутьё, держать\nEsc|Пауза',
    'A D|Іти\nShift|Тихий крок: звичайний чутно\nW S|Драбина\nE|Малювати\nF|Сховатися\nG|Кинути порожній балон\nQ|Чуття, тримати\nEsc|Пауза',
    'A D|Walk\nShift|Sneak: normal steps are heard\nW S|Ladder\nE|Paint\nF|Hide\nG|Throw an empty can\nQ|Sixth sense, hold\nEsc|Pause'],
  wallHead: ['Стена', 'Стіна', 'Wall'],
  wallKeys: [
    'ЛКМ|Красить, задержи — потечёт\nПКМ|Держать и трясти — взболтать\n1 2 3|Насадка\nКолесо|Цвет\nQ|Чутьё: где не докрашено\nEnter|Следующий слой или сдать\nПробел|Отойти от стены',
    'ЛКМ|Фарбувати, затримай — потече\nПКМ|Тримати й трясти — збовтати\n1 2 3|Насадка\nКолесо|Колір\nQ|Чуття: де не дофарбовано\nEnter|Наступний шар або здати\nПробіл|Відійти від стіни',
    'LMB|Paint, linger for a drip\nRMB|Hold and shake the can\n1 2 3|Cap\nWheel|Colour\nQ|Sense: show the gaps\nEnter|Next layer or hand in\nSpace|Step back'],
  start: ['На дело (Enter)', 'До діла (Enter)', 'Let’s go (Enter)'],
  briefOf: ['Квартал {0} из {1}', 'Квартал {0} з {1}', 'District {0} of {1}'],
  briefWorks: ['Что нарисовать: {0}', 'Що намалювати: {0}', 'What to paint: {0}'],
  onStreet: ['на улице', 'на вулиці', 'street level'],
  onRoof: ['на крыше', 'на даху', 'on the roof'],

  // улица
  hudStroll: ['{0}   •   стен {1}   •   готово {2}   •   Esc — пауза и выход', '{0}   •   стін {1}   •   готово {2}   •   Esc — пауза та вихід', '{0}   •   walls {1}   •   done {2}   •   Esc — pause and exit'],
  hudStreet: ['{0}   •   точки {1}/{2}   •   репутация {3}   •   баллоны {4}/{5}', '{0}   •   точки {1}/{2}   •   репутація {3}   •   балони {4}/{5}', '{0}   •   spots {1}/{2}   •   rep {3}   •   cans {4}/{5}'],
  chase: ['ПОГОНЯ! Прячься!', 'ПОГОНЯ! Ховайся!', 'CHASE! Hide!'],
  detection: ['Заметность', 'Помітність', 'Visibility'],
  hintOut: ['F — вылезти', 'F — вилізти', 'F — come out'],
  hintHide: ['F — спрятаться', 'F — сховатися', 'F — hide'],
  hideTank: ['F — в бочку: не найдут, но улицу не видно', 'F — у бочку: не знайдуть, але вулиці не видно', 'F — tank: they won’t find you, but you can’t see'],
  hideVent: ['F — за вентиляцию: видно всё, но шагов не слышно', 'F — за вентиляцію: видно все, але кроків не чути', 'F — vent: you see everything but hear no steps'],
  hideDish: ['F — под тарелку: ловит рацию охраны', 'F — під тарілку: ловить рацію охорони', 'F — dish: it picks up the guards’ radio'],
  stepUp: ['W — на стремянку: скрипит, с Shift тише', 'W — на драбинку: рипить, із Shift тихіше', 'W — stepladder: it creaks, Shift is quieter'],
  stepDown: ['S — вниз по стремянке, с Shift тише', 'S — униз по драбинці, із Shift тихіше', 'S — down the stepladder, Shift is quieter'],
  metres: ['{0} м', '{0} м', '{0} m'],
  hintDown: ['S — спуститься', 'S — спуститися', 'S — climb down'],
  hintUp: ['W — залезть', 'W — залізти', 'W — climb up'],
  hintBox: ['E — вырубить фонари', 'E — вимкнути ліхтарі', 'E — cut the street lights'],
  hintRework: ['E — доработать «{0}»', 'E — доопрацювати «{0}»', 'E — touch up “{0}”'],
  hintPaint: ['E — {0} «{1}»', 'E — {0} «{1}»', 'E — {0} “{1}”'],
  yours: ['Квартал твой.  N — дальше', 'Квартал твій.  N — далі', 'The district is yours.  N — next'],
  pause: ['Пауза', 'Пауза', 'Paused'],
  pauseGo: ['Продолжить (Esc)', 'Продовжити (Esc)', 'Resume (Esc)'],
  pauseSettings: ['Настройки (O)', 'Налаштування (O)', 'Settings (O)'],
  pauseMenu: ['В меню (X)', 'У меню (X)', 'Menu (X)'],
  noticed: ['Работу «{0}» заметили! +150, охрана насторожилась', 'Роботу «{0}» помітили! +150, охорона насторожилась', '“{0}” got noticed! +150, guards are on edge'],
  lightsBroken: ['Фонари сегодня не горят: охрана видит хуже, но слышит лучше', 'Ліхтарі сьогодні не горять: охорона бачить гірше, але чує краще', 'Street lights are out tonight: guards see less but hear more'],
  lightsOpen: ['Щиток фонарей сегодня не заперт. Чутьё (Q) подскажет, где он', 'Щиток ліхтарів сьогодні не замкнений. Чуття (Q) підкаже, де він', 'The lighting box is unlocked tonight. Your sixth sense (Q) will find it'],
  lightsCut: ['Темнота! Скоро кто-нибудь пойдёт включать свет', 'Темрява! Скоро хтось піде вмикати світло', 'Lights out! Someone will come to fix it soon'],
  lightsBack: ['Свет включили, щиток заперли', 'Світло ввімкнули, щиток замкнули', 'Lights are back and the box is locked'],
  radioToast: ['Служака вызвал охранника с крыши!', 'Служака викликав охоронця з даху!', 'The old hand called the rooftop guard!'],
  news_fog: ['Туман: охрана видит недалеко, ты тоже. Чутьё (Q) его раздвигает', 'Туман: охорона бачить недалеко, ти теж. Чуття (Q) його розсуває', 'Fog: guards can’t see far, nor can you. Your sixth sense (Q) parts it'],
  news_ladder: ['Рабочие забыли стремянку: лишний путь на крышу, но она скрипит', 'Робітники забули драбинку: зайвий шлях на дах, але вона рипить', 'Workers left a stepladder: one more way up, but it creaks'],
  news_cat: ['На крыше спит кошка. Мимо неё — только тихо (Shift)', 'На даху спить кішка. Повз неї — лише тихо (Shift)', 'A cat is asleep on the roof. Sneak past it (Shift)'],
  news_fest: ['Сегодня салют: пока грохочет, шагов почти не слышно', 'Сьогодні салют: поки гримить, кроків майже не чути', 'Fireworks tonight: while they boom, your steps are hard to hear'],
  meow: ['МЯУ!', 'НЯВ!', 'MEOW!'],
  catWoke: ['Кошка проснулась и всех разбудила!', 'Кішка прокинулася й усіх розбудила!', 'The cat woke up and told everyone!'],
  shiftLeft: ['Пересменка! Охрана собирается слева, справа пока пусто', 'Перезмінка! Охорона збирається ліворуч, праворуч поки порожньо', 'Shift change! Guards are gathering on the left, the right is empty'],
  shiftRight: ['Пересменка! Охрана собирается справа, слева пока пусто', 'Перезмінка! Охорона збирається праворуч, ліворуч поки порожньо', 'Shift change! Guards are gathering on the right, the left is empty'],
  shiftOver: ['Наболтались: охрана расходится по местам', 'Набалакалися: охорона розходиться по місцях', 'Chat’s over: the guards are heading back'],
  overheard: ['Подслушал рацию: стрелки показывают охрану', 'Підслухав рацію: стрілки показують охорону', 'You overheard the radio: arrows show the guards'],
  radioDead: ['У служаки села рация: он больше никого не позовёт', 'У служаки сіла рація: він більше нікого не покличе', 'The old hand’s radio is dead: no more calls for help'],
  tricked: ['Ложный след сработал: +{0}', 'Хибний слід спрацював: +{0}', 'The false trail worked: +{0}'],
  trickHint: ['Следы ведут к лестнице. Вернись по ним тихо (Shift) — подумают, что ты наверху', 'Сліди ведуть до драбини. Вернися по них тихо (Shift) — подумають, що ти нагорі', 'Your tracks lead to the ladder. Sneak back over them (Shift) and they’ll think you’re up there'],
  decoyToast: ['Охрана приняла прохожего за тебя!', 'Охорона сплутала перехожого з тобою!', 'The guard mistook a passer-by for you!'],
  pocketsFull: ['Карманы полны: {0} баллонов', 'Кишені повні: {0} балонів', 'Pockets full: {0} cans'],
  strollHello: ['Гуляй и рисуй: охраны нет. E — рисовать, Q — показать эскизы', 'Гуляй і малюй: охорони немає. E — малювати, Q — показати ескізи', 'Wander and paint: no guards. E — paint, Q — show sketches'],

  // охрана
  crew: ['Сегодня на смене', 'Сьогодні на зміні', 'On duty tonight'],
  guard_lazy: ['Ленивый', 'Ледачий', 'Slacker'],
  guard_rookie: ['Новичок', 'Новачок', 'Rookie'],
  guard_fan: ['Ценитель', 'Поціновувач', 'Art lover'],
  guard_veteran: ['Служака', 'Служака', 'Old hand'],
  about_lazy: ['Подолгу стоит, плохо слышит.\nВ укрытия не заглядывает.', 'Довго стоїть, погано чує.\nУ схованки не зазирає.', 'Long breaks, poor hearing.\nNever checks hiding places.'],
  about_rookie: ['Слышит каждый шорох, хватает\nпрохожих, путает следы.', 'Чує кожен шурхіт, хапає\nперехожих, плутає сліди.', 'Hears everything, grabs\npassers-by, misreads tracks.'],
  about_fan: ['Подолгу любуется граффити\nи не поднимает тревогу.', 'Довго милується графіті\nй не здіймає тривоги.', 'Admires graffiti for ages\nand never raises the alarm.'],
  about_veteran: ['Идёт по следу, проверяет укрытия\nи зовёт подмогу с крыши.', 'Йде по сліду, перевіряє схованки\nй кличе підмогу з даху.', 'Follows tracks, checks hiding\nplaces, radios the roof guard.'],
  snowTip: ['Снег: по следам тебя найдут. Но тихим шагом (Shift) по своим же следам новых не оставишь.', 'Сніг: за слідами тебе знайдуть. Але тихим кроком (Shift) по своїх же слідах нових не лишиш.', 'Snow: your tracks give you away. But sneaking (Shift) back over your own prints leaves no new ones.'],
  trackToast: ['Охрана идёт по твоим следам!', 'Охорона йде по твоїх слідах!', 'A guard is following your tracks!'],
  foundToast: ['Тебя нашли по следам. Беги!', 'Тебе знайшли за слідами. Тікай!', 'Your tracks gave you away. Run!'],
  admired: ['Ценитель в восторге от «{0}»! +200, тревоги не будет', 'Поціновувач у захваті від «{0}»! +200, тривоги не буде', 'The art lover adores “{0}”! +200, no alarm raised'],

  // стена
  kind_tag: ['Тег', 'Тег', 'Tag'],
  kind_piece: ['Кусок', 'Шматок', 'Piece'],
  kind_stencil: ['Трафарет', 'Трафарет', 'Stencil'],
  kind_roller: ['Валик', 'Валик', 'Roller'],
  kind_free: ['Свободная стена', 'Вільна стіна', 'Free wall'],
  cap0: ['тонкий', 'тонкий', 'skinny'],
  cap1: ['средний', 'середній', 'medium'],
  cap2: ['жирный', 'жирний', 'fat'],
  phase_fill: ['заливка', 'заливка', 'fill'],
  phase_line: ['обводка', 'обведення', 'outline'],
  phase_base: ['слой 1 из 3: мордочка', 'шар 1 з 3: мордочка', 'layer 1 of 3: head'],
  phase_dark: ['слой 2 из 3: глаза, нос, уши', 'шар 2 з 3: очі, ніс, вуха', 'layer 2 of 3: eyes, nose, ears'],
  phase_light: ['слой 3 из 3: щёки и блики', 'шар 3 з 3: щічки й відблиски', 'layer 3 of 3: cheeks and glints'],
  rework: ['доработка', 'доопрацювання', 'touch-up'],
  painted: ['Закрашено {0}%', 'Зафарбовано {0}%', 'Painted {0}%'],
  paintedReady: ['Закрашено {0}% — можно сдавать', 'Зафарбовано {0}% — можна здавати', 'Painted {0}% — good to go'],
  accuracy: ['Точность {0}%', 'Точність {0}%', 'Accuracy {0}%'],
  drips: ['Подтёки: {0}', 'Патьоки: {0}', 'Drips: {0}'],
  colorBanned: ['Этот цвет сливается с нижним слоем — не засчитается', 'Цей колір зливається з нижнім шаром — не зарахується', 'This colour blends into the layer below — it won’t count'],
  paintLabel: ['краска', 'фарба', 'paint'],
  pressure: ['давление', 'тиск', 'pressure'],
  dipRoller: ['МАКНИ ВАЛИК: ПКМ + вверх-вниз', 'ВМОЧИ ВАЛИК: ПКМ + вгору-вниз', 'DIP THE ROLLER: RMB + up and down'],
  shake: ['ВЗБОЛТАЙ: ПКМ + вверх-вниз', 'ЗБОВТАЙ: ПКМ + вгору-вниз', 'SHAKE IT: RMB + up and down'],
  clear: ['Очистить (C)', 'Очистити (C)', 'Clear (C)'],
  savePng: ['Сохранить PNG (S)', 'Зберегти PNG (S)', 'Save PNG (S)'],
  stepAway: ['Отойти (Esc)', 'Відійти (Esc)', 'Step back (Esc)'],
  toMenuEsc: ['В меню (Esc)', 'У меню (Esc)', 'Menu (Esc)'],
  leaveWall: ['Отойти от стены (Пробел)', 'Відійти від стіни (Пробіл)', 'Step back (Space)'],
  ready: ['Готово (Enter)', 'Готово (Enter)', 'Done (Enter)'],
  handIn: ['Сдать работу (Enter)', 'Здати роботу (Enter)', 'Hand in (Enter)'],
  toOutline: ['К обводке (Enter)', 'До обведення (Enter)', 'To the outline (Enter)'],
  toLayer: ['Следующий слой (Enter)', 'Наступний шар (Enter)', 'Next layer (Enter)'],
  erase: ['Стереть (C)', 'Стерти (C)', 'Erase (C)'],
  guardLeft: ['◀ ОХРАНА СЛЕВА', '◀ ОХОРОНА ЛІВОРУЧ', '◀ GUARD ON THE LEFT'],
  guardRight: ['ОХРАНА СПРАВА ▶', 'ОХОРОНА ПРАВОРУЧ ▶', 'GUARD ON THE RIGHT ▶'],
  needMore: ['Нужно закрасить хотя бы {0}% — кружки покажут где', 'Треба зафарбувати хоча б {0}% — кружечки покажуть де', 'Cover at least {0}% — the circles show where'],
  nowOutline: ['Заливка готова! Теперь обводка по контуру', 'Заливка готова! Тепер обведення по контуру', 'Fill is done! Now the outline'],
  nowOutlineDone: ['Теперь обводка. Уже засчитано {0}%', 'Тепер обведення. Уже зараховано {0}%', 'Now the outline. {0}% already counted'],
  nowLayer: ['Новый трафарет: {0}', 'Новий трафарет: {0}', 'New stencil: {0}'],
  strollDone: ['Готово! Можно дорисовать или отойти от стены', 'Готово! Можна домалювати або відійти від стіни', 'Done! Keep painting or step back'],
  reworkToast: ['Закрой пробелы: Q покажет где. Оценка может только вырасти', 'Закрий прогалини: Q покаже де. Оцінка може лише зрости', 'Fill the gaps: Q shows where. The grade can only go up'],
  freeTitle: ['Чистая стена {0}', 'Чиста стіна {0}', 'Blank wall {0}'],
  freeSign: ['Чистая стена — рисуй что хочешь', 'Чиста стіна — малюй що хочеш', 'Blank wall — paint anything'],

  // итоги
  resCoverage: ['Закрашено: {0}%', 'Зафарбовано: {0}%', 'Painted: {0}%'],
  resAccuracy: ['Точность: {0}%', 'Точність: {0}%', 'Accuracy: {0}%'],
  resDrips: ['Подтёки: {0}  (стиль +{1})', 'Патьоки: {0}  (стиль +{1})', 'Drips: {0}  (style +{1})'],
  resTime: ['Время: {0} с  (+{1})', 'Час: {0} с  (+{1})', 'Time: {0} s  (+{1})'],
  resGhost: ['Никто не видел: +100', 'Ніхто не бачив: +100', 'Nobody saw you: +100'],
  resSeen: ['Тебя засекли: +0', 'Тебе помітили: +0', 'You were spotted: +0'],
  needCoverage: ['До {0} не хватило краски: {1}% из {2}%', 'До {0} забракло фарби: {1}% з {2}%', 'Painted {1}%, {0} needs {2}%'],
  needAccuracy: ['До {0} не хватило точности: {1}% из {2}%', 'До {0} забракло точності: {1}% з {2}%', 'Too messy: accuracy {1}%, {0} needs {2}%'],
  sense: ['Чутьё (Q)', 'Чуття (Q)', 'Sense (Q)'],
  flawEmpty: ['пусто', 'порожньо', 'bare'],
  flawThin: ['мало краски', 'мало фарби', 'too thin'],
  flawSpill: ['за контуром', 'за контуром', 'outside the outline'],
  flawNone: ['Пробелов нет', 'Прогалин немає', 'No gaps left'],
  flawClean: ['На этом слое всё чисто', 'На цьому шарі все чисто', 'This layer is clean'],
  flawPerfect: ['Безупречно: ни пробелов, ни клякс', 'Бездоганно: ані прогалин, ані клякс', 'Flawless: no gaps, no mess'],
  reviewOff: ['Работа', 'Робота', 'Work'],
  reviewOn: ['Разбор · Q', 'Розбір · Q', 'Review · Q'],
  layer_fill: ['Заливка', 'Заливка', 'Fill'],
  layer_line: ['Обводка', 'Обведення', 'Outline'],
  layer_base: ['Мордочка', 'Мордочка', 'Head'],
  layer_dark: ['Глаза и нос', 'Очі й ніс', 'Eyes, nose'],
  layer_light: ['Щёки', 'Щічки', 'Cheeks'],
  noStencil: ['От руки', 'Від руки', 'Freehand'],
  reworkUp: ['Оценка выросла: {0} → {1}', 'Оцінка зросла: {0} → {1}', 'Grade up: {0} → {1}'],
  reworkMore: ['Стало аккуратнее', 'Стало охайніше', 'Neater than before'],
  reworkSame: ['Оценка прежняя: {0}', 'Оцінка та сама: {0}', 'Same grade: {0}'],
  streakNear: ['Ещё одна S — и начнётся серия', 'Ще одна S — і почнеться серія', 'One more S starts a streak'],
  streakOn: ['Серия: {0} S подряд! В альбоме — золотая рамка', 'Серія: {0} S поспіль! В альбомі — золота рамка', '{0} S in a row! Gold frame in the album'],
  streakFrame: ['Серия {0}', 'Серія {0}', 'Streak {0}'],
  repGain: ['+{0} реп.', '+{0} реп.', '+{0} rep'],
  next: ['Дальше (Enter)', 'Далі (Enter)', 'Next (Enter)'],
  keepPainting: ['Продолжить рисовать (C)', 'Малювати далі (C)', 'Keep painting (C)'],
  busted: ['Поймали', 'Спіймали', 'Busted'],
  bustedSaved: ['Квартал уже засчитан — прогресс сохранён.', 'Квартал уже зараховано — прогрес збережено.', 'The district already counts — progress saved.'],
  bustedRetry: ['Квартал придётся начать заново.', 'Квартал доведеться почати спочатку.', 'You will have to restart the district.'],
  again: ['Ещё раз (Enter)', 'Ще раз (Enter)', 'Try again (Enter)'],
  final: ['Смена окончена', 'Зміну закінчено', 'Shift over'],
  levelDone: ['Квартал твой', 'Квартал твій', 'District done'],
  sumRep: ['Репутация', 'Репутація', 'Reputation'],
  sumTime: ['Время', 'Час', 'Time'],
  sumDrips: ['Подтёки', 'Патьоки', 'Drips'],
  sumBest: ['Лучший результат', 'Найкращий результат', 'Best result'],
  sumRecord: ['Новый рекорд', 'Новий рекорд', 'New record'],
  sumNext: ['Следующий квартал: {0}', 'Наступний квартал: {0}', 'Next district: {0}'],
  finalText: [
    'Утром мэр вышел на балкон, задрал голову и долго молчал.\nПрограмму «Чистый фасад» свернули к обеду. Город твой.',
    'Уранці мер вийшов на балкон, задер голову й довго мовчав.\nПрограму «Чистий фасад» згорнули до обіду. Місто твоє.',
    'In the morning the mayor stepped onto the balcony, looked up and said nothing for a while.\nThe “Clean Façade” programme was scrapped by lunch. The city is yours.'],
  doneText: ['Утром тут будут фотографировать.', 'Уранці тут фотографуватимуться.', 'People will be taking photos here by morning.'],
  toMenuEnter: ['В меню (Enter)', 'У меню (Enter)', 'Menu (Enter)'],
  stay: ['Остаться и доработать (C)', 'Залишитися й доопрацювати (C)', 'Stay and touch up (C)'],
  fxOn: ['Эффекты включены', 'Ефекти увімкнено', 'Effects on'],
  fxOff: ['Эффекты выключены', 'Ефекти вимкнено', 'Effects off'],
  soundOff: ['Звук выключен', 'Звук вимкнено', 'Sound off'],
  soundOn: ['Звук включён', 'Звук увімкнено', 'Sound on'],
};

// Реплики: [русский, украинский, английский]. Выбираются случайно и без повторов подряд.
const LINES = {
  // охранник у свежего граффити
  guardArt: [
    ['Опять этот лисёнок!', 'Знову це лисеня!', 'That fox again!'],
    ['Приём! Везите серую краску!', 'Прийом! Везіть сіру фарбу!', 'Come in! Bring the grey paint!'],
    ['Мэр нас уволит…', 'Мер нас звільнить…', 'The mayor will fire us…'],
    ['А красиво… то есть безобразие!', 'А гарно… тобто неподобство!', 'Pretty… I mean, outrageous!'],
    ['Центральная, они уже тут!', 'Центральна, вони вже тут!', 'Control, they are already here!'],
    ['Ещё не высохло. Он где-то рядом…', 'Ще не висохло. Він десь поруч…', 'Still wet. They must be close…'],
    ['Я отвернулся на минуту!', 'Я відвернувся на хвилину!', 'I looked away for one minute!'],
    ['Вчера же только закрасили!', 'Учора ж тільки зафарбували!', 'We painted over this yesterday!'],
    ['Кто напишет отчёт? Опять я?', 'Хто напише звіт? Знову я?', 'Who writes the report? Me again?'],
    ['Руки бы оторвать. Талантливые.', 'Руки б відірвати. Талановиті.', 'Cursed hands. Gifted, but cursed.'],
    ['Так. Я этого не видел.', 'Так. Я цього не бачив.', 'Right. I never saw this.'],
    ['Тьфу, весь палец в краске!', 'Тьху, увесь палець у фарбі!', 'Ugh, paint all over my finger!'],
    ['Дочке бы понравилось. Мне — нет!', 'Доньці б сподобалося. Мені — ні!', 'My kid would love it. I do not!'],
    ['Сфоткаю. Для протокола, конечно.', 'Сфоткаю. Для протоколу, звісно.', 'One photo. For the report, of course.'],
    ['Ровненько… Тьфу, о чём я.', 'Рівненько… Тьху, про що це я.', 'Clean lines… What am I saying.'],
    ['Сколько можно-то?!', 'Та скільки можна?!', 'How much more of this?!'],
    ['Минус премия.', 'Мінус премія.', 'There goes my bonus.'],
    ['«Бетон-7» такое не перекроет…', '«Бетон-7» таке не перекриє…', '“Concrete-7” won’t cover that…'],
    ['Объект испорчен. Или украшен. Уточняю.', 'Об’єкт зіпсовано. Чи прикрашено. Уточнюю.', 'Object damaged. Or improved. Checking.'],
    ['Три смены до пенсии, и вот опять.', 'Три зміни до пенсії, і ось знову.', 'Three shifts to retirement, and now this.'],
  ],
  // погнался за прохожим
  guardWrong: [
    ['Стоять! Это ты рисовал?', 'Стояти! Це ти малював?', 'Freeze! Did you paint this?'],
    ['Ага, попался!', 'Ага, попався!', 'Aha, gotcha!'],
    ['Эй! Руки покажи!', 'Гей! Руки покажи!', 'Hey! Show me your hands!'],
    ['Вот он, художник!', 'Ось він, художник!', 'There’s our artist!'],
    ['Стой, хулиган!', 'Стій, хулігане!', 'Stop right there, vandal!'],
  ],
  // вернулся ни с чем
  guardMistake: [
    ['Не тот. Обознался.', 'Не той. Обізнався.', 'Wrong guy. My bad.'],
    ['Просто прохожий. Неловко вышло.', 'Просто перехожий. Незручно вийшло.', 'Just a passer-by. Awkward.'],
    ['Ложная тревога: на автобус бежали.', 'Хибна тривога: бігли на автобус.', 'False alarm: running for the bus.'],
    ['Это был кефир, а не краска.', 'То був кефір, а не фарба.', 'It was milk, not paint.'],
    ['Бегает быстро. Но не наш клиент.', 'Бігає швидко. Але не наш клієнт.', 'Fast runner. Not our vandal though.'],
    ['В тубусе был чертёж. Извинился.', 'У тубусі було креслення. Вибачився.', 'It was a blueprint tube. I apologised.'],
    ['Отпустил. Руки чистые.', 'Відпустив. Руки чисті.', 'Let them go. Clean hands.'],
    ['Оказалось, сосед моей тёщи…', 'Виявилося, сусід моєї тещі…', 'Turns out it’s my in-laws’ neighbour…'],
    ['Ошибочка вышла. Никому ни слова.', 'Помилочка вийшла. Нікому ані слова.', 'Small mistake. Not a word to anyone.'],
    ['Там просто фотографировали…', 'Там просто фотографували…', 'They were only taking a photo…'],
    ['Зря бежал. Ещё и бок колет.', 'Дарма біг. Ще й у боці коле.', 'Ran for nothing. Now I’ve got a stitch.'],
    ['Алиби железное: собаку выгуливали.', 'Алібі залізне: собаку вигулювали.', 'Solid alibi: walking the dog.'],
  ],
  // услышал шаги
  guardHear: [
    ['Кто там?', 'Хто там?', 'Who’s there?'],
    ['Шаги?..', 'Кроки?..', 'Footsteps?..'],
    ['Эй, кто ходит?', 'Гей, хто ходить?', 'Hey, who’s walking there?'],
    ['Послышалось?', 'Почулося?', 'Did I hear something?'],
    ['Есть тут кто?', 'Є тут хто?', 'Anybody here?'],
  ],
  // заметил следы на снегу
  guardTrack: [
    ['Следы! Свежие.', 'Сліди! Свіжі.', 'Tracks! Fresh ones.'],
    ['Лисьи лапы? Тут, в городе?', 'Лисячі лапи? Тут, у місті?', 'Fox paws? In the city?'],
    ['Так-так, кто тут ходил…', 'Так-так, хто тут ходив…', 'Well, well, who walked here…'],
    ['Снег всё помнит.', 'Сніг усе пам’ятає.', 'Snow never lies.'],
    ['Следы ещё не замело…', 'Сліди ще не замело…', 'Not snowed over yet…'],
    ['Ага. Сейчас найдём.', 'Ага. Зараз знайдемо.', 'Aha. Let’s see where this goes.'],
  ],
  // след оборвался
  guardTrackEnd: [
    ['След простыл.', 'Слід прохолов.', 'The trail went cold.'],
    ['Замело. Вот зараза.', 'Замело. От халепа.', 'Snowed over. Blast.'],
    ['И куда он делся? Улетел?', 'І куди він подівся? Полетів?', 'Where did they go? Fly away?'],
    ['Дальше не мой участок.', 'Далі не моя ділянка.', 'Past here, not my beat.'],
  ],
  // следы ведут к лестнице
  guardLadder: [
    ['На крышу полез… Я туда не полезу.', 'На дах поліз… Я туди не полізу.', 'Up the ladder… Not me, thanks.'],
    ['Лестница. Ну конечно, лестница.', 'Драбина. Ну звісно, драбина.', 'A ladder. Of course it’s a ladder.'],
    ['Высоко. Подожду тут.', 'Високо. Зачекаю тут.', 'Too high. I’ll wait here.'],
  ],
  // служака вызывает крышу
  guardRadio: [
    ['Крыша, приём! К тебе гость, у лестницы.', 'Дах, прийом! До тебе гість, біля драбини.', 'Roof, come in! You’ve got company by the ladder.'],
    ['Верхний, он полез к тебе. Встречай.', 'Верхній, він поліз до тебе. Зустрічай.', 'Topside, they’re coming up. Say hello.'],
    ['Всем, кто наверху: проверить лестницу!', 'Усім, хто нагорі: перевірити драбину!', 'Anyone up there: check the ladder!'],
  ],
  // ответ с крыши
  roofAnswer: [
    ['Принял. Иду смотреть.', 'Прийняв. Іду дивитися.', 'Copy. Going to look.'],
    ['Понял… А я только присел.', 'Зрозумів… А я щойно присів.', 'Roger… I’d only just sat down.'],
    ['Уже бегу!', 'Уже біжу!', 'On my way!'],
  ],
  // на крыше никого нет
  guardRadioNone: [
    ['Крыша, приём… Крыша?.. Никого.', 'Дах, прийом… Дах?.. Нікого.', 'Roof, come in… Roof?.. Nobody.'],
    ['Наверху пусто. Опять экономят на людях.', 'Нагорі порожньо. Знову економлять на людях.', 'No one up there. Budget cuts again.'],
  ],
  // батарейка села
  guardRadioDead: [
    ['Приём!.. Приём!.. Опять села.', 'Прийом!.. Прийом!.. Знову сіла.', 'Come in!.. Come in!.. Dead again.'],
    ['Батарейка всё. Как и моё терпение.', 'Батарейка все. Як і моє терпіння.', 'Battery’s gone. So is my patience.'],
  ],
  // перекличка постов
  guardRollCall: [
    ['Всем постам: доложить обстановку!', 'Усім постам: доповісти обстановку!', 'All posts, report in!'],
    ['Перекличка. Кто где стоит?', 'Перекличка. Хто де стоїть?', 'Roll call. Who’s where?'],
    ['Первый, второй, вы не спите?', 'Перший, другий, ви не спите?', 'One, two, are you awake?'],
  ],
  // пересменка
  guardMeet: [
    ['Пересменка! Все ко мне.', 'Перезмінка! Усі до мене.', 'Shift change! Over here, everyone.'],
    ['Мужики, перекур!', 'Хлопці, перекур!', 'Fellas, break time!'],
  ],
  guardChat: [
    ['Говорят, серую краску опять завезли.', 'Кажуть, сіру фарбу знову завезли.', 'I hear more grey paint came in.'],
    ['А мне тот лисёнок нравится. Только тс-с.', 'А мені те лисеня подобається. Тільки тс-с.', 'I kind of like that fox. Don’t tell.'],
    ['Жена спрашивает, когда домой.', 'Дружина питає, коли додому.', 'My wife asks when I’m coming home.'],
    ['Слышал? На крыше кошка живёт.', 'Чув? На даху кішка живе.', 'Did you know a cat lives on the roof?'],
    ['Премию обещали. В бетоне.', 'Премію обіцяли. У бетоні.', 'They promised a bonus. In concrete.'],
    ['Тихая ночь. Слишком тихая.', 'Тиха ніч. Занадто тиха.', 'Quiet night. Too quiet.'],
  ],
  // погас свет
  guardDark: [
    ['Эй, кто свет вырубил?', 'Гей, хто світло вимкнув?', 'Hey, who cut the lights?'],
    ['Опять щиток. Сейчас гляну.', 'Знову щиток. Зараз гляну.', 'That box again. I’ll check it.'],
    ['Темно, как в банке с битумом.', 'Темно, як у банці з бітумом.', 'Dark as a tin of tar.'],
  ],
  // включил обратно
  guardLight: [
    ['Да будет свет. И замок.', 'Хай буде світло. І замок.', 'Let there be light. And a lock.'],
    ['Готово. Кто оставил щиток открытым?', 'Готово. Хто лишив щиток відчиненим?', 'Done. Who left this open?'],
  ],
  // следы ведут к укрытию
  guardCover: [
    ['Следы ведут прямо сюда…', 'Сліди ведуть просто сюди…', 'The tracks lead right here…'],
    ['Кто-то там есть?', 'Там хтось є?', 'Is somebody in there?'],
    ['Вылезай, простудишься.', 'Вилазь, застудишся.', 'Come out, you’ll catch a cold.'],
    ['Хм. Отсюда следов уже нет.', 'Хм. Звідси слідів уже нема.', 'Hm. No tracks leaving this spot.'],
  ],
  // нашёл героя в укрытии
  guardFound: [
    ['АГА!', 'АГА!', 'AHA!'],
    ['Нашёлся!', 'Знайшовся!', 'Found you!'],
    ['Ой! Он правда там!', 'Ой! Він справді там!', 'Whoa! Somebody IS in there!'],
  ],
  // в укрытии пусто
  guardEmpty: [
    ['Пусто. Показалось.', 'Порожньо. Здалося.', 'Empty. My mistake.'],
    ['Никого. Только холодно.', 'Нікого. Тільки холодно.', 'Nobody. Just cold air.'],
    ['Чисто. Ну, относительно.', 'Чисто. Ну, відносно.', 'All clear. Well, sort of.'],
  ],
  // не стал заглядывать
  guardShrug: [
    ['Не полезу. Мне за это не платят.', 'Не полізу. Мені за це не платять.', 'Not looking in there. Not paid enough.'],
    ['Да это кошка, наверное.', 'Та це кішка, мабуть.', 'Probably just a cat.'],
    ['Постою и пойду.', 'Постою та піду.', 'I’ll stand here a bit and go.'],
  ],
  // ленивый скучает
  idle_lazy: [
    ['Эх, присесть бы…', 'Ех, присісти б…', 'If only there were a bench…'],
    ['Кофе остыл.', 'Кава охолола.', 'My coffee went cold.'],
    ['До утра ещё пять часов…', 'До ранку ще п’ять годин…', 'Five more hours till morning…'],
    ['Постою ещё минутку. Или десять.', 'Постою ще хвилинку. Чи десять.', 'One more minute. Or ten.'],
  ],
  // новичок нервничает
  idle_rookie: [
    ['Всё спокойно! Наверное.', 'Усе спокійно! Мабуть.', 'All quiet! I think.'],
    ['Первая смена. Не облажайся.', 'Перша зміна. Не зганьбись.', 'First shift. Don’t mess up.'],
    ['Рация включена? Включена.', 'Рація увімкнена? Увімкнена.', 'Is the radio on? It’s on.'],
    ['Это что, тень? А, моя.', 'Це що, тінь? А, моя.', 'Is that a shadow? Oh, mine.'],
  ],
  // ценитель мечтает
  idle_fan: [
    ['Какая стена пропадает…', 'Яка стіна пропадає…', 'What a waste of a wall…'],
    ['Серый — это даже не цвет.', 'Сірий — це навіть не колір.', 'Grey is hardly even a colour.'],
    ['Сюда бы бирюзового.', 'Сюди б бірюзового.', 'This could use some turquoise.'],
    ['В отпуск — только по музеям.', 'У відпустку — тільки по музеях.', 'Next holiday: museums only.'],
  ],
  // служака бдит
  idle_veteran: [
    ['Двадцать лет на посту.', 'Двадцять років на посту.', 'Twenty years on duty.'],
    ['Мышь не проскочит.', 'Миша не проскочить.', 'Not even a mouse gets by.'],
    ['Чую краску.', 'Чую фарбу.', 'I smell paint.'],
    ['Порядок должен быть.', 'Порядок має бути.', 'There shall be order.'],
  ],
  // ленивый у граффити
  art_lazy: [
    ['Это теперь ещё и отчёт писать…', 'Це тепер ще й звіт писати…', 'Now I have to write this up…'],
    ['Пусть утренняя смена разбирается.', 'Хай ранкова зміна розбирається.', 'Morning shift can deal with it.'],
    ['Если отвернуться, его как бы нет.', 'Якщо відвернутися, його ніби нема.', 'If I look away, it isn’t there.'],
  ],
  // новичок у граффити
  art_rookie: [
    ['Что по инструкции?! Где инструкция?!', 'Що за інструкцією?! Де інструкція?!', 'What does the manual say?!'],
    ['Этого тут не было! Или было?', 'Цього тут не було! Чи було?', 'That wasn’t here! Was it?'],
    ['Только не на моей смене!', 'Тільки не на моїй зміні!', 'Not on my shift!'],
  ],
  // ценитель у граффити
  art_fan: [
    ['Какая линия! Какая рука!', 'Яка лінія! Яка рука!', 'What a line! What a hand!'],
    ['Цвет смелый. Одобряю.', 'Колір сміливий. Схвалюю.', 'Bold colour. I approve.'],
    ['Подтёк к месту. Очень к месту.', 'Патьок до речі. Дуже до речі.', 'That drip is perfect. Just perfect.'],
    ['Я никому не скажу.', 'Я нікому не скажу.', 'I won’t tell a soul.'],
    ['Вот это я понимаю, фасад.', 'Оце я розумію, фасад.', 'Now that’s what I call a façade.'],
    ['Постою ещё. Ради искусства.', 'Постою ще. Заради мистецтва.', 'I’ll stay a bit. For art’s sake.'],
  ],
  // служака у граффити
  art_veteran: [
    ['Краска свежая. Далеко не ушёл.', 'Фарба свіжа. Далеко не втік.', 'Fresh paint. They can’t be far.'],
    ['В девяносто восьмом рисовали хуже.', 'У дев’яносто восьмому малювали гірше.', 'They painted worse back in ’98.'],
    ['Всем постам: усилить бдительность!', 'Усім постам: посилити пильність!', 'All posts: stay sharp!'],
  ],
  // прохожий у граффити
  folkArt: [
    ['Ого! Вчера этого не было!', 'Ого! Учора цього не було!', 'Whoa! That wasn’t here yesterday!'],
    ['Вот это да…', 'Оце так…', 'Would you look at that…'],
    ['Так, это в сторис.', 'Так, це в сторіс.', 'OK, this goes in my stories.'],
    ['Лучше, чем голая стена.', 'Краще, ніж гола стіна.', 'Beats a bare wall.'],
    ['Кто автор? Жму руку!', 'Хто автор? Тисну руку!', 'Who made this? Respect!'],
    ['Ещё капает! Свежак!', 'Ще капає! Свіжак!', 'Still dripping! Fresh!'],
    ['Наконец-то есть на что смотреть.', 'Нарешті є на що дивитися.', 'Finally something to look at.'],
    ['Мне бы такое на кухню.', 'Мені б таке на кухню.', 'I’d put that in my kitchen.'],
    ['Хм. А мне нравится.', 'Хм. А мені подобається.', 'Hm. I actually like it.'],
    ['Побегу всем расскажу!', 'Побіжу всім розкажу!', 'I’m telling everyone!'],
    ['Почерк разборчивее, чем у врача.', 'Почерк розбірливіший, ніж у лікаря.', 'Easier to read than my doctor.'],
    ['Тсс. Я ничего не видел.', 'Тсс. Я нічого не бачив.', 'Shh. I saw nothing.'],
  ],
  // бригада пришла закрашивать
  crewBuff: [
    ['Было пёстро, станет положено.', 'Було строкато, стане як годиться.', 'Was colourful, now regulation.'],
    ['Серенький, мой серенький…', 'Сіренький, мій сіренький…', 'Grey, my lovely grey…'],
    ['Ничего личного, наряд-заказ.', 'Нічого особистого, наряд-замовлення.', 'Nothing personal, just a work order.'],
    ['Тут и закрашивать-то жалко… краску.', 'Тут і зафарбовувати шкода… фарбу.', 'Such a waste… of grey paint.'],
  ],
  // бригада перед отличной работой
  crewAwe: [
    ['Не. На такое рука не поднимется.', 'Ні. На таке рука не підніметься.', 'Nope. Can’t do it. Too good.'],
    ['Скажу, что краска кончилась.', 'Скажу, що фарба скінчилася.', 'I’ll say we ran out of paint.'],
    ['Я такое в музее видел. За деньги.', 'Я таке в музеї бачив. За гроші.', 'I paid to see worse in a museum.'],
  ],
  // райтер ещё у стены
  crewWait: [
    ['Вы закончили? Я подожду.', 'Ви закінчили? Я зачекаю.', 'Are you done? I can wait.'],
    ['Мне тут закрасить надо… потом.', 'Мені тут зафарбувати треба… потім.', 'I’m supposed to grey this… later.'],
  ],
  // бригаду спугнули
  crewScared: [
    ['Мне за это не доплачивают!', 'Мені за це не доплачують!', 'They don’t pay me enough!'],
    ['Кто здесь?! Ухожу, ухожу!', 'Хто тут?! Іду, іду!', 'Who’s there?! I’m going, I’m going!'],
  ],
  // прохожий в ожившем квартале
  folkWalk: [
    ['Хорошо тут стало. Живо.', 'Гарно тут стало. Жваво.', 'It’s nice here now. Alive.'],
    ['Специально кругом пошёл, посмотреть.', 'Навмисно кружляю, щоб подивитися.', 'I took the long way just to see this.'],
    ['Раньше тут даже фонари скучали.', 'Раніше тут навіть ліхтарі нудьгували.', 'Even the lamp posts used to be bored here.'],
    ['Встретимся у лисёнка!', 'Зустрінемося біля лисеняти!', 'Meet you by the fox!'],
    ['Квартиры тут теперь подорожают…', 'Квартири тут тепер подорожчають…', 'There goes the cheap rent…'],
  ],
  // прохожего погнали
  folkFlee: [
    ['Это не я!', 'Це не я!', 'It wasn’t me!'],
    ['Мне только посмотреть!', 'Мені тільки подивитися!', 'I was just looking!'],
    ['Ай! За что?!', 'Ай! За що?!', 'Hey! What did I do?!'],
    ['Я вообще с работы иду!', 'Я взагалі з роботи йду!', 'I’m just coming home from work!'],
    ['Помогите, охрана! А, это вы…', 'Рятуйте, охорона! А, це ви…', 'Help, security! Oh, that’s you…'],
  ],
};

// Советы движения перед кварталом, по порядку кварталов
const MOVE_TIPS = [
  ['ленивый в укрытия не заглядывает — прячься смело', 'ледачий у схованки не зазирає — ховайся сміливо', 'the slacker never checks hiding places'],
  ['баллон, брошенный подальше, уводит охрану от стены', 'балон, кинутий подалі, відводить охорону від стіни', 'a can thrown far away pulls guards off your wall'],
  ['ценитель тревогу не поднимает — пусть любуется', 'поціновувач тривоги не здіймає — хай милується', 'the art lover raises no alarm, let them stare'],
  ['на крыше служака: в бочке с водой он не найдёт', 'на даху служака: у бочці з водою не знайде', 'old hand on the roof: the water tank is safe'],
  ['снег: возвращайся по своим следам с Shift', 'сніг: повертайся по своїх слідах із Shift', 'snow: sneak (Shift) back over your own prints'],
  ['стен много: сначала дальние от служаки', 'стін багато: спершу далекі від служаки', 'many walls: start far from the old hand'],
  ['охрана не лазит по лестницам — смени этаж', 'охорона не лазить по драбинах — зміни поверх', 'guards don’t climb: switch floors'],
  ['под тарелкой слышно рацию всего квартала', 'під тарілкою чути рацію всього кварталу', 'the dish picks up every radio nearby'],
  ['жарко: следи за радаром, пока рисуешь', 'гаряче: стеж за радаром, поки малюєш', 'it’s hot tonight: watch the radar while painting'],
  ['лестниц тут много — уходи поверху', 'драбин тут багато — тікай верхом', 'plenty of ladders: escape over the roofs'],
  ['не везде нужен размах: быстрый тег тоже работа', 'не всюди потрібен розмах: швидкий тег теж робота', 'not every wall needs to be big: a quick tag counts'],
];

// Вывески на домах
const SIGNS = {
  foundry: [['ЦЕХ {0}', 'ЦЕХ {0}', 'SHOP {0}']],
  depot: [['ТРАМВАЙНОЕ ДЕПО', 'ТРАМВАЙНЕ ДЕПО', 'TRAM DEPOT']],
  market: [['РЫБА', 'РИБА', 'FISH'], ['ХЛЕБ', 'ХЛІБ', 'BREAD'], ['ОВОЩИ', 'ОВОЧІ', 'VEGGIES'], ['МЁД', 'МЕД', 'HONEY'], ['СЫР', 'СИР', 'CHEESE'], ['СПЕЦИИ', 'СПЕЦІЇ', 'SPICES'], ['ЦВЕТЫ', 'КВІТИ', 'FLOWERS']],
  quay: [['ПРИЧАЛ {0}', 'ПРИЧАЛ {0}', 'PIER {0}']],
  tank: [['БЕТОН-7', 'БЕТОН-7', 'CONCRETE-7']],
  freight: [['СКЛАД {0}', 'СКЛАД {0}', 'DEPOT {0}']],
  estate: [['ПОДЪЕЗД {0}', 'ПІД’ЇЗД {0}', 'ENTRANCE {0}']],
  campus: [['КОРПУС {0}', 'КОРПУС {0}', 'HALL {0}']],
  tower: [['ЭФИР', 'ЕФІР', 'ON AIR']],
  cityhall: [['МЭРИЯ', 'МЕРІЯ', 'CITY HALL']],
  avenue: [['КОФЕ', 'КАВА', 'COFFEE'], ['КНИГИ', 'КНИГИ', 'BOOKS'], ['ПИЦЦА', 'ПІЦА', 'PIZZA'], ['КИНО', 'КІНО', 'CINEMA'], ['ВИНИЛ', 'ВІНІЛ', 'VINYL'], ['ОПТИКА', 'ОПТИКА', 'OPTICS'], ['АПТЕКА', 'АПТЕКА', 'PHARMACY']],
};

const langIndex = () => Math.max(0, LANGS.indexOf(Settings.lang));
const loc = triple => triple[langIndex()];
const fill = (s, args) => args.length ? s.replace(/\{(\d)\}/g, (_, i) => args[i]) : s;
const tr = (key, ...args) => fill(loc(STR[key]), args);
const sign = (theme, n, ...args) => fill(loc(SIGNS[theme][n % SIGNS[theme].length]), args);

// Случайная реплика: колода перемешивается, и пока не кончится — повторов нет.
const sayDecks = {};
let saidLast = null;
function randomLine(kind) {
  const deck = sayDecks[kind] ||= [];
  if (!deck.length) {
    deck.push(...LINES[kind]);
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    if (deck.length > 1 && deck[deck.length - 1] === saidLast) deck.unshift(deck.pop());
  }
  saidLast = deck.pop();
  return loc(saidLast);
}

function applyLang() {
  document.title = tr('docTitle');
  document.documentElement.lang = Settings.lang;
}
