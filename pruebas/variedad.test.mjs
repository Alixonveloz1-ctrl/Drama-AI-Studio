// Pruebas de la variedad de identidad, el estilo elegido y las
// duraciones nuevas (decisiones del dueño, 2026-11-29): sorteo de
// nombres y caras, motor de voz predeterminado Gemini, reparto según
// rasgos y episodios de 5 a 30 minutos con sus bloques.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../estudio/guion.mjs';
import * as P from '../estudio/prompts.mjs';
import { sorteoPersonajes, textoSorteo, NOMBRES_HOMBRE, NOMBRES_MUJER } from '../estudio/nombres.mjs';
import { motorVoz } from '../estudio/voces.mjs';
import { direccionDeAspecto, CASTING, CASTING_OCCIDENTAL } from '../estudio/imagenes.mjs';

const formulario = { publico: 'masculino', genero: 'transmigracion', subgeneros: [], formato: '9:16', duracion: 3, cierre: 'completo', concepto: '' };
const azarDe = semilla => () => (semilla = (semilla * 1103515245 + 12345) % 2147483648) / 2147483648;

test('sorteo de identidad: 6 fichas por sexo, nombres de las listas y sin repetir', () => {
  const s = sorteoPersonajes(formulario, azarDe(42));
  assert.equal(s.hombres.length, 6);
  assert.equal(s.mujeres.length, 6);
  for (const f of s.hombres) assert.ok(NOMBRES_HOMBRE.includes(f.nombre), f.nombre);
  for (const f of s.mujeres) assert.ok(NOMBRES_MUJER.includes(f.nombre), f.nombre);
  assert.equal(new Set(s.hombres.map(f => f.nombre)).size, 6, 'sin nombres repetidos entre hombres');
  assert.equal(new Set(s.mujeres.map(f => f.nombre)).size, 6, 'sin nombres repetidos entre mujeres');
  for (const f of [...s.hombres, ...s.mujeres]) for (const campo of ['cara', 'ojos', 'nariz', 'labios', 'pelo', 'detalle']) assert.ok(f[campo], `${f.nombre} sin ${campo}`);
  const otro = sorteoPersonajes(formulario, azarDe(7));
  assert.notEqual(otro.hombres[0].nombre, s.hombres[0].nombre, 'otro sorteo, otro protagonista');
});

test('sorteo occidental: los rasgos salen de las listas occidentales', () => {
  const s = sorteoPersonajes({ ...formulario, rasgos: 'occidentales' }, azarDe(42));
  const rasgos = [...s.hombres, ...s.mujeres].map(f => `${f.ojos} ${f.pelo}`).join(' ');
  assert.ok(/rubio|pelirrojo|verdes|azules|grises|ceniza/.test(rasgos), 'debe traer ojos o pelo occidentales: ' + rasgos);
  const asia = sorteoPersonajes(formulario, azarDe(42));
  const rasgosAsia = [...asia.hombres, ...asia.mujeres].map(f => `${f.ojos} ${f.pelo}`).join(' ');
  assert.ok(!/rubio platino|pelirrojo/.test(rasgosAsia), 'el sorteo asiático no trae rubio natural ni pelirrojo: ' + rasgosAsia);
});

test('el prompt del universo lleva el sorteo y el reparto según los rasgos', () => {
  const sorteo = sorteoPersonajes(formulario, azarDe(42));
  const conSorteo = { ...formulario, sorteo };
  const { mensaje } = P.promptUniverso(conSorteo, { titulo: 'X', concepto: 'Y' });
  assert.ok(mensaje.includes('SORTEO DE IDENTIDAD'), 'el bloque del sorteo viaja en el prompt');
  assert.ok(mensaje.includes(sorteo.hombres[0].nombre), 'con el primer nombre sorteado');
  assert.ok(mensaje.includes(sorteo.hombres[0].cara), 'y con su cara sorteada');
  assert.ok(textoSorteo(formulario) === '', 'sin sorteo no hay bloque');
  const occ = P.promptUniverso({ ...formulario, rasgos: 'occidentales' }, { titulo: 'X', concepto: 'Y' }).mensaje;
  assert.ok(occ.includes('Hollywood'), 'el reparto occidental se pide como tal');
  const anime = P.promptUniverso({ ...formulario, estiloVisual: 'anime' }, { titulo: 'X', concepto: 'Y' }).mensaje;
  assert.ok(anime.includes('anime 2D'), 'el estilo elegido se nombra en el prompt');
});

test('validación del universo: el nombre fuera del sorteo se rechaza; el del dueño, no', () => {
  const sorteo = sorteoPersonajes(formulario, azarDe(42));
  const f = { ...formulario, sorteo };
  const crudo = nombres => ({
    titulo: 'T', gancho: 'G', premisa: 'P', mundo: 'M', ventaja: 'V', tieneSistema: false,
    personajes: nombres.map(([nombre, sexo], i) => ({ nombre, sexo, edad: 25, rol: i === 0 ? 'protagonista' : 'secundario', aspecto: 'aspecto', appearance: 'look' })),
    escenarios: [
      { nombre: 'A', descripcion: 'Exterior. Un patio.', description: 'Exterior. A courtyard.' },
      { nombre: 'B', descripcion: 'Interior. Una sala.', description: 'Interior. A hall.' },
    ],
  });
  const buenos = [[sorteo.hombres[0].nombre, 'hombre'], [sorteo.mujeres[0].nombre, 'mujer']];
  assert.ok(!G.validarUniverso(crudo(buenos), f).problemas.some(p => p.includes('sorteo')), 'los nombres sorteados pasan');
  const malos = [['Zutanito', 'hombre'], [sorteo.mujeres[0].nombre, 'mujer']];
  assert.ok(G.validarUniverso(crudo(malos), f).problemas.some(p => p.includes('sorteo')), 'un nombre inventado se devuelve');
  const delDueno = { ...f, concepto: 'La historia de Zutanito y su venganza.' };
  assert.ok(!G.validarUniverso(crudo(malos), delDueno).problemas.some(p => p.includes('sorteo')), 'el nombre del concepto del dueño es canon');
  const importado = { ...delDueno, importadaDe: { titulo: 'Un video' } };
  assert.ok(G.validarUniverso(crudo(malos), importado).problemas.some(p => p.includes('sorteo')), 'con video importado el sorteo manda: el concepto no es del dueño');
  assert.ok(!G.validarUniverso(crudo(buenos), formulario).problemas.some(p => p.includes('sorteo')), 'sin sorteo (proyectos anteriores) no se exige nada');
});

test('motor de voz: Gemini 3.8 es el predeterminado; Chirp solo si se elige', () => {
  assert.equal(motorVoz({}), 'gemini');
  assert.equal(motorVoz({ ajustes: {} }), 'gemini');
  assert.equal(motorVoz({ ajustes: { motorVoz: 'gemini' } }), 'gemini');
  assert.equal(motorVoz({ ajustes: { motorVoz: 'chirp' } }), 'chirp');
});

test('duraciones: el plan usa los minutos reales y parte en bloques de ~5 minutos', () => {
  const suma = plan => plan.reduce((n, b) => n + b.palabras, 0);
  assert.equal(suma(P.planDelEpisodio({ ...formulario, duracion: 5 })), 725);
  assert.equal(P.planDelEpisodio({ ...formulario, duracion: 5 }).length, 1);
  assert.equal(suma(P.planDelEpisodio({ ...formulario, duracion: 10 })), 1450);
  assert.equal(P.planDelEpisodio({ ...formulario, duracion: 10 }).length, 2);
  assert.equal(suma(P.planDelEpisodio({ ...formulario, duracion: 15 })), 2175);
  assert.equal(P.planDelEpisodio({ ...formulario, duracion: 15 }).length, 3);
  assert.equal(suma(P.planDelEpisodio({ ...formulario, duracion: 20 })), 2900);
  assert.equal(P.planDelEpisodio({ ...formulario, duracion: 20 }).length, 4);
  assert.equal(suma(P.planDelEpisodio({ ...formulario, duracion: 30 })), 4350);
  assert.equal(P.planDelEpisodio({ ...formulario, duracion: 30 }).length, 6, 'el de 30 sigue en 6 bloques, como siempre');
  assert.equal(P.etiquetaDuracion({ duracion: 15 }), 'episodio de 15 minutos');
  assert.equal(P.etiquetaDuracion({ duracion: 30 }), 'episodio de 30 minutos');
});

test('dirección de aspecto: el casting sigue los rasgos y las mujeres son voluptuosas', () => {
  assert.ok(CASTING.includes('Asian') && CASTING.includes('voluptuous'), 'el casting de siempre, con la figura pedida por el dueño');
  assert.ok(CASTING_OCCIDENTAL.includes('Western') && CASTING_OCCIDENTAL.includes('voluptuous'));
  assert.ok(direccionDeAspecto({ genero: 'transmigracion', subgeneros: [] }).includes('Asian'));
  assert.ok(direccionDeAspecto({ genero: 'transmigracion', subgeneros: [], rasgos: 'occidentales' }).includes('Western'));
});
