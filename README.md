**[Українська](#українська)** · **[Русский](#русский)** · **[English](#english)**

---

<a id="українська"></a>

# ПАТЬОК — нічна зміна

2D-гра про графіті та стелс. Мер Бетонов запустив програму «Чистий фасад», а ти — райтер із руху під знаком бірюзового лисеняти **ТОСА ФЕБА**.

**[▶ Грати в браузері](https://well7420.github.io/drip-tosa-feba/)**

**Запуск:** подвійний клік по `index.html` (Chrome, Edge, Firefox). Встановлення та сервер не потрібні.

## Керування

| Де | Клавіші |
|---|---|
| Вулиця | A/D — іти, Shift — тихо, W/S — драбина, E — малювати, F — сховатися (бак, а на даху труба, короб, бочка, голубник), G — кинути порожній балон, Q — чуття: ескізи та схованки, Esc — пауза |
| Біля стіни | ЛКМ — фарбувати, ПКМ + миша вгору-вниз (або R + миша) — збовтати, 1/2/3 — насадка (4 — перо, якщо знайшов), коліщатко — колір, Enter — наступний шар / здати, Пробіл — відійти |
| Вільна стіна | C — очистити, S — зберегти PNG, T — трафарет зі своєї картинки (або перетягни файл у вікно) |
| Після здачі | C — малювати далі; E біля готової роботи — доопрацювати |
| Меню | ↑/↓ та Enter — вибір, ←/→ — гортати фотоальбом |
| Усюди | M — звук, V — ефекти (вимкніть на слабкому ПК) |

## Меню

- **Рівні** — 11 кварталів, відкриваються по черзі (у налаштуваннях можна відкрити всі одразу).
- **Вільна прогулянка** — одна довга вулиця зі стінами з усіх кварталів і чистими стінами, без охорони. C біля стіни — стерти.
- **Вільна стіна** — одна чиста стіна, можна зберегти PNG.
- **Фотоальбом** — знімки зданих робіт із датою, кварталом та оцінкою. Зберігаються останні 48.
- **Мова** — українська, російська, англійська. Змінюється все: інтерфейс, репліки, вивіски, листівки й самі графіті.
- **Налаштування** — місячні промені, відбиття, світіння, опади, тіні; погода (за кварталом, дощ, сніг, листопад, ясно); вигляд чуття біля стіни (неон або рентген); гучність загальна, музики та ефектів.

## Репутація та гардероб

Репутація — сума найкращих результатів кварталів. Вона відкриває куртки, фарби (лайм, рожевий, мідь), підписи під роботами, поради руху перед кварталом і дозорних, які 12 секунд показують охорону на старті. Усе вдягається в пункті меню «Гардероб». Пороги — `REP_TIERS` у `js/rep.js`.

## Наскільки ризикувати

Біля незайманої стіни кварталу гра пропонує два варіанти. Там, де задуманий тег, можна зробити великий шматок (репутація ×1,8). Де задуманий шматок, трафарет або валик, можна обійтися швидким тегом (×0,5). На прогулянці вибору немає.

Коли охоронець починає тебе помічати, але ще не женеться, камера здригається й чути «ох». Біля стіни замість цього спалахує жовта рамка.

## Види робіт

- **Тег** — підпис, веди струмінь по лініях.
- **Шматок** — спочатку заливка, потім обведення.
- **Трафарет** — фарба проходить лише в прорізи. Лисеня — з трьох шарів: голова, очі з носом, щічки з відблисками.
- **Валик** — фарбує, лише поки катаєш. Контур літер лишається на готовій роботі.

Позначка на смузі «Зафарбовано» показує, коли шар можна здати. Бірюзові кільця позначають місця, де фарби бракує.

Стиль брудний, вуличний: літери криві, фарба тече. Патьоки не штрафуються, а додають очки за почерк (до +120).
Оцінка S/A/B/C залежить лише від охайності: її вирішує найгірший показник (зафарбованість або точність) найслабшого шару. Швидкість, непомітність і патьоки додають очки, але літеру не змінюють.

**Чуття та доопрацювання.** Q біля стіни — чуття: блакитним світиться, де порожньо, жовтим — де мало фарби (вигляд — неоновий контур або рентген — змінюється в налаштуваннях). На екрані оцінки «Розбір» показує прогалини та клякси. Здану роботу можна доопрацювати: оцінка лише зростає, у репутацію йде різниця. Три S поспіль і більше — серія та золота рамка в альбомі.
Обведення можна намалювати заздалегідь — воно зарахується. Кольори можна змішувати, але основний колір попереднього шару для наступного не підходить.
Охорона, помітивши готову роботу, доповідає по рації: +150 репутації, але всі насторожуються.
Охоронець підбігає подивитися на свіжу роботу. Іноді приходить перехожий, і його можуть сплутати з тобою: один охоронець побіжить секунд на п’ять.
Після здачі під стіною лишаються порожні балони — підбери їх, у кишені влазить 7.
Шипіння балона та кроки чує охорона: Shift — тихо, дощ глушить, дах, сніг і листя видають. Поки ти дивишся в стіну, світ не зупиняється — стеж за радаром унизу.

## Бригада, випробування, знахідки

- **Бригада мера.** До роботи з оцінкою C через пів хвилини прийде робітник і закатає її в сірий: очки за неї пропадуть, стіну можна розписати знову. Сполохай його дзвоном балона (G) — повернеться пізніше. Перед оцінкою S він зніме кепку: +50.
- **Випробування** вмикаються перед стартом уже пройденого кварталу, по +300 за кожне: жодної погоні, без балонів, одним кольором (без обведення та деталей), за три хвилини. Можна брати кілька одразу.
- **Знахідки.** На дахах трьох кварталів сховані валізки: каліграфічне перо, хром і неон. Чуття (Q) підсвічує їх.
- **Зафарбований квартал оживає:** у вікнах спалахує світло, з’являються чужі теги та перехожі.
- **Фінал** — дах мерії: одна величезна стіна з трьох частин і шість охоронців.

## Охорона

| Хто | Як упізнати | Повадки |
|---|---|---|
| Ледачий | живіт і стаканчик кави | подовгу стоїть (6–9 с), погано чує, рано кидає погоню, у схованки не зазирає |
| Новачок | жовтий жилет | чує кожен шурхіт, хапає перехожих, по слідах може піти не в той бік |
| Поціновувач | бірюзовий шарф | дивиться на графіті 5–7 с і не здіймає тривоги (+200 репутації) |
| Служака | червоний околиш і сиві вуса | бачить найдалі, завжди йде по сліду, перевіряє схованки й по рації кличе охоронця з даху, якщо слід веде до драбини |

Хто чергує, видно перед початком кварталу; на вулиці характер підкаже чуття (Q).

**Сліди на снігу.** Де йде сніг, за тобою лишаються відбитки, і охорона йде по них — навіть до бака, в якому ти сидиш. Через пів хвилини слід замітає, після тихого кроку (Shift) — удвічі швидше. По своїх же слідах тихим кроком нових не лишаєш: так можна повести охорону до порожньої драбини (+100). Якщо знайшли в схованці, охоронець на секунду губиться: тікай. Від сліду відвертає дзвін балона.

**Ліхтарі.** Кожен захід — жереб: найчастіше ліхтарі горять як звичайно, іноді не горять зовсім, а іноді щиток на стіні не замкнений, і світло можна вимкнути (E біля щитка, Q його підсвітить). У темряві охорона на вулиці бачить гірше, але чує краще. Вимкнене світло скоро прийдуть лагодити. Шанси — `LIGHTS` у `js/world.js`.

**Випадковості.** Кожен захід трохи інший, випадає не більше двох: перезмінка (охорона сходиться побалакати), туман, забута драбинка (рипить, із Shift тихіше), кішка, що спить на даху (не буди: Shift), салют (глушить кроки). Шанси — `CHANCE` у `js/chance.js`.

**Рація та схованки.** Рації служаки вистачає на два виклики. Зі схованки поруч із ним можна підслухати, де інші. У бочці не знайдуть, але нічого не видно; за вентиляцією видно, але не чути; супутникова тарілка ловить рацію звідусіль.

## Як розширювати

- Новий квартал — `js/levels.js` (стіни, охорона та її `kind`, схованки, `theme`, `weather`).
- Тексти, репліки та вивіски трьома мовами — `js/i18n.js`.
- Вигляд будинків — `js/scenery.js`, листівки — `js/posters.js`.
- Оформлення (шрифт, кольори, кнопки, картки, перемикачі) — `js/ui.js`; екрани перед кварталом, оцінки, проходження, паузи — `js/screens.js`.
- Меню та налаштування — `js/menu.js`, `js/settings.js`; герой — `js/hero.js`; охорона та перехожі — `js/world.js` (характери — `TRAITS`).
- Новий ескіз — `js/designs.js` (`Designs.piece('СЛОВО')` працює з будь-яким текстом).
- Репутація, гардероб, підписи та вибір варіанта на стіні — `js/rep.js`; куртки — `JACKETS` у `js/hero.js`; поради руху — `MOVE_TIPS` у `js/i18n.js`.
- Фізика фарби та оцінка — `js/paint.js` (частота патьоків — `DRIP_RATE`).
- Фотоальбом — `js/album.js`; бригада та випробування — `CREW` і `TRIALS` у `js/world.js`; знахідки — поле `loot` у `js/levels.js`.
- Графіка вулиці — `js/scene.js`, опади та шейдер місяця — `js/fx.js`, логотип-лисеня — `drawFox` у `js/designs.js`.

---

<a id="русский"></a>

# ПОДТЁК — ночная смена

2D-игра про граффити и стелс. Мэр Бетонов запустил программу «Чистый фасад», а ты — райтер из движения под знаком бирюзового лисёнка **ТОСА ФЕБА**.

**[▶ Играть в браузере](https://well7420.github.io/drip-tosa-feba/)**

**Запуск:** двойной клик по `index.html` (Chrome, Edge, Firefox). Установка и сервер не нужны.

## Управление

| Где | Клавиши |
|---|---|
| Улица | A/D — идти, Shift — тихо, W/S — лестница, E — рисовать, F — спрятаться (бак, а на крыше труба, короб, бочка, голубятня), G — бросить пустой баллон, Q — чутьё: эскизы и укрытия, Esc — пауза |
| У стены | ЛКМ — красить, ПКМ + мышь вверх-вниз (или R + мышь) — взболтать, 1/2/3 — насадка (4 — перо, если нашёл), колесо — цвет, Enter — следующий слой / сдать, Пробел — отойти |
| Свободная стена | C — очистить, S — сохранить PNG, T — трафарет из своей картинки (или перетащи файл в окно) |
| После сдачи | C — продолжить рисовать; E у готовой работы — доработать |
| Меню | ↑/↓ и Enter — выбор, ←/→ — листать фотоальбом |
| Везде | M — звук, V — эффекты (выключите на слабом ПК) |

## Меню

- **Уровни** — 11 кварталов, открываются по очереди (в настройках можно открыть все сразу).
- **Свободная прогулка** — одна длинная улица со стенами из всех кварталов и чистыми стенами, без охраны. C у стены — стереть.
- **Свободная стена** — одна чистая стена, можно сохранить PNG.
- **Фотоальбом** — снимки сданных работ с датой, кварталом и оценкой. Хранятся последние 48.
- **Язык** — украинский, русский, английский. Меняется всё: интерфейс, реплики, вывески, листовки и сами граффити.
- **Настройки** — лунные лучи, отражения, свечение, осадки, тени; погода (по кварталу, дождь, снег, листопад, ясно); вид чутья у стены (неон или рентген); громкость общая, музыки и эффектов.

## Репутация и гардероб

Репутация — сумма лучших результатов кварталов. Она открывает куртки, краски (лайм, розовый, медь), подписи под работами, советы движения перед кварталом и дозорных, которые 12 секунд показывают охрану на старте. Всё надевается в пункте меню «Гардероб». Пороги — `REP_TIERS` в `js/rep.js`.

## Насколько рисковать

У нетронутой стены квартала игра предлагает два варианта. Там, где задуман тег, можно сделать большой кусок (репутация ×1,8). Где задуман кусок, трафарет или валик, можно обойтись быстрым тегом (×0,5). На прогулке выбора нет.

Когда охранник начинает тебя замечать, но ещё не гонится, камера вздрагивает и слышно «ох». У стены вместо этого вспыхивает жёлтая рамка.

## Виды работ

- **Тег** — подпись, веди струю по линиям.
- **Кусок** — сначала заливка, потом обводка.
- **Трафарет** — краска проходит только в прорези. Лисёнок — из трёх слоёв: голова, глаза с носом, щёки с бликами.
- **Валик** — красит, только пока катаешь. Контур букв остаётся на готовой работе.

Метка на полосе «Закрашено» показывает, когда слой можно сдать. Бирюзовые кольца отмечают места, где краски не хватает.

Стиль грязный, уличный: буквы кривые, краска течёт. Подтёки не штрафуются, а добавляют очки за почерк (до +120).
Оценка S/A/B/C зависит только от аккуратности: её решает худший показатель (закрашенность или точность) самого слабого слоя. Скорость, незаметность и подтёки добавляют очки, но букву не меняют.

**Чутьё и доработка.** Q у стены — чутьё: голубым светится, где пусто, жёлтым — где мало краски (вид — неоновый контур или рентген — меняется в настройках). На экране оценки «Разбор» показывает пробелы и кляксы. Сданную работу можно доработать: оценка только растёт, в репутацию идёт разница. Три S подряд и больше — серия и золотая рамка в альбоме.
Обводку можно нарисовать заранее — она засчитается. Цвета можно смешивать, но основной цвет прошлого слоя для следующего не подходит.
Охрана, заметив готовую работу, докладывает по рации: +150 репутации, но все настораживаются.
Охранник подбегает посмотреть на свежую работу. Иногда приходит прохожий, и его могут принять за тебя: один охранник убежит секунд на пять.
После сдачи под стеной остаются пустые баллоны — подбери их, в карманы влезает 7.
Шипение баллона и шаги слышит охрана: Shift — тихо, дождь глушит, крыша, снег и листья выдают. Пока ты смотришь в стену, мир не останавливается — следи за радаром внизу.

## Бригада, испытания, находки

- **Бригада мэра.** К работе с оценкой C через полминуты придёт рабочий и закатает её в серый: очки за неё пропадут, стену можно расписать заново. Спугни его звоном баллона (G) — вернётся позже. Перед оценкой S он снимет кепку: +50.
- **Испытания** включаются перед стартом уже пройденного квартала, по +300 за каждое: ни одной погони, без баллонов, одним цветом (без обводки и деталей), за три минуты. Можно брать несколько сразу.
- **Находки.** На крышах трёх кварталов спрятаны чемоданчики: каллиграфическое перо, хром и неон. Чутьё (Q) подсвечивает их.
- **Закрашенный квартал оживает:** в окнах загорается свет, появляются чужие теги и прохожие.
- **Финал** — крыша мэрии: одна огромная стена из трёх частей и шесть охранников.

## Охрана

| Кто | Как узнать | Повадки |
|---|---|---|
| Ленивый | живот и стаканчик кофе | подолгу стоит (6–9 с), плохо слышит, рано бросает погоню, в укрытия не заглядывает |
| Новичок | жёлтый жилет | слышит каждый шорох, хватает прохожих, по следам может пойти не в ту сторону |
| Ценитель | бирюзовый шарф | смотрит на граффити 5–7 с и не поднимает тревогу (+200 репутации) |
| Служака | красный околыш и седые усы | видит дальше всех, всегда идёт по следу, проверяет укрытия и по рации зовёт охранника с крыши, если след ведёт к лестнице |

Кто дежурит, видно перед началом квартала; на улице характер подскажет чутьё (Q).

**Следы на снегу.** Где идёт снег, за тобой остаются отпечатки, и охрана идёт по ним — даже к баку, в котором ты сидишь. Через полминуты след заметает, после тихого шага (Shift) — вдвое быстрее. По своим же следам тихим шагом новых не оставляешь: так можно увести охрану к пустой лестнице (+100). Если нашли в укрытии, охранник на секунду теряется: беги. От следа отвлекает звон баллона.

**Фонари.** Каждый заход — жребий: чаще фонари горят как обычно, иногда не горят совсем, а иногда щиток на стене не заперт, и свет можно вырубить (E у щитка, Q его подсветит). В темноте охрана на улице видит хуже, но слышит лучше. Вырубленный свет скоро придут чинить. Шансы — `LIGHTS` в `js/world.js`.

**Случайности.** Каждый заход чуть другой, выпадает не больше двух: пересменка (охрана сходится поболтать), туман, забытая стремянка (скрипит, с Shift тише), спящая на крыше кошка (не буди: Shift), салют (глушит шаги). Шансы — `CHANCE` в `js/chance.js`.

**Рация и нычки.** Рации служаки хватает на два вызова. Из укрытия рядом с ним можно подслушать, где остальные. В бочке не найдут, но ничего не видно; за вентиляцией видно, но не слышно; спутниковая тарелка ловит рацию отовсюду.

## Как расширять

- Новый квартал — `js/levels.js` (стены, охрана и её `kind`, укрытия, `theme`, `weather`).
- Тексты, реплики и вывески на трёх языках — `js/i18n.js`.
- Облик домов — `js/scenery.js`, листовки — `js/posters.js`.
- Оформление (шрифт, цвета, кнопки, карточки, переключатели) — `js/ui.js`; экраны перед кварталом, оценки, прохождения, паузы — `js/screens.js`.
- Меню и настройки — `js/menu.js`, `js/settings.js`; герой — `js/hero.js`; охрана и прохожие — `js/world.js` (характеры — `TRAITS`).
- Новый эскиз — `js/designs.js` (`Designs.piece('СЛОВО')` работает с любым текстом).
- Репутация, гардероб, подписи и выбор варианта на стене — `js/rep.js`; куртки — `JACKETS` в `js/hero.js`; советы движения — `MOVE_TIPS` в `js/i18n.js`.
- Физика краски и оценка — `js/paint.js` (частота подтёков — `DRIP_RATE`).
- Фотоальбом — `js/album.js`; бригада и испытания — `CREW` и `TRIALS` в `js/world.js`; находки — поле `loot` в `js/levels.js`.
- Графика улицы — `js/scene.js`, осадки и шейдер луны — `js/fx.js`, логотип-лисёнок — `drawFox` в `js/designs.js`.

---

<a id="english"></a>

# DRIP — night shift

A 2D graffiti stealth game. Mayor Betonov has launched the “Clean Façade” programme, and you are a writer in the crew marked by the turquoise fox, **TOSA FEBA**.

**[▶ Play in the browser](https://well7420.github.io/drip-tosa-feba/)**

**To play:** double-click `index.html` (Chrome, Edge, Firefox). No installation or server needed.

## Controls

| Where | Keys |
|---|---|
| Street | A/D — walk, Shift — sneak, W/S — ladder, E — paint, F — hide (bin, and on roofs a pipe, box, water tank or pigeon loft), G — throw an empty can, Q — sixth sense: sketches and hiding places, Esc — pause |
| At the wall | LMB — paint, RMB + mouse up and down (or R + mouse) — shake, 1/2/3 — cap (4 — nib, once found), wheel — colour, Enter — next layer / hand in, Space — step back |
| Free wall | C — clear, S — save PNG, T — stencil from your own image (or drag a file into the window) |
| After handing in | C — keep painting; E at a finished work — touch it up |
| Menu | ↑/↓ and Enter — select, ←/→ — turn photo album pages |
| Everywhere | M — sound, V — effects (turn off on a slow PC) |

## Menu

- **Levels** — 11 districts, unlocked one by one (settings can unlock them all at once).
- **Free stroll** — one long street with walls from every district plus blank ones, no guards. C at a wall erases it.
- **Free wall** — a single blank wall; you can save it as PNG.
- **Photo album** — photos of handed-in works with date, district and grade. The last 48 are kept.
- **Language** — Ukrainian, Russian, English. Everything changes: interface, voice lines, signs, flyers and the graffiti itself.
- **Settings** — moon rays, reflections, bloom, precipitation, shadows; weather (by district, rain, snow, leaves, clear); sense style at the wall (neon or X-ray); master, music and effects volume.

## Reputation and wardrobe

Reputation is the sum of your best district results. It unlocks jackets, paints (lime, pink, copper), signatures for your pieces, crew advice before each district, and lookouts who show the guards for 12 seconds at the start. Put everything on in the “Wardrobe” menu. The thresholds are `REP_TIERS` in `js/rep.js`.

## How much to risk

At an untouched district wall the game offers two options. Where a tag is planned, you can do a big piece (rep ×1.8). Where a piece, stencil or roller is planned, you can settle for a quick tag (×0.5). There is no choice during a free stroll.

When a guard starts to notice you but is not chasing yet, the camera jolts and you hear a gasp. At the wall a yellow frame flashes instead.

## Kinds of work

- **Tag** — a signature; guide the spray along the lines.
- **Piece** — fill first, then the outline.
- **Stencil** — paint only goes through the cut-outs. The fox has three layers: head, eyes and nose, cheeks and glints.
- **Roller** — paints only while you roll. The letter outline stays on the finished work.

The mark on the “Painted” bar shows when a layer can be handed in. Turquoise rings show where paint is missing.

The style is rough and street: crooked letters, running paint. Drips are not penalised; they add style points (up to +120).
The S/A/B/C grade depends only on neatness: it is set by the worst figure (coverage or accuracy) of the weakest layer. Speed, stealth and drips add points but do not change the letter.

**Sense and touch-ups.** Q at the wall is your sixth sense: bare spots glow blue, thin ones yellow (switch between neon outline and X-ray in settings). On the grade screen, “Review” shows gaps and blots. A handed-in work can be touched up: the grade can only go up, and the difference is added to your rep. Three or more S grades in a row make a streak and a gold frame in the album.
You may paint the outline in advance — it counts. Colours can be mixed, but the main colour of the previous layer does not work for the next one.
A guard who notices a finished work reports it on the radio: +150 rep, but everyone gets more alert.
A guard runs over to look at fresh work. Sometimes a passer-by turns up and gets mistaken for you: one guard runs off for about five seconds.
Empty cans are left under the wall after you hand in — pick them up, your pockets hold 7.
Guards hear the hiss of the can and your steps: Shift is quiet, rain muffles, roofs, snow and leaves give you away. The world does not stop while you face the wall — watch the radar at the bottom.

## City crew, challenges, finds

- **The mayor’s crew.** Half a minute after a C-grade work, a worker arrives and rolls it grey: you lose its points and can paint the wall again. Scare the worker off with the clank of a can (G) — they will be back later. Before an S-grade work they take off their cap: +50.
- **Challenges** can be switched on before starting a district you have already cleared, +300 each: never chased, no thrown cans, one colour (no outline or details), under three minutes. You can take several at once.
- **Finds.** Cases are hidden on the roofs of three districts: a calligraphy nib, chrome and neon. Your sixth sense (Q) highlights them.
- **A painted district comes alive:** windows light up, other people’s tags and passers-by appear.
- **The finale** is the city hall roof: one huge wall in three parts and six guards.

## Guards

| Who | How to spot | Habits |
|---|---|---|
| Slacker | belly and a cup of coffee | stands around for long (6–9 s), hears poorly, gives up the chase early, never checks hiding places |
| Rookie | yellow vest | hears every rustle, grabs passers-by, may follow tracks the wrong way |
| Art lover | turquoise scarf | watches graffiti for 5–7 s and does not raise the alarm (+200 rep) |
| Old hand | red cap band and grey moustache | sees the farthest, always follows tracks, checks hiding places and radios the roof guard if the trail leads to a ladder |

You can see who is on duty before a district starts; on the street your sixth sense (Q) reveals their character.

**Tracks in the snow.** Where it snows, you leave footprints and guards follow them — right up to the bin you are sitting in. Tracks are snowed over in half a minute, twice as fast after sneaking (Shift). Sneaking back over your own prints leaves no new ones, so you can lure a guard to an empty ladder (+100). If you are found in a hiding place, the guard is stunned for a second: run. The clank of a can distracts a guard from the trail.

**Street lights.** Every run is a draw: usually the lights work as normal, sometimes they are out completely, and sometimes the box on the wall is unlocked and you can cut the power (E at the box, Q highlights it). In the dark, street guards see less but hear more. Someone soon comes to fix it. The odds are `LIGHTS` in `js/world.js`.

**Random events.** Every run is a little different, with no more than two of: shift change (guards gather for a chat), fog, a forgotten stepladder (it creaks, Shift is quieter), a cat asleep on the roof (do not wake it: Shift), fireworks (they drown out steps). The odds are `CHANCE` in `js/chance.js`.

**Radio and stashes.** The old hand’s radio is good for two calls. From a hiding place near them you can overhear where the others are. In the water tank you will not be found, but you see nothing; behind the vent you see but hear nothing; the satellite dish picks up the radio from anywhere.

## Extending the game

- New district — `js/levels.js` (walls, guards and their `kind`, hiding places, `theme`, `weather`).
- Texts, voice lines and signs in three languages — `js/i18n.js`.
- Building looks — `js/scenery.js`, flyers — `js/posters.js`.
- UI style (font, colours, buttons, cards, switches) — `js/ui.js`; briefing, grade, completion and pause screens — `js/screens.js`.
- Menu and settings — `js/menu.js`, `js/settings.js`; hero — `js/hero.js`; guards and passers-by — `js/world.js` (personalities — `TRAITS`).
- New sketch — `js/designs.js` (`Designs.piece('WORD')` works with any text).
- Reputation, wardrobe, signatures and the wall choice — `js/rep.js`; jackets — `JACKETS` in `js/hero.js`; crew advice — `MOVE_TIPS` in `js/i18n.js`.
- Paint physics and grading — `js/paint.js` (drip frequency — `DRIP_RATE`).
- Photo album — `js/album.js`; city crew and challenges — `CREW` and `TRIALS` in `js/world.js`; finds — the `loot` field in `js/levels.js`.
- Street graphics — `js/scene.js`, precipitation and moon shader — `js/fx.js`, fox logo — `drawFox` in `js/designs.js`.
