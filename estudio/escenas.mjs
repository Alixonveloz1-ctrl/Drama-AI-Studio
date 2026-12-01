// ════════════════════════════════════════════════════════════════
// ESCENAS — los planos con sus imágenes (sección 19).
//
//  · Cada plano tiene a la vista «Generar imagen». Lo generado queda en uso
//    de inmediato.
//  · «Generar todas las imágenes» recorre los planos sin imagen, uno a uno,
//    en orden (cada plano usa el anterior como referencia de continuidad).
//  · Una toma con un personaje recurrente se bloquea si falta su ficha: así
//    no cambia de cara entre planos.
//  · Cada plano tiene también «Generar video» (arranca de su imagen) y
//    «Generar todos los videos» recorre los planos de acción sin clip. Una
//    operación de Veo ya arrancada se guarda y se sigue tras recargar.
//  · El dueño revisa después, mirando el resultado, y regenera lo que salió
//    mal con el botón del plano.
//  · Cada imagen lleva el ESTADO de la escena en ese instante (quién está,
//    dónde, y qué cambió respecto al plano anterior), quién está presente
//    pero fuera de cuadro, y el plano general de la escena como mapa.
//  · Las escenas abiertas siguen abiertas al redibujar (antes se cerraban
//    solas cada vez que terminaba una imagen).
// ════════════════════════════════════════════════════════════════
import { proyectoActual, guardar } from './proyectos.mjs';
import { pedirMedio, tanda, resumenTanda, cargarImagenes, recordarUrl } from './medios.mjs';
import { desglosar, revisar, asegurarEquipo, escenasDelEpisodio, textoEscena, NOMBRE_ENCUADRE, nombreDe, textoSoloVisibles } from './desglose.mjs';
import { modeloImagen, MODELOS_IMAGEN, fijarModeloImagen } from './personajes.mjs';
import { videoPlano, modeloVideo, MODELOS_VIDEO } from './videos.mjs';
import { vozEscena, segundosVoz, vozVigente } from './voces.mjs';
import { generarMusica, actosDelEpisodio, musicaVigente } from './musica.mjs';
import { crearControl } from './texto.mjs';
import { segundosDe, esEcchi } from './prompts.mjs';
import { direccionDeAspecto, textoDelLugar } from './imagenes.mjs';
import { contarPalabras } from './guion.mjs';
import { explicar } from './red.mjs';
import { escapar, avisar, verImagen, sinMoverPantalla } from './interfaz.mjs';

let raiz = null;
let ocupado = null;
let ultimoError = null;
let informe = null;   // último informe del director de arte
let fila = Promise.resolve();
let abiertas = null;  // escenas que el dueño tiene abiertas (se conservan al redibujar)

export function montarEscenas(contenedor) {
  raiz = contenedor;
  raiz.addEventListener('click', alPulsar);
  // «toggle» no burbujea: se escucha en captura.
  raiz.addEventListener('toggle', evento => {
    const d = evento.target.closest?.('details.escena-planos');
    if (!d || evento.target !== d || !abiertas) return;
    if (d.open) {
      abiertas.add(d.dataset.escena);
      // Si la escena se pintó sin sus planos (las cerradas ya no los
      // traen en la página), se redibuja para traerlos; si ya están,
      // basta cargar sus medios.
      if (!d.querySelector('.planos')) pintarEscenas();
      else cargarImagenes(d, proyectoActual()?.id);
    }
    else abiertas.delete(d.dataset.escena);
  }, true);
  // Selectores de modelo (plegados): se guardan en el proyecto.
  raiz.addEventListener('change', evento => {
    const d = proyectoActual()?.datos;
    if (!d) return;
    // Ubicación de la escena: la ficha de lugar manda sobre el desglose;
    // al corregirla, las fotos actuales (del lugar anterior) quedan
    // obsoletas y el redesglose de la escena ya usa la ubicación nueva.
    const ubicacion = evento.target.closest('[name="ubicacionEscena"]');
    if (ubicacion) {
      const escena = escenasDelEpisodio(d, d.episodioActual || 1).find(x => x.id === ubicacion.dataset.escena);
      if (!escena || escena.escenario === ubicacion.value) return;
      escena.escenario = ubicacion.value;
      for (const p of escena.planos || []) { if (p.imagen) p.imagenObsoleta = true; if (p.video) p.videoObsoleto = true; }
      guardar().then(() => pintarEscenas()).catch(e => avisar(explicar(e), 'error'));
      return;
    }
    const campo = evento.target.closest('[name="modeloImagen"], [name="modeloVideo"]');
    if (!campo) return;
    if (campo.name === 'modeloImagen') fijarModeloImagen(campo.value);
    d.ajustes = { ...(d.ajustes || {}), [campo.name]: campo.value };
    guardar().catch(e => avisar(explicar(e), 'error'));
  });
}

export function pintarEscenas() {
  fila = fila.then(() => new Promise(listo => requestAnimationFrame(() => { sinMoverPantalla(pintarAhora); listo(); })));
  return fila;
}

// Pintor de los lotes: redibujar la pantalla entera en CADA plano
// terminado (cientos de veces en un episodio largo) ahoga el teléfono
// — se pega, se reinicia la pestaña y se recalienta. Durante un lote el
// avance se sigue en el aviso vivo, el redibujo completo llega al
// terminar el trabajo, y entremedias como mucho cada 20 segundos.
let ultimoPintadoLote = 0;
function pintarEnLote() {
  const ahora = Date.now();
  if (ahora - ultimoPintadoLote < 20000) return;
  ultimoPintadoLote = ahora;
  pintarEscenas();
}

const caja = donde => (ultimoError?.donde === donde ? `<div class="caja-error" role="alert">${escapar(ultimoError.texto).replace(/\n/g, '<br>')}</div>` : '')
  + (ocupado?.donde === donde ? `<div class="progreso-caja"><div class="progreso-linea"><span class="spinner"></span><span class="aviso-vivo">${escapar(ocupado.aviso || 'Trabajando…')}</span></div>
      <button type="button" class="btn-sec" data-accion="detener" data-libre="1">Detener</button></div>` : '');

function datos() {
  const p = proyectoActual();
  const d = p?.datos;
  const numero = d?.episodioActual || 1;
  return { p, d, numero, ep: d?.episodios?.[numero] };
}

function fichaDe(u, id) {
  const v = (u.variantes || []).find(x => x.id === id);
  if (v) return { nombre: v.nombre, ruta: v.referencia?.ruta, obsoleta: v.obsoleta };
  const x = u.personajes.find(p => p.id === id);
  return { nombre: x?.nombre || id, ruta: x?.referencia?.ruta };
}

const conPunto = t => /[.!?…]$/.test(t) ? t : t + '.';

function pintarAhora() {
  if (!raiz) return;
  const { p, d, ep } = datos();
  if (ep?.estado !== 'completo') {
    raiz.innerHTML = `<div class="seccion"><h3>Escenas</h3></div><div class="card"><div class="empty">
      <svg class="icono"><use href="#i-pelicula"/></svg><p>Primero termina el guion en Historia: las escenas salen de él.</p></div></div>`;
    return;
  }
  const u = d.universo;
  const escenas = escenasDelEpisodio(d, d.episodioActual || 1);
  const planos = escenas.flatMap(e => e.planos || []);
  // Descartes pendientes: un video marcado como «de una imagen
  // anterior» (así quedaban con la versión que solo lo marcaba al
  // regenerar la imagen) se descarta aquí mismo, al enseñar la
  // sección: la imagen regenerada ya está guardada y no hay que
  // volver a generarla para deshacerse del video viejo.
  if (planos.some(x => x.videoObsoleto)) {
    for (const x of planos) if (x.videoObsoleto) { delete x.video; delete x.videoObsoleto; }
    guardar().catch(e => avisar(explicar(e), 'error'));
  }
  const sinDesglose = escenas.filter(e => !e.planos?.length).length;
  const sinImagen = planos.filter(x => !x.imagen || x.imagenObsoleta).length;
  // El lote de videos cubre TODO plano con imagen (acción y
  // cobertura): el número cuenta solo los que se pueden hacer ya.
  const sinVideo = planos.filter(x => x.imagen && !x.imagenObsoleta && (!x.video || x.videoObsoleto)).length;
  const conVideo = planos.filter(x => x.video && !x.videoObsoleto).length;
  const enCurso = planos.filter(x => x.operacion?.nombre).length;
  const sinVoz = escenas.filter(e => !vozVigente(e)).length;
  const actos = actosDelEpisodio(ep);
  const sinMusica = actos.filter(a => !musicaVigente(ep.musica?.[a.numero])).length;
  const fichasQueFaltan = u.personajes.filter(x => !x.referencia).map(x => x.nombre);
  const accion = planos.filter(x => x.tipo === 'accion').length;
  const vertical = d.formulario.formato !== '16:9';
  // Desgloses hechos antes de las reglas de continuidad (sin «quién está»).
  const antiguos = escenas.filter(e => e.planos?.length && !Array.isArray(e.presentes)).length;
  // La primera vez se abre la primera escena; después manda el dueño.
  if (!abiertas) abiertas = new Set(escenas[0] ? [escenas[0].id] : []);
  raiz.innerHTML = `
  <div class="seccion"><h3>Escenas</h3></div>
  <div class="card">
    ${fichasQueFaltan.length ? `<div class="caja-error">Faltan las fichas de ${escapar(fichasQueFaltan.join(', '))}. Sin ellas no se generan los planos donde aparecen.
      <button type="button" class="btn-sec" data-accion="ir-personajes">Ir a Personajes</button></div>` : ''}
    <p class="nota">${escenas.length} escenas · ${planos.length} planos${planos.length ? ` (${Math.round(100 * accion / planos.length)} % de acción) · ${planos.length - sinImagen} con imagen · ${conVideo} con video` : ''} · ${escenas.length - sinVoz} escenas con voz</p>
    ${enCurso && !ocupado ? `<p class="nota oro">Hay ${enCurso} video(s) que Veo ya estaba haciendo: pulsa «Generar todos los videos» o el botón del plano para seguirlos sin pagar otro.</p>` : ''}
    ${informe ? `<p class="nota">${escapar(informe)}</p>` : ''}
    ${antiguos ? `<p class="caja-error">${antiguos === escenas.length ? 'El desglose' : `El desglose de ${antiguos} escena(s)`} se hizo antes de las reglas de continuidad (quién está en la escena y dónde). Pulsa «Rehacer todo el desglose» antes de generar más imágenes.</p>` : ''}
    ${caja('general')}
    ${sinDesglose ? `<button type="button" class="btn ancho" data-accion="desglose">${planos.length ? `Desglosar las ${sinDesglose} escenas que faltan` : 'Hacer el desglose de planos'}</button>` : ''}
    ${!sinDesglose && sinImagen ? `<button type="button" class="btn ancho" data-accion="lote">Generar todas las imágenes (${sinImagen})</button>` : ''}
    ${!sinDesglose && sinVideo ? `<button type="button" class="${sinImagen ? 'btn-sec' : 'btn ancho'}" data-accion="lote-videos">Generar todos los videos (${sinVideo})</button>` : ''}
    ${!sinDesglose && !sinImagen && !sinVideo ? `<p class="nota oro">Todas las imágenes y los videos están hechos.</p>` : ''}
    ${!sinDesglose && sinVoz ? `<button type="button" class="btn-sec" data-accion="lote-voces">Generar todas las voces (${sinVoz})</button>` : ''}
    ${planos.length ? `<button type="button" class="btn-sec" data-accion="revisar">Revisar la puesta en escena</button>` : ''}
    ${planos.length ? `<button type="button" class="btn-sec" data-accion="rehacer-todo">Rehacer todo el desglose</button>` : ''}
    <details class="plegado"><summary>Modelos</summary>
      <label class="campo-linea">Modelo de imagen<select name="modeloImagen">${MODELOS_IMAGEN.map(m => `<option value="${m.valor}"${m.valor === modeloImagen(d) ? ' selected' : ''}>${m.etiqueta}</option>`).join('')}</select></label>
      <label class="campo-linea">Modelo de video<select name="modeloVideo">${MODELOS_VIDEO.map(m => `<option value="${m.valor}"${m.valor === modeloVideo(d) ? ' selected' : ''}>${m.etiqueta}</option>`).join('')}</select></label>
    </details>
  </div>
  ${escenas.map((e, n) => {
    const lugar = u.escenarios.find(x => x.id === e.escenario)?.nombre || '';
    const seg = Math.round(segundosDe(contarPalabras(textoEscena(e))));
    const totalPlanos = (e.planos || []).length;
    const conImagen = (e.planos || []).filter(p => p.imagen && !p.imagenObsoleta).length;
    const etiquetaImg = !totalPlanos || conImagen === totalPlanos ? `Regenerar todas las imágenes de esta escena (${totalPlanos})` : conImagen === 0 ? `Generar todas las imágenes de esta escena (${totalPlanos})` : `Generar las imágenes que faltan de esta escena (${totalPlanos - conImagen})`;
    return `<details class="card escena-planos" data-escena="${e.id}"${abiertas.has(e.id) ? ' open' : ''}>
      <summary><span class="escena-num">Escena ${n + 1}</span> ${escapar(e.titulo)} <span class="nota">· ${escapar(lugar)} · ≈ ${seg} s${e.planos?.length ? ` · ${e.planos.length} planos` : ''}</span></summary>
      ${Array.isArray(e.presentes) ? `<p class="nota">En escena desde el principio: ${escapar(e.presentes.map(id => nombreDe(u, id)).join(', ') || 'nadie')}</p>` : ''}
      ${e.proceso?.length ? `<p class="nota">Proceso en pasos: ${escapar(e.proceso.join(' → '))}</p>` : ''}
      <div class="lineas-compactas">${e.lineas.map(l => `<p><strong>${escapar(l.tipo === 'sistema' ? 'Sistema' : l.personaje === 'extra' ? (l.nombre || 'Extra') : fichaDe(u, l.personaje).nombre)}:</strong> ${escapar(l.texto)}</p>`).join('')}</div>
      ${caja('e-' + e.id)}
      ${abiertas.has(e.id) ? `<label class="campo-linea">Ubicación de esta escena<select name="ubicacionEscena" data-escena="${e.id}">${u.escenarios.map(x => `<option value="${x.id}"${x.id === e.escenario ? ' selected' : ''}>${escapar(x.nombre)}</option>`).join('')}</select></label>
      <div class="planos">${(e.planos || []).map((x, i) => `
        <div class="plano${vertical ? ' lado' : ''}">
          <div class="marco ${vertical ? 'vertical' : 'horizontal'}">${x.video ? `<video data-ruta="${escapar(x.video.ruta)}"${x.imagen ? ` data-portada="${escapar(x.imagen.ruta)}"` : ''} controls playsinline preload="none"></video>` : x.imagen ? `<img data-ruta="${escapar(x.imagen.ruta)}" alt="Plano ${i + 1}" data-ver="1" loading="lazy" decoding="async">` : `<span>Plano ${i + 1}</span>`}</div>
          <div class="plano-datos">
            <span class="etiqueta ${x.tipo === 'accion' ? 'propio' : 'defecto'}">${x.tipo === 'accion' ? `Acción · ${x.segundos || 4} s` : 'Cobertura · 1,5–3 s'}</span>
            <span class="nota">${x.encuadre ? escapar(NOMBRE_ENCUADRE[x.encuadre]) + ' · ' : ''}peso ${x.peso}${x.personajes.length ? ' · ' + escapar(x.personajes.map(id => nombreDe(u, id)).join(', ')) : ''}${x.entran?.length ? ' · entra ' + escapar(x.entran.map(id => nombreDe(u, id)).join(', ')) : ''}${x.salen?.length ? ' · sale ' + escapar(x.salen.map(id => nombreDe(u, id)).join(', ')) : ''}</span>
            <p class="ancla">«${escapar(x.ancla)}»</p>
            ${x.sistema ? `<p class="linea sistema"><span class="quien">Sistema</span>${escapar(x.sistema)}</p>` : ''}
            ${x.revision ? `<p class="aviso-obsoleta">Director de arte: ${escapar(conPunto(x.revision))}${x.imagenObsoleta ? ' La imagen quedó obsoleta.' : ''}</p>` : ''}
            ${caja('p-' + x.id)}
            ${x.video && x.videoObsoleto ? `<p class="aviso-obsoleta">El video es de una imagen anterior.</p>` : ''}
            <button type="button" class="${x.imagen && !x.imagenObsoleta ? 'btn-sec' : 'btn ancho'}" data-accion="imagen" data-escena="${e.id}" data-plano="${i}">${x.imagen ? 'Regenerar imagen' : 'Generar imagen'}</button>
            ${x.imagen && !x.imagenObsoleta ? `<button type="button" class="${x.video && !x.videoObsoleto ? 'btn-sec' : 'btn ancho'}" data-accion="video" data-escena="${e.id}" data-plano="${i}">${x.operacion?.nombre ? 'Seguir el video en curso' : x.video ? 'Regenerar video' : 'Generar video'}</button>` : ''}
            <details class="plegado"><summary>Ver el prompt</summary><p class="corto">${escapar(x.prompt)}</p>${x.estado ? `<p class="corto">Estado: ${escapar(x.estado)}</p>` : ''}${x.cambio ? `<p class="corto">Cambio: ${escapar(x.cambio)}</p>` : ''}${x.movimiento ? `<p class="corto">Movimiento: ${escapar(x.movimiento)}</p>` : ''}</details>
          </div>
        </div>`).join('')}</div>
      ${e.planos?.length ? `<button type="button" class="${conImagen === totalPlanos ? 'btn-sec' : 'btn ancho'}" data-accion="imagenes-escena" data-escena="${e.id}">${etiquetaImg}</button>
      <div class="voz-escena"><strong>Voz de la escena</strong>
        ${vozVigente(e) ? e.voz.tramos.map(t => `<audio data-ruta="${escapar(t.ruta)}" controls preload="none"></audio>`).join('') : ''}
        ${e.voz && !vozVigente(e) ? '<p class="aviso-obsoleta">Esta voz es de una versión anterior o de antes de cambiar una voz: rehazla.</p>' : ''}
        ${caja('v-' + e.id)}
        <button type="button" class="btn-sec" data-accion="voz" data-escena="${e.id}">${vozVigente(e) ? `Rehacer la voz de esta escena (≈ ${Math.round(segundosVoz(e))} s)` : 'Generar la voz de esta escena'}</button>
      </div>
      <button type="button" class="btn-sec" data-accion="redesglose" data-escena="${e.id}">Rehacer el desglose de esta escena</button>` : ''}` : (e.planos?.length ? `<p class="nota">Los planos de esta escena se cargan al abrirla.</p>` : '')}
    </details>`;
  }).join('')}
  <div class="seccion"><h3>Música</h3></div>
  <div class="card">
    <p class="nota">Una pieza por acto que dura todo el acto, compuesta por el director musical a partir de lo que pasa en cada escena. El ambiente y los efectos ya los pone cada video.</p>
    ${actos.map(a => { const m = ep.musica?.[a.numero]; return `<div class="pista"><strong>Acto ${a.numero}</strong>${musicaVigente(m) || (m?.brief && m.version) ? `<p class="corto">${escapar(m.brief)}</p>` : ''}${musicaVigente(m) ? `<audio data-ruta="${escapar(m.ruta)}" controls preload="none"></audio>` : ''}</div>`; }).join('')}
    ${caja('musica')}
    ${sinMusica ? `<button type="button" class="btn ancho" data-accion="musica">Generar la música (${sinMusica} ${sinMusica === 1 ? 'pista' : 'pistas'})</button>` : `<button type="button" class="btn-sec" data-accion="rehacer-musica">Rehacer la música</button>`}
  </div>`;
  raiz.querySelectorAll('[data-accion]').forEach(b => { if (ocupado && !b.dataset.libre) b.disabled = true; });
  // SOLO se descargan los medios de las escenas ABIERTAS (y la música):
  // cargar de golpe las imágenes de todo el episodio (630 planos en La
  // Balsa) revienta la memoria de la pestaña del teléfono — se reinicia
  // sola y el teléfono se recalienta — y el dueño revisa una escena cada
  // vez. Más aún: las escenas cerradas ni siquiera traen sus planos en
  // la página (se pintan al abrirlas), así que el redibujo entero es
  // ligero. Los audios de escena van dentro de su escena abierta; aquí
  // solo se firman los de la música.
  for (const det of raiz.querySelectorAll('details.escena-planos[open]')) cargarImagenes(det, p.id);
  for (const au of raiz.querySelectorAll('.pista audio[data-ruta]')) cargarImagenes(au.closest('.card') || au.parentElement, p.id);
}

function aviso(texto) {
  if (!ocupado) return;
  ocupado.aviso = texto;
  raiz.querySelectorAll('.aviso-vivo').forEach(s => { s.textContent = texto; });
}

async function imagenPlano(escena, indice, opciones) {
  const { p, d } = datos();
  const u = d.universo;
  const plano = escena.planos[indice];
  const personajes = plano.personajes.map(id => fichaDe(u, id));
  const falta = personajes.find(x => !x.ruta);
  if (falta) throw new Error(`Falta la ficha de ${falta.nombre}. Genérala en Personajes: sin ella este plano no se genera, para no cambiarle la cara.`);
  const anterior = escena.planos[indice - 1];
  // El primer plano (general) es el mapa de la escena para los siguientes.
  const mapa = indice > 0 && escena.planos[0]?.encuadre === 'general' && !escena.planos[0].imagenObsoleta ? escena.planos[0].imagen?.ruta : undefined;
  const fuera = (plano.presentes || []).filter(id => !plano.personajes.includes(id)).map(id => nombreDe(u, id));
  // Encuadre cerrado: solo el personaje visible, sin el mapa general como
  // composición a copiar y sin el estado de los demás presentes. Un rostro
  // no puede mostrar a la vez toda la escena, y pedirlo atasca a Google
  // hasta el límite de tiempo (fallo visto en un primer plano de cobertura).
  const cerrado = plano.encuadre === 'primer_plano' || plano.encuadre === 'detalle';
  const nombresVisibles = personajes.map(x => x.nombre);
  const nombresPresentes = (plano.presentes || []).map(id => nombreDe(u, id));
  const estado = cerrado
    ? textoSoloVisibles(plano.estado || '', nombresVisibles, nombresPresentes)
    : (plano.estado || '');
  const cambio = cerrado
    ? textoSoloVisibles(plano.cambio || '', nombresVisibles, nombresPresentes)
    : (indice > 0 ? plano.cambio || '' : '');
  const cuerpo = {
    proyecto: p.id, clave: 'plano-' + plano.id, prompt: plano.prompt, formato: d.formulario.formato, modelo: modeloImagen(d), encuadre: plano.encuadre || undefined,
    personajes: personajes.map(x => ({ nombre: x.nombre, ruta: x.ruta })),
    continuidad: anterior?.imagen?.ruta || undefined,
    situacion: cerrado ? undefined : mapa,
    estado: estado || undefined,
    cambio: cambio || undefined,
    fuera,
    lugar: textoDelLugar(u.escenarios.find(x => x.id === escena.escenario)),
    ecchi: esEcchi(d.formulario),
    direccion: direccionDeAspecto(d.formulario),
  };
  const r = await pedirMedio('/api/imagen', cuerpo, opciones);
  recordarUrl(r.ruta, r.url);
  for (const a of r.avisos || []) avisar(a);
  plano.imagen = { ruta: r.ruta, modelo: r.modelo, fecha: Date.now() };
  plano.imagenObsoleta = false;
  // El video se hizo desde la imagen anterior: ya no corresponde a
  // este plano. Se descarta en el acto, no se deja marcado: la
  // tarjeta vuelve a enseñar la imagen nueva (antes el video viejo
  // tapaba la vista previa) y el hueco queda listo para generar el
  // video nuevo cuando el usuario quiera. El archivo viejo vive en
  // la ruta fija de este plano y el próximo video lo sobrescribe.
  delete plano.video;
  delete plano.videoObsoleto;
  await guardar();
}

async function trabajar(donde, tarea) {
  const control = crearControl();
  ocupado = { donde, control, aviso: 'Trabajando…' };
  ultimoError = null;
  await pintarEscenas();
  try {
    const mensaje = await tarea({ control, aviso, guardar: () => guardar() });
    if (mensaje) avisar(mensaje, 'success');
  } catch (e) {
    ultimoError = { donde, texto: e.detenido ? e.message + (e.cuenta ? ' ' + resumenTanda(e.cuenta) + '.' : '') : explicar(e) };
    if (!e.detenido) avisar(e.message, 'error');
  } finally {
    ocupado = null;
    await pintarEscenas();
  }
}

function textoInforme(r) {
  const partes = [];
  if (r.revisadas) partes.push(`El director de arte revisó ${r.revisadas} escena(s)${r.correcciones ? ` y corrigió ${r.correcciones} plano(s); las imágenes afectadas quedan marcadas como obsoletas` : ' y no encontró fallos en ellas'}.`);
  if (r.avisos) partes.push(`Dejó ${r.avisos} aviso(s) en planos que necesitan tu decisión: en esas tarjetas dice «Director de arte: AVISO».`);
  if (r.sinRevisar.length) partes.push(`No pudo revisar ${r.sinRevisar.length} escena(s) (posible límite de peticiones): no se da por buenas.`);
  return partes.join(' ');
}

async function alPulsar(evento) {
  const img = evento.target.closest('img[data-ver]');
  if (img?.src) { verImagen(img.src, img.alt); return; }
  const boton = evento.target.closest('[data-accion]');
  if (!boton || boton.disabled) return;
  const accion = boton.dataset.accion;
  if (accion === 'detener') { ocupado?.control.detener(); return; }
  if (ocupado) return;
  const { d, numero } = datos();
  if (!d) return;
  if (accion === 'ir-personajes') { document.dispatchEvent(new CustomEvent('ir-a', { detail: 'personajes' })); return; }
  const escenas = escenasDelEpisodio(d, numero);
  if (accion === 'desglose') {
    return trabajar('general', async o => {
      const r = await desglosar(d, numero, { ...o, alAvanzar: pintarEnLote });
      informe = textoInforme(r);
      return 'Desglose listo.';
    });
  }
  if (accion === 'rehacer-todo') {
    return trabajar('general', async o => {
      const r = await desglosar(d, numero, { ...o, rehacerTodo: true, alAvanzar: pintarEnLote });
      informe = textoInforme(r);
      return 'Desglose rehecho con las reglas de continuidad.';
    });
  }
  if (accion === 'redesglose') {
    const id = boton.dataset.escena;
    return trabajar('e-' + id, async o => {
      const r = await desglosar(d, numero, { ...o, soloEscena: id });
      informe = textoInforme(r);
      return 'Desglose de la escena rehecho.';
    });
  }
  if (accion === 'revisar') {
    return trabajar('general', async o => {
      const total = { revisadas: 0, correcciones: 0, avisos: 0, sinRevisar: [] };
      await asegurarEquipo(d, numero, o);
      const conPlanos = escenas.filter(e => e.planos?.length);
      for (let i = 0; i < conPlanos.length; i += 5) {
        try {
          const r = await revisar(d, conPlanos.slice(i, i + 5), o);
          total.revisadas += r.revisadas; total.correcciones += r.correcciones; total.avisos += r.avisos || 0; total.sinRevisar.push(...r.sinRevisar);
        } catch (e) {
          if (e.detenido) throw e;
          total.sinRevisar.push(...conPlanos.slice(i, i + 5).map(x => x.id));
        }
      }
      informe = textoInforme(total);
      return 'Revisión terminada.';
    });
  }
  if (accion === 'imagen') {
    const escena = escenas.find(e => e.id === boton.dataset.escena);
    const indice = Number(boton.dataset.plano);
    return trabajar('p-' + escena.planos[indice].id, async o => { await imagenPlano(escena, indice, o); return 'Imagen lista.'; });
  }
  if (accion === 'video') {
    const escena = escenas.find(e => e.id === boton.dataset.escena);
    const plano = escena.planos[Number(boton.dataset.plano)];
    return trabajar('p-' + plano.id, async o => {
      await videoPlano({ proyectoId: proyectoActual().id, datos: d, escena, plano, ...o });
      return 'Video listo.';
    });
  }
  if (accion === 'lote-videos') {
    return trabajar('general', async o => {
      const elementos = escenas.flatMap(e => (e.planos || []).filter(x => x.imagen && !x.imagenObsoleta).map(x => ({ escena: e, plano: x })));
      const cuenta = await tanda(elementos, {
        ...o,
        palabra: 'generados',
        yaHecho: el => Boolean(el.plano.video) && !el.plano.videoObsoleto && !el.plano.operacion,
        hacer: (el, op) => { op.aviso(`plano ${el.plano.id}…`); return videoPlano({ proyectoId: proyectoActual().id, datos: d, escena: el.escena, plano: el.plano, control: op.control, aviso: t => op.aviso(`plano ${el.plano.id} · ${t}`), guardar: o.guardar }); },
        alAvanzar: pintarEnLote,
      });
      if (cuenta.fallidos) ultimoError = { donde: 'general', texto: resumenTanda(cuenta) + '.\n' + cuenta.errores.map(e => `Plano ${e.elemento.plano.id}: ${e.texto}`).join('\n') };
      return resumenTanda(cuenta) + '.';
    });
  }
  if (accion === 'voz') {
    const escena = escenas.find(e => e.id === boton.dataset.escena);
    return trabajar('v-' + escena.id, async o => { await vozEscena({ proyectoId: proyectoActual().id, datos: d, escena, ...o }); return 'Voz lista.'; });
  }
  if (accion === 'lote-voces') {
    return trabajar('general', async o => {
      const cuenta = await tanda(escenas, {
        ...o, palabra: 'hechas',
        yaHecho: e => vozVigente(e),
        hacer: (e, op) => vozEscena({ proyectoId: proyectoActual().id, datos: d, escena: e, control: op.control, aviso: op.aviso, guardar: o.guardar }),
        alAvanzar: pintarEnLote,
      });
      if (cuenta.fallidos) ultimoError = { donde: 'general', texto: resumenTanda(cuenta) + '.\n' + cuenta.errores.map(x => `${x.elemento.titulo}: ${x.texto}`).join('\n') };
      return 'Voces: ' + resumenTanda(cuenta) + '.';
    });
  }
  if (accion === 'musica' || accion === 'rehacer-musica') {
    return trabajar('musica', async o => {
      if (accion === 'rehacer-musica') d.episodios[numero].musica = {};
      await generarMusica({ proyectoId: proyectoActual().id, datos: d, numero, ...o, alAvanzar: pintarEnLote });
      return 'Música lista.';
    });
  }
  if (accion === 'imagenes-escena') {
    const escena = escenas.find(e => e.id === boton.dataset.escena);
    return trabajar('e-' + escena.id, async o => {
      const elementos = (escena.planos || []).map((x, i) => ({ escena, indice: i, plano: x }));
      // Si la escena ya está completa y vigente, el botón regenera todas;
      // si no, la tanda salta las que ya están bien, como el lote general.
      const regenerando = elementos.length > 0 && elementos.every(el => el.plano.imagen && !el.plano.imagenObsoleta);
      const cuenta = await tanda(elementos, {
        ...o,
        yaHecho: regenerando ? () => false : (el => Boolean(el.plano.imagen) && !el.plano.imagenObsoleta),
        hacer: (el, op) => { op.aviso(`plano ${el.plano.id}…`); return imagenPlano(el.escena, el.indice, op); },
        alAvanzar: pintarEnLote,
      });
      if (cuenta.fallidos) ultimoError = { donde: 'e-' + escena.id, texto: resumenTanda(cuenta) + '.\n' + cuenta.errores.map(e => `Plano ${e.elemento.plano.id}: ${e.texto}`).join('\n') };
      return resumenTanda(cuenta) + '.';
    });
  }
  if (accion === 'lote') {
    return trabajar('general', async o => {
      const elementos = escenas.flatMap(e => (e.planos || []).map((x, i) => ({ escena: e, indice: i, plano: x })));
      const cuenta = await tanda(elementos, {
        ...o,
        yaHecho: el => Boolean(el.plano.imagen) && !el.plano.imagenObsoleta,
        hacer: (el, op) => { op.aviso(`plano ${el.plano.id}…`); return imagenPlano(el.escena, el.indice, op); },
        alAvanzar: pintarEnLote,
      });
      if (cuenta.fallidos) ultimoError = { donde: 'general', texto: resumenTanda(cuenta) + '.\n' + cuenta.errores.map(e => `Plano ${e.elemento.plano.id}: ${e.texto}`).join('\n') };
      return resumenTanda(cuenta) + '.';
    });
  }
}
