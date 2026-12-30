// Clima. Sin enemigos: cada evento cambia algo y ninguno castiga.
// dryMultiplier: que tan rapido se seca la tierra. growth: ritmo de crecimiento. wind: cuanto se mecen las plantas.
export const weatherKinds = {
  clear: { id: 'clear', name: 'Despejado', dryMultiplier: 1, rainPerSecond: 0, growth: 1, wind: 1 },
  rain: { id: 'rain', name: 'Lluvia', dryMultiplier: 0, rainPerSecond: 0.22, growth: 1, wind: 1.4 },
  dust: { id: 'dust', name: 'Polvo', dryMultiplier: 3, rainPerSecond: 0, growth: 1, wind: 2.6 },
  wind: { id: 'wind', name: 'Viento', dryMultiplier: 1.3, rainPerSecond: 0, growth: 1, wind: 3 },
  snow: { id: 'snow', name: 'Nieve', dryMultiplier: 0, rainPerSecond: 0.04, growth: 0.7, wind: 0.6 },
  stars: { id: 'stars', name: 'Estrellas', dryMultiplier: 0.6, rainPerSecond: 0, growth: 1.2, wind: 0.8 },
};

// Peso de los eventos que no dependen de si el planeta es seco o humedo
const extras = { wind: 0.3, snow: 0.12, stars: 0.24 };
export const withExtras = (odds, cold = 0.1) => ({ ...odds, ...extras, snow: 0.04 + cold * 0.4 });

// Al terminar la lluvia sale el arcoiris: todo crece mas rapido un ratito
export const rainbow = { seconds: 28, growth: 1.5 };

const commonDuration = { wind: [18, 26], snow: [24, 34], stars: [24, 32] };
export const durationOf = (config, kind) => config.duration[kind] || commonDuration[kind];

// clearTime: segundos despejado entre eventos [min, max]. forecast: aviso antes del evento.
// Los planetas al azar suman su clima desde model/galaxyGen.js.
export const planetWeather = {
  brote: { clearTime: [60, 100], forecast: 15, odds: withExtras({ rain: 0.6, dust: 0.35 }), duration: { rain: [22, 32], dust: [20, 28] } },
};

export const weatherTexts = {
  forecast: {
    rain: 'Se vienen nubes de lluvia: van a regar todo el planeta',
    dust: 'Se viene polvo: la tierra se va a secar más rápido',
    wind: 'Se levanta viento: trae semillas perdidas',
    snow: 'Baja la temperatura: viene nieve',
    stars: 'El cielo se pone raro: vienen estrellas fugaces',
  },
  start: {
    rain: '¡Llueve! El planeta se riega solo',
    dust: 'Tormenta de polvo: regá lo que puedas',
    wind: 'Hay viento: atrapá las semillas que pasan',
    snow: 'Nieva: la tierra no se seca y todo crece más lento',
    stars: '¡Lluvia de estrellas! Juntá las que caen',
  },
  end: {
    rain: '¡Arcoíris! Todo crece más rápido un ratito',
    dust: 'Pasó la tormenta de polvo',
    wind: 'Se calmó el viento',
    snow: 'Paró de nevar',
    stars: 'Terminó la lluvia de estrellas',
  },
};
