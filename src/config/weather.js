// Clima de cada planeta. Sin enemigos: la lluvia ayuda y el polvo seca la tierra mas rapido.
export const weatherKinds = {
  clear: { id: 'clear', name: 'Despejado', icon: 'icon_sun', dryMultiplier: 1, rainPerSecond: 0 },
  rain: { id: 'rain', name: 'Lluvia', icon: 'icon_rain', dryMultiplier: 0, rainPerSecond: 0.22 },
  dust: { id: 'dust', name: 'Polvo', icon: 'icon_dust', dryMultiplier: 3, rainPerSecond: 0 },
};

// clearTime: segundos despejado entre eventos [min, max]. forecast: aviso antes del evento.
// Los planetas al azar suman su clima desde model/galaxyGen.js.
export const planetWeather = {
  brote: { clearTime: [70, 120], forecast: 15, odds: { rain: 0.6, dust: 0.4 }, duration: { rain: [22, 32], dust: [20, 28] } },
};

export const weatherTexts = {
  forecast: {
    rain: 'Se vienen nubes de lluvia: van a regar todo el planeta',
    dust: 'Se viene una tormenta de polvo: la tierra se va a secar más rápido',
  },
  start: {
    rain: '¡Llueve! El planeta se riega solo',
    dust: 'Tormenta de polvo: regá lo que puedas',
  },
  end: {
    rain: 'Paró la lluvia',
    dust: 'Pasó la tormenta de polvo',
  },
};
