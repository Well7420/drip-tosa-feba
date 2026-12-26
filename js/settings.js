'use strict';
// Настройки игрока; сохраняются вместе с прогрессом.
const Settings = {
  lang: '',       // ru | uk | en; пусто — выбрать по языку браузера
  rays: true,     // лунные лучи
  reflect: true,  // отражения в лужах
  bloom: true,    // свечение фонарей и окон
  rain: true,     // осадки: дождь, снег, листопад
  weather: 'auto', // auto — своя погода у каждого квартала; rain | snow | leaves | clear
  shadows: true,
  sense: 'neon',  // вид подсказки чутья у стены: neon | xray
  master: 0.8,
  music: 0.7,
  sfx: 1,
  unlockAll: false,
};
