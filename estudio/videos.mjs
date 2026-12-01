// ════════════════════════════════════════════════════════════════
// VIDEOS (navegador) — el clip de cada plano con Veo (sección 13).
//
//  · Se arranca y se consulta cada 10 s. La operación arrancada se guarda en
//    el proyecto del bucket EN EL ACTO: si el teléfono recarga o se pulsa
//    Detener, la próxima vez se sigue consultando la misma y no se paga un
//    clip repetido.
//  · El prompt son varios bloques literales en inglés y el ORDEN importa:
//    dos reglas que se contradicen producen el comportamiento de la última.
//    En video el ángulo ya lo fija el primer fotograma; pedir «no mires a
//    cámara, usa ángulos laterales» obligaba a mover la cámara y peleaba con
//    «no muevas la cámara». De ahí venía la deriva a primer plano.
//  · La voz de cada toma NO la pone el modelo de video (decisión del
//    dueño del 2026-11-29, que sustituye a la del 2026-11-03): en
//    diálogo, el personaje ACTÚA su pedazo de línea — la boca articula
//    las palabras exactas — pero en SILENCIO: el audio del clip trae
//    solo el ambiente y los efectos, realzados, y las voces las pone
//    después el paquete de voces, como en el montaje. Historia: la boca
//    muda se probó primero con Veo 3.1 Lite y Veo inventaba el diálogo
//    en chino; por eso el 2026-11-03 se pasó a que Veo dijera el texto.
//    La prueba se repite ahora porque el modelo en uso es Omni y
//    porque, si alguna toma sale con voz inventada, esa voz se le
//    quita conservando los efectos (separación de voz) sin perder la
//    toma. El montaje automático NO se toca: esto es solo la
//    generación del video.
//  · Pensamiento y Sistema: nadie habla en pantalla y en el clip no se
//    oye voz alguna; su voz (la del paquete) se añade en el montaje.
//    Sin línea (ancla de acción pura): solo ambiente y efectos.
//  · Sin encadenado de fotogramas: ni el último fotograma del plano
//    siguiente ni fotogramas sacados del MP4 (nota final de la especificación).
// ════════════════════════════════════════════════════════════════
import { llamar } from './red.mjs';
import { pedirMedio, recordarUrl } from './medios.mjs';
import { errorDetenido, esBloqueo, esCuota } from './texto.mjs';
import { sexoDe } from './imagenes.mjs';
import { textoSoloVisibles, nombreDe } from './desglose.mjs';

export const MODELOS_VIDEO = [
  { valor: 'veo-3.1-lite-generate-001', etiqueta: 'Veo 3.1 Lite (predeterminado)' },
  { valor: 'veo-3.1-fast-generate-001', etiqueta: 'Veo 3.1 Fast (equilibrado)' },
  { valor: 'veo-3.1-generate-001', etiqueta: 'Veo 3.1 (máxima calidad)' },
  { valor: 'gemini-omni-1.2-flash-360p', etiqueta: 'Omni 1.2 Flash · 360p (el barato)' },
  { valor: 'gemini-omni-1.2-flash-720p', etiqueta: 'Omni 1.2 Flash · 720p' },
];

export function modeloVideo(datos) {
  return MODELOS_VIDEO.some(m => m.valor === datos?.ajustes?.modeloVideo) ? datos.ajustes.modeloVideo : MODELOS_VIDEO[0].valor;
}

const CONSULTA_CADA = 10;     // segundos entre consultas
const CONSULTAS = 72;         // 12 minutos como mucho

// ─── Bloques literales (sección 13.2) ───
export const ACTUACION = 'PERFORMANCE — CRITICAL: the characters are acting inside the scene and stay in the story — never posing, never turning toward the lens, never making eye contact with the camera, never addressing the viewer. The angle on them is ALREADY set by the first frame; keep that relationship to them for the whole clip.';
// LA VOZ DE CADA PERSONAJE ES UNA SOLA (regla del dueño): Veo no guarda
// voces fijas como Chirp, así que la misma descripción de voz, palabra por
// palabra, viaja en TODAS las peticiones de ese personaje — diálogo y
// pensamiento — para que suene el mismo actor en todas sus tomas. La
// descripción se deriva siempre igual de su sexo, su edad y su rol, así
// que no depende de que nadie la escriba a mano ni cambia entre clips.
export function descripcionVoz(p) {
  const mujer = sexoDe(p || {}) === 'mujer';
  const edad = Number(p?.edad) || 0;
  const decada = edad >= 50 ? (mujer ? 'in her fifties' : 'in his fifties')
    : edad >= 40 ? (mujer ? 'in her forties' : 'in his forties')
    : edad >= 30 ? (mujer ? 'in her thirties' : 'in his thirties')
    : edad > 0 ? (mujer ? 'in her twenties' : 'in his twenties') : 'adult';
  const rol = String(p?.rol || '').toLowerCase();
  const tono = /protagonista|principal|héroe|heroe|hero/.test(rol)
    ? (mujer ? 'clear, warm and determined' : 'deep, calm and confident')
    : /antagonista|villano|villana|enemy|malo/.test(rol)
      ? (mujer ? 'cold, sharp and commanding' : 'rough, harsh and arrogant')
      : (mujer ? 'soft, clear and natural' : 'steady, clear and natural');
  return `${mujer ? "a woman's voice" : "a man's voice"}, ${decada}, ${tono}, neutral Latin American Spanish accent, natural pace, clear diction`;
}
// El sexo de la voz del Sistema va ESCRITO y fijo (decisión del dueño:
// mujer): la primera versión decía solo «voz sintética», sin sexo, y Veo
// sorteaba en cada clip entre anunciador y anunciadora; regenerar no lo
// arreglaba porque la descripción seguía ambigua.
export const VOZ_SISTEMA = "a WOMAN's synthetic system voice — always a female voice, never a male voice — youthful, clear and slightly robotic, flat, even and emotionless, neutral Latin American Spanish accent, measured pace";

// La actuación de voz de la toma: el ancla del plano (el pedazo de la
// línea que le corresponde) es lo que la boca articula en diálogo — en
// silencio, sin que se oiga ninguna voz (decisión del 2026-11-29).
export const bloqueVoz = voz => {
  const texto = String(voz.texto || '').replace(/"/g, '').trim();
  if (voz.tipo === 'dialogo') {
    // A quién se lo dice: sin destinatario, el personaje actuaba la
    // línea hacia la persona que tenía al lado, aunque la línea
    // respondiera a otra (visto en vivo: la muchacha le preguntaba al
    // malo lo que era para el protagonista). Y los demás con la boca
    // cerrada: si no, el modelo reparte la actuación entre todos.
    const d = voz.destinatario;
    const aQuien = d ? ` ${voz.nombre} is talking TO ${d.nombre}${d.identidad ? ` (${d.identidad})` : ''}: ${voz.nombre} looks at ${d.nombre} while performing the line, and the words are meant for ${d.nombre} alone, not for anyone else in the shot.` : '';
    return `SILENT DIALOGUE PERFORMANCE — CRITICAL: ${voz.nombre} performs this line as PURE ACTING: the mouth articulates EXACTLY these words: "${texto}" — but the performance is COMPLETELY SILENT. The words are only mouthed, never heard: no voice, no speech, no whisper, no sound at all comes out of the mouth. The character talks with face, eyes, hands and body like in a real conversation and the lips shape every word, while the soundtrack carries NO speech of any kind.${aQuien} Only ${voz.nombre} performs speaking; every other character in the shot keeps their mouth closed and only listens and reacts in silence. Every human voice is recorded separately and added later.`;
  }
  // Pensamiento: es un pensamiento del personaje, y su voz la pone el
  // paquete en el montaje. En el clip no se oye voz alguna y nadie
  // habla en pantalla. Aun así el modelo movía los labios en algunos
  // planos (visto en vivo por el dueño), así que la orden va reforzada
  // por todos lados: labios pegados y quietos, reacción solo con ojos
  // y cejas, y la lista de prohibidos suma el movimiento de labios.
  if (voz.tipo === 'pensamiento') return `INNER THOUGHT SHOT — CRITICAL: this shot belongs to a thought of ${voz.nombre}, and its voice is recorded separately and added later: NO voice is heard in this clip and nobody speaks on screen. Every mouth stays completely closed for the entire clip, lips pressed together and perfectly still, not even a slight parting or a single lip movement. The faces react only with eyes, brow and breathing. The soundtrack carries ONLY ambience and sound effects.`;
  return `SYSTEM ANNOUNCEMENT SHOT — CRITICAL: nobody speaks on screen, nobody moves their lips and NO voice is heard in this clip: the system announcement is recorded separately and added later. The soundtrack carries ONLY ambience and sound effects.`;
};
export const SIN_HABLA = 'NO SPEAKING PERFORMANCE: no character speaks aloud in this shot: mouths stay closed with lips pressed together and perfectly still — no lip movement, no mouth opening, no parting lips; the character reacts, listens or thinks with eyes and brow only.';

// Clasifica el ancla de un plano según la línea de la escena que contiene
// ese fragmento literal. Devuelve 'dialogo', 'pensamiento', 'sistema' o
// '' si el ancla no se sitúa en ninguna línea (por ejemplo, si viene de
// lo que se ve al empezar la escena). No rompe planos antiguos sin ancla.
const normAncla = t => String(t || '').toLowerCase()
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[«»"“”'‘’¿?¡!.,;:…—–\-()[\]]/g, ' ')
  .replace(/\s+/g, ' ').trim();
export function lineaDeAncla(escena, plano) {
  const ancla = normAncla(plano?.ancla);
  if (!ancla) return null;
  for (const l of escena?.lineas || []) {
    if (normAncla(l.texto).includes(ancla)) return l;
  }
  return null;
}
export function tipoDeAncla(escena, plano) {
  return lineaDeAncla(escena, plano)?.tipo || '';
}

// El interlocutor de una línea de diálogo: quien dice la línea de
// diálogo más cercana (antes o después) que no sea él mismo. En estos
// guiones las líneas forman intercambios: casi siempre le responde al
// que habló justo antes. Sin destinatario, Veo no sabe a quién va
// dirigida la frase y se la hace decir a quien el personaje tenga al
// lado en la imagen (visto en vivo: la muchacha le preguntaba al malo
// lo que la línea le preguntaba al protagonista).
export function interlocutorDe(escena, linea) {
  const lineas = escena?.lineas || [];
  const i = lineas.indexOf(linea);
  if (i < 0) return null;
  const esOtro = l => l && l.tipo === 'dialogo' && l.personaje && l.personaje !== linea.personaje;
  for (let d = 1; d < lineas.length; d++) {
    if (esOtro(lineas[i - d])) return lineas[i - d];
    if (esOtro(lineas[i + d])) return lineas[i + d];
  }
  return null;
}

// El contexto completo del plano para Veo: quién se ve, quién es cada
// uno y dónde está cada presente. Sale de lo que el director YA escribió
// (la ficha de cada personaje y el «estado» del plano): antes el video
// se pedía solo con el movimiento y la frase, y Veo rellenaba el resto
// a su manera — la gente se iba al final del clip, una mujer se
// convertía en otro, nadie sabía quién sujetaba a quién. En encuadres
// cerrados el estado se recorta a los visibles, con la misma regla de
// las imágenes, para no describir a quien no se ve.
export function contextoDelPlano(datos, plano) {
  const u = datos?.universo || {};
  const fichaDeId = id => {
    const v = (u.variantes || []).find(x => x.id === id);
    return (u.personajes || []).find(p => p.id === (v ? v.madre : id)) || null;
  };
  const visibles = [...new Set(plano?.personajes || [])];
  const reparto = visibles.map(id => {
    const p = fichaDeId(id);
    return { id, nombre: nombreDe(u, id), identidad: String(p?.appearance || p?.aspecto || '').trim(), mujer: sexoDe(p || {}) === 'mujer' };
  });
  const presentes = [...new Set(plano?.presentes || [])];
  let estado = String(plano?.estado || '').trim();
  if (estado && ['primer_plano', 'detalle'].includes(plano?.encuadre)) {
    estado = textoSoloVisibles(estado, reparto.map(r => r.nombre), presentes.map(id => nombreDe(u, id)));
  }
  return { reparto, estado };
}

// El bloque de contexto del prompt de video: reparto con identidades,
// posiciones de todos y la identidad cerrada durante todo el clip.
export const bloqueContexto = c => {
  if (!c || (!c.reparto?.length && !c.estado)) return '';
  const lista = c.reparto.map(r => `- ${r.nombre}${r.identidad ? ` (${r.identidad})` : ''}`).join('\n');
  const identidades = c.reparto.map(r => `${r.nombre} stays exactly the same ${r.mujer ? 'woman' : 'man'}${r.identidad ? ` (${r.identidad})` : ''}`).join('; ');
  return `CAST AND STAGING — the ground truth of this shot; the animation must respect it exactly: ${lista ? `Who is visible: ${lista.split('\n').join(' ')} ` : ''}${c.estado ? `Where everyone is at this instant: ${c.estado} ` : ''}IDENTITY LOCK: every person keeps the EXACT face, body, sex, hair and clothes of the first frame for the entire clip${identidades ? `: ${identidades}` : ''}. Nobody turns into a different person, nobody changes sex, no face morphs or swaps.`;
};

// La línea que actúa este plano: la línea cuya ancla lo ancla, el nombre
// de quien la actúa y el texto exacto a articular (el ancla, su pedazo
// de línea). Sin línea localizada no se actúa ninguna: solo ambiente y
// efectos.
export function vozDelPlano(datos, escena, plano) {
  const linea = lineaDeAncla(escena, plano);
  if (!linea || !['dialogo', 'pensamiento', 'sistema'].includes(linea.tipo)) return null;
  const texto = String(plano?.ancla || '').trim();
  if (!texto) return null;
  if (linea.tipo === 'sistema') return { tipo: 'sistema', nombre: 'The System', texto, descripcion: VOZ_SISTEMA };
  const personaje = (datos?.universo?.personajes || []).find(p => p.id === linea.personaje);
  const nombre = personaje?.nombre || linea.nombre || 'The character';
  const voz = { tipo: linea.tipo, nombre, texto, descripcion: descripcionVoz(personaje || { nombre }) };
  // En diálogo se anota también el destinatario (el interlocutor según
  // el orden de las líneas), para que la frase se diga A la persona
  // correcta y no a la que esté al lado en la imagen.
  if (linea.tipo === 'dialogo') {
    const inter = interlocutorDe(escena, linea);
    if (inter) {
      const pInter = (datos?.universo?.personajes || []).find(p => p.id === inter.personaje);
      voz.destinatario = { nombre: pInter?.nombre || inter.nombre || 'the other person', identidad: String(pInter?.appearance || pInter?.aspecto || '').trim() };
    }
  }
  return voz;
}
export const ENCUADRE_BLOQUEADO = 'FRAMING — LOCKED: the first frame sets the camera position, the lens and the shot size for the ENTIRE clip. Hold that exact framing from first frame to last: same distance to the subject, same lens, same shot size, same headroom, same amount of the room visible. The camera sits on a locked tripod unless the SHOT MOTION line names a camera move — if it names none, there is no zoom, no push-in, no pull-back and no reframing at any point.';
export const ESTILO = 'STYLE — ABSOLUTELY MANDATORY: preserve the exact rendering of the first frame, pixel for pixel in look. Do not restyle it, do not turn it into animation, illustration or a videogame cinematic while moving.';
// El audio de TODOS los clips: solo ambiente y efectos, sin ninguna
// voz (decisión del 2026-11-29). Y los efectos van REALZADOS a
// propósito: el dueño monta con los efectos de la propia toma, así que
// el diseño de sonido tiene que venir rico y claro de fábrica — cada
// acción visible con su sonido, como una escena con diseño de sonido
// profesional. Los sonidos vocales sueltos (gritos, jadeos, risas)
// siguen prohibidos: el modelo cumplía «sin habla» pero los metía (lo
// vio el dueño), y también son voz humana: la pone después el paquete.
export const AUDIO = 'AUDIO — RICH SOUND DESIGN, NO VOICES: NO voice dialogue, NO narration, NO singing, NO human speech of any kind, in any language. The soundtrack is ONLY the diegetic sound of this shot, and it must be RICH, DETAILED and PROMINENT, like a professionally sound-designed scene: the ambience of the location PLUS the clear sound of every visible action and object — footsteps on the actual floor surface, clothing rustle, doors opening and closing, glasses and objects being handled, chairs, paper, water, street sounds, whatever is truly in frame — each sound crisp and easy to hear. NO human vocal sounds at all: no screams, shouts, yells, gasps, grunts, groans, moans, sighs, laughter, crying, sobbing or heavy breathing — even while a character moves the mouth as if speaking, the soundtrack carries only ambience and object sounds; every human voice is added later. NO added music.';

// Del estudio de anime: Veo trata la lluvia como una capa de partículas de
// pantalla completa y la extendía por todo el plano, también dentro de un
// pasillo. La regla base no hace nada en exteriores (solo prohíbe INVENTAR
// clima); la cláusula dura se añade solo en interiores confirmados.
const CLIMA = 'WEATHER GEOGRAPHY — HARD RULE: the first frame defines where weather lives, and this clip may not move it. Rain, drizzle, snow, fog and wind-blown particles exist ONLY in the outdoor volume already visible in the first frame: beyond the window glass, beyond an open doorway, past the building line. Add no precipitation, spray or mist that is not already visible in the first frame, and every surface keeps exactly the wetness it has there: dry stays dry, wet stays wet.';
const CLIMA_INTERIOR = ' THIS SHOT IS INTERIOR: the camera is inside an enclosed built space with a ceiling and walls overhead. Nothing falls from above inside this space at any moment of the clip — no rain, no drizzle, no snow, no mist, no spray, no gust. The indoor air stays clear, indoor floors and furniture stay dry, and the characters\' hair and clothing stay dry.';

const CAMARA_ESCRITA = /\b(zoom|push[- ]?in|pull[- ]?back|pull[- ]?out|dolly|truck|tracking|track(?:s|ing)? (?:with|alongside|behind)|pan(?:s|ning)?|tilt(?:s|ing)?|crane|orbit(?:s|ing)?|arc(?:s|ing)? around|handheld|camera (?:move|moves|slowly|drifts|glides|pushes|pulls|rises|lowers|follows))\b/i;

function primeraFrase(texto) {
  const t = String(texto || '').replace(/"/g, '').trim();
  const corte = t.search(/\.\s/);
  return (corte > 0 ? t.slice(0, corte) : t).replace(/\.$/, '');
}

export function promptVideo(plano, escenario, opciones = {}) {
  const movimiento = String(plano.movimiento || '').trim();
  const camara = CAMARA_ESCRITA.test(movimiento);
  // La dirección cubre el clip ENTERO: el movimiento escrito llena solo
  // parte del clip, y lo que no se dirigía, Veo lo rellenaba
  // (la gente se iba, salía corriendo o saltaba en el último segundo).
  // Por eso ambos motivos cierran con el estado final fijo hasta el fin.
  const motivo = movimiento
    ? 'MOTION — CRITICAL: animate EXACTLY the movement written in SHOT MOTION below and nothing more. The clip must END in the state described there, and settle there. No extra action, no new elements entering frame, and no camera move beyond the one written. The written movement fills only part of the clip: once it is done, everyone HOLDS that final state completely still (breathing only) until the very end — nobody walks away, nobody leaves the frame, nobody starts any new action. The final frame shows the same people, in the same positions, as the staging describes.'
    : 'MOTION — CRITICAL: subtle cinematic movement only, for the ENTIRE clip. Gentle breathing, small natural gestures (head tilt, eye blink, hand movement). Characters stay in position — NO jumping, NO teleporting, NO sudden changes, NO walking away, NO leaving the frame. Smooth and natural, like a live-action drama series, and the final frame shows the same people in the same positions as the staging describes.';
  const lugar = escenario ? `SETTING — already built into the input image, do not redesign it: ${primeraFrase(escenario.description || escenario.descripcion || escenario.nombre)}.` : '';
  const clima = CLIMA + (escenario?.interior ? CLIMA_INTERIOR : '');
  // voz: la línea que esta toma actúa, con su texto exacto (la decide
  // videoPlano a partir del ancla). Diálogo: la boca articula el texto
  // en silencio. Pensamiento y Sistema: boca cerrada (SIN_HABLA lo
  // refuerza) y ninguna voz en el audio. Sin voz localizada: actuación
  // neutra, solo efectos. El audio es SIEMPRE el mismo bloque: ambiente
  // y efectos realzados, sin voces.
  const voz = opciones.voz || null;
  const bloqueHabla = voz
    ? (voz.tipo === 'dialogo' ? bloqueVoz(voz) : SIN_HABLA + ' ' + bloqueVoz(voz))
    : '';
  return [
    ESTILO,
    motivo,
    camara ? '' : ENCUADRE_BLOQUEADO,
    lugar,
    clima,
    bloqueContexto(opciones.contexto),
    ACTUACION,
    bloqueHabla,
    `SHOT MOTION: ${movimiento ? movimiento.replace(/\.$/, '') : 'the characters hold their positions with small natural movement'}.`,
    AUDIO,
  ].filter(Boolean).join(' ');
}

// Google: el prompt negativo es una LISTA DE COSAS, nunca una orden.
// «no rain indoors» no hace nada; «indoor rain» funciona.
export function negativoVideo(plano, escenario, opciones = {}) {
  const partes = [
    'blurry, distorted face, deformed face, warped anatomy, extra limbs, extra fingers, morphing hands, flickering, warping background, melting geometry, duplicated character',
    'text, letters, subtitles, captions, watermark, logo, timestamp, letterboxing, black bars, split screen',
    'character facing the camera, eye contact with the camera, posing for the camera',
    'anime, cartoon, illustration, cel shading, videogame cutscene',
    // Ninguna toma lleva voz audible (decisión del 2026-11-29): en
    // diálogo se prohíbe el SONIDO del habla, pero NO el movimiento de
    // la boca — la boca SÍ articula la línea, en silencio; prohibir
    // «talking» a secas dejaba la boca quieta (visto con Veo). En
    // pensamiento y Sistema se prohíbe además hablar en pantalla en
    // cualquier forma. El habla en otro idioma va prohibida siempre,
    // que era el fallo histórico (chino inventado), y los sonidos
    // vocales sueltos siguen prohibidos en todos los casos.
    opciones.voz?.tipo === 'dialogo'
      ? 'audible speech, spoken dialogue, audible human voice, voice-over, narration, singing, screaming, shouting, yelling, gasping, grunting, groaning, moaning, sighing, laughing, crying, sobbing, heavy breathing, human vocal sounds, chinese speech, english speech, foreign language dialogue'
      : opciones.voz
        ? 'talking, speech, dialogue, singing, screaming, shouting, yelling, gasping, grunting, groaning, moaning, sighing, laughing, crying, sobbing, heavy breathing, human vocal sounds, chinese speech, english speech, foreign language dialogue'
        : 'talking, speech, dialogue, voice-over, narration, singing, screaming, shouting, yelling, gasping, grunting, groaning, moaning, sighing, laughing, crying, sobbing, heavy breathing, human vocal sounds',
    'see-through clothing, transparent wet shirt, sheer fabric showing skin underneath',
    'indoor rain, rain inside a room, rain inside a corridor, precipitation indoors, water falling indoors, wet indoor floor, puddles indoors, indoor snow',
  ];
  // La identidad no se mueve en todo el clip: sin esto, Veo convertía a
  // una mujer en un hombre o cambiaba una cara a mitad de plano.
  partes.push('face morphing, face swap, identity change, person transforming into another person, gender change, a woman turning into a man, a man turning into a woman, body morphing, deformed body');
  // Salidas y saltos: prohibidos SOLO cuando el guion no los pide. Si el
  // plano dice que alguien sale (salen) o el movimiento escrito lo trae
  // (se levanta, sale, corre, salta), prohibirlo pelearía con lo escrito.
  const saleEnElGuion = (plano.salen || []).length > 0
    || /\b(leaves?|leaving|exits?|exiting|runs?|running|jumps?|jumping|leaps?|walks? away|gets? up|stands? up|rises?)\b/i.test(plano.movimiento || '');
  if (!saleEnElGuion) partes.push('person leaving the frame, walking away, running away, exiting the scene, sudden jump, leaping up, standing up suddenly');
  // En voz en off (pensamiento o Sistema) nadie habla EN pantalla: el
  // movimiento de labios va prohibido por su nombre, que era el fallo.
  if (opciones.voz && opciones.voz.tipo !== 'dialogo') partes.push('lip movement, moving lips, mouth opening, lips parting, lip sync, mouth moving as if speaking');
  if (escenario?.interior) partes.push('rain streaks across the frame, rain in the foreground, weather particles over the characters, raindrops on the lens, indoor mist, indoor fog, wind blowing indoors, wet hair, wet clothing, water dripping from the ceiling');
  if (!CAMARA_ESCRITA.test(plano.movimiento || '')) partes.push('zoom in, zoom out, dolly in, push in, camera pull back, focal length change, shot size change, reframing, whip pan, orbiting camera, handheld shake');
  partes.push('cut to another shot, scene change, new character entering the frame, jump cut');
  return partes.join(', ');
}

async function dormir(segundos, control) {
  for (let i = 0; i < segundos * 4; i++) {
    if (control?.detenido) throw errorDetenido();
    await new Promise(listo => setTimeout(listo, 250));
  }
}

// Genera (o sigue esperando) el clip de un plano. `guardar` escribe el
// proyecto en el bucket: se llama en cuanto hay operación, y al terminar.
export async function videoPlano({ proyectoId, datos, escena, plano, control, aviso, guardar, cada = CONSULTA_CADA }) {
  if (!plano.imagen?.ruta) throw new Error('Este plano no tiene imagen todavía. El video arranca de ella: genérala primero.');
  if (plano.imagenObsoleta) throw new Error('La imagen de este plano quedó obsoleta tras la revisión. Regenérala primero: el video arrancaría de la imagen vieja.');
  const escenario = datos.universo.escenarios.find(x => x.id === escena.escenario);
  const nombreMotor = modeloVideo(datos).startsWith('gemini-omni-1.2-flash') ? 'Omni' : 'Veo';
  if (!plano.operacion?.nombre) {
    aviso?.(`Enviando a ${nombreMotor}…`);
    // La actuación de la toma: si el ancla cae en una línea, el
    // personaje la articula en silencio (diálogo) o va con la boca
    // cerrada (pensamiento o Sistema); la voz la pone el paquete en el
    // montaje. Si no cae en ninguna línea, el plano va solo con sus
    // efectos.
    const voz = vozDelPlano(datos, escena, plano);
    const contexto = contextoDelPlano(datos, plano);
    const r = await pedirMedio('/api/video-inicio', {
      proyecto: proyectoId, clave: 'video-' + plano.id, imagen: plano.imagen.ruta,
      prompt: promptVideo(plano, escenario, { voz, contexto }), negativo: negativoVideo(plano, escenario, { voz }),
      formato: datos.formulario.formato, modelo: modeloVideo(datos), segundos: plano.segundos,
    }, { control, aviso });
    // Los segundos REALES del clip (los que el motor acaba de generar)
    // quedan guardados: la guía del ZIP los usa para decir cuánto dura
    // cada toma de verdad, no cuánto dura en el montaje.
    plano.operacion = { nombre: r.operacion, modelo: r.modelo, inicio: Date.now(), imagen: plano.imagen.ruta, segundos: r.segundos };
    await guardar();
  } else {
    aviso?.(`Siguiendo el video que ${nombreMotor} ya estaba haciendo…`);
  }
  let fallosSeguidos = 0;
  for (let i = 1; i <= CONSULTAS; i++) {
    await dormir(cada, control);
    const pasados = Math.round((Date.now() - (plano.operacion.inicio || Date.now())) / 1000);
    aviso?.(`${nombreMotor} está haciendo el video (${pasados >= 60 ? Math.floor(pasados / 60) + ' min ' + (pasados % 60) + ' s' : pasados + ' s'}; suele tardar de 1 a 4 minutos)…`);
    let r;
    try {
      r = await llamar('/api/video-estado', { metodo: 'POST', cuerpo: { proyecto: proyectoId, operacion: plano.operacion.nombre, clave: 'video-' + plano.id }, senal: control?.abortador.signal });
      fallosSeguidos = 0;
    } catch (e) {
      if (e.detenido || control?.detenido) throw errorDetenido();
      // Una consulta que choca con la cuota o con un corte no pierde el
      // video: se vuelve a preguntar en la siguiente vuelta.
      if (!esBloqueo(e) && (esCuota(e) || e.reintentable) && ++fallosSeguidos <= 6) continue;
      // Terminal: la operación se da por cerrada para poder arrancar otra.
      if (e.tipo === 'bloqueo' || e.tipo === 'veo_fallo' || e.status === 400) {
        delete plano.operacion;
        await guardar();
      }
      throw e;
    }
    if (!r.listo) continue;
    recordarUrl(r.ruta, r.url);
    plano.video = { ruta: r.ruta, modelo: r.modelo || plano.operacion.modelo, fecha: Date.now(), imagen: plano.operacion.imagen, segundos: plano.operacion.segundos };
    plano.videoObsoleto = false;
    delete plano.operacion;
    await guardar();
    return plano.video;
  }
  // La operación se conserva: al volver a pulsar se sigue consultando.
  throw new Error('Veo lleva más de 12 minutos con este video. No se ha perdido: vuelve a pulsar el botón y se seguirá consultando la misma operación.');
}
