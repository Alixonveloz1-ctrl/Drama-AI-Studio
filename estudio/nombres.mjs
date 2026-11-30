// ════════════════════════════════════════════════════════════════
// NOMBRES Y RASGOS SORTEADOS (decisión del dueño, 2026-11-29).
//
// La queja: en todos los dramas el protagonista se llamaba Leo y
// tenía la misma cara. El modelo, sin ninguna regla, cae siempre en
// sus nombres y rostros favoritos. La solución NO es pedirle
// «variedad»: la APP sortea la identidad de cada proyecto — nombres
// y rasgos físicos salen de estas listas, por azar, y el creador de
// personajes está obligado a usarlos (la validación del universo
// rechaza un nombre fuera del sorteo). El sorteo se hace una vez por
// proyecto, al crear el universo, y queda guardado en el formulario.
//
// Excepción: los nombres que el dueño escribe en SU concepto mandan
// (son canon). Si la historia viene de un video importado, el
// concepto no es del dueño: ahí el sorteo manda sobre todo el
// reparto, porque la importación promete personajes nuevos.
// ════════════════════════════════════════════════════════════════

export const NOMBRES_HOMBRE = [
  'Adrián', 'Alejandro', 'Alonso', 'Álvaro', 'Andrés', 'Bruno', 'Carlos', 'César', 'Cristian', 'Damián',
  'Daniel', 'Dario', 'David', 'Diego', 'Eduardo', 'Emilio', 'Enrique', 'Esteban', 'Fabián', 'Federico',
  'Felipe', 'Fernando', 'Gabriel', 'Gonzalo', 'Guillermo', 'Gustavo', 'Héctor', 'Hugo', 'Ignacio', 'Iván',
  'Javier', 'Joaquín', 'Jorge', 'José', 'Juan', 'Julián', 'Leonardo', 'Lorenzo', 'Lucas', 'Luis',
  'Manuel', 'Marcos', 'Mario', 'Martín', 'Mateo', 'Matías', 'Mauricio', 'Maximiliano', 'Miguel', 'Nicolás',
  'Óscar', 'Pablo', 'Patricio', 'Pedro', 'Rafael', 'Ramiro', 'Ramón', 'Raúl', 'Renato', 'Ricardo',
  'Roberto', 'Rodrigo', 'Rolando', 'Román', 'Rubén', 'Salvador', 'Samuel', 'Santiago', 'Sebastián', 'Sergio',
  'Simón', 'Tomás', 'Valentín', 'Vicente', 'Víctor', 'Alexander', 'Anthony', 'Brandon', 'Brian', 'Christopher',
  'Dominic', 'Dylan', 'Edward', 'Ethan', 'George', 'Henry', 'Jack', 'James', 'Jason', 'Jonathan',
  'Kevin', 'Liam', 'Logan', 'Marcus', 'Michael', 'Nathan', 'Nicholas', 'Oliver', 'Patrick', 'Richard',
  'Robert', 'Ryan', 'Samuel', 'Scott', 'Thomas', 'Tyler', 'Vincent', 'William', 'Zachary', 'Akira',
  'Chen', 'Daichi', 'Feng', 'Gang', 'Hao', 'Haruto', 'Hiroshi', 'Jae', 'Jian', 'Jin',
  'Jun', 'Kai', 'Kazuki', 'Kenji', 'Lei', 'Liang', 'Min-jun', 'Peng', 'Ren', 'Riku',
  'Ryo', 'Seo-jun', 'Shen', 'Sora', 'Takeshi', 'Tao', 'Wei', 'Xiang', 'Yang', 'Yuki',
  'Yuto', 'Zhang', 'Aldo', 'Aric', 'Axel', 'Bastian', 'Cael', 'Cassius', 'Dorian', 'Draco',
  'Elías', 'Emrys', 'Evander', 'Fenris', 'Gareth', 'Hadrian', 'Idris', 'Kael', 'Kian', 'Lucian',
  'Magnus', 'Orion', 'Ronan', 'Silas', 'Theron', 'Tristan', 'Xander', 'Zephyr',
];

export const NOMBRES_MUJER = [
  'Adriana', 'Alejandra', 'Alicia', 'Alma', 'Amelia', 'Ana', 'Andrea', 'Ángela', 'Antonia', 'Ariana',
  'Beatriz', 'Bianca', 'Camila', 'Carla', 'Carmen', 'Carolina', 'Catalina', 'Cecilia', 'Celeste', 'Clara',
  'Claudia', 'Cristina', 'Daniela', 'Débora', 'Diana', 'Elena', 'Elisa', 'Emilia', 'Erika', 'Estefanía',
  'Eva', 'Fernanda', 'Florencia', 'Gabriela', 'Gisela', 'Gloria', 'Graciela', 'Inés', 'Ingrid', 'Irene',
  'Isabel', 'Isabela', 'Jimena', 'Johanna', 'Josefina', 'Juana', 'Julia', 'Julieta', 'Karina', 'Karla',
  'Larissa', 'Laura', 'Leonor', 'Leticia', 'Liliana', 'Lorena', 'Lucía', 'Luisa', 'Luna', 'Magdalena',
  'Manuela', 'Marcela', 'Margarita', 'María', 'Mariana', 'Marina', 'Marta', 'Martina', 'Melina', 'Mercedes',
  'Micaela', 'Milena', 'Miranda', 'Mónica', 'Natalia', 'Nerea', 'Nicole', 'Noelia', 'Nuria', 'Olivia',
  'Paloma', 'Paola', 'Patricia', 'Paula', 'Paulina', 'Pilar', 'Rafaela', 'Raquel', 'Rebeca', 'Regina',
  'Renata', 'Rita', 'Rocío', 'Romina', 'Rosa', 'Rosario', 'Roxana', 'Sabrina', 'Salomé', 'Samantha',
  'Sandra', 'Sara', 'Selena', 'Silvia', 'Sofía', 'Sol', 'Sonia', 'Susana', 'Tamara', 'Tania',
  'Tatiana', 'Teresa', 'Valentina', 'Valeria', 'Vanesa', 'Verónica', 'Victoria', 'Violeta', 'Virginia', 'Viviana',
  'Ximena', 'Yasmin', 'Yolanda', 'Zoe', 'Akari', 'Aiko', 'Anqi', 'Bao', 'Chen', 'Emiko',
  'Fang', 'Hana', 'Haruka', 'Hikari', 'Hua', 'Ji-woo', 'Jia', 'Kaori', 'Keiko', 'Lan',
  'Li', 'Lian', 'Mei', 'Mika', 'Min-seo', 'Naomi', 'Niu', 'Qing', 'Rin', 'Sakura',
  'Seo-yeon', 'Shu', 'Suki', 'Xiu', 'Yan', 'Ying', 'Yoko', 'Yua', 'Yui', 'Yuna',
  'Aria', 'Astrid', 'Aurora', 'Bianca', 'Calista', 'Dafne', 'Delia', 'Eliana', 'Freya', 'Gaia',
  'Isolde', 'Lia', 'Lyra', 'Maia', 'Nadia', 'Odette', 'Ophelia', 'Serena', 'Thalia', 'Vera',
];

// ─── Rasgos físicos sorteables ───
// Cada ficha de identidad combina una pieza de cada lista. Las listas
// de ojos y pelo dependen de los rasgos elegidos en el formulario
// (asiáticos u occidentales): una rubia occidental sale del sorteo
// occidental, no como una asiática teñida.
const CARA_MUJER = [
  'rostro ovalado y armonioso', 'rostro en forma de corazón', 'rostro redondeado de mejillas llenas y dulces',
  'rostro alargado y elegante', 'rostro de mandíbula suave pero definida', 'rostro anguloso de pómulos marcados',
  'rostro fino de pómulos altos', 'rostro de facciones delicadas y mentón pequeño', 'rostro sereno de líneas clásicas',
  'rostro expresivo de mejillas altas', 'rostro de mandíbula firme y femenina', 'rostro juvenil de mejillas suaves',
];
const CARA_HOMBRE = [
  'rostro cuadrado de mandíbula marcada', 'rostro alargado y anguloso', 'rostro ovalado de facciones firmes',
  'rostro de pómulos altos y mentón fuerte', 'rostro ancho de mandíbula poderosa', 'rostro fino de líneas elegantes',
  'rostro triangular de mentón afilado', 'rostro de facciones duras y simétricas', 'rostro juvenil de mandíbula definida',
  'rostro maduro de rasgos nobles', 'rostro de mejillas marcadas y mirada profunda', 'rostro atlético de cuello fuerte',
];
const OJOS_MUJER_ASIA = [
  'ojos marrón oscuro, grandes y luminosos', 'ojos negros almendrados de mirada intensa', 'ojos marrón miel con brillo cálido',
  'ojos marrón chocolate, redondos y expresivos', 'ojos oscuros con doble párpado marcado', 'ojos marrón avellana de mirada dulce',
];
const OJOS_MUJER_OCC = [
  'ojos verdes de mirada penetrante', 'ojos azules claros y luminosos', 'ojos grises de mirada serena',
  'ojos avellana con destellos dorados', 'ojos marrón claro, cálidos y expresivos', 'ojos azul verdoso muy llamativos',
];
const OJOS_HOMBRE_ASIA = [
  'ojos marrón oscuro de mirada firme', 'ojos negros y profundos', 'ojos marrón miel de mirada tranquila',
  'ojos oscuros almendrados', 'ojos marrón chocolate de mirada intensa', 'ojos negros de cejas pobladas',
];
const OJOS_HOMBRE_OCC = [
  'ojos verdes de mirada segura', 'ojos azules de mirada fría', 'ojos grises de mirada penetrante',
  'ojos avellana de mirada cálida', 'ojos marrón claro de mirada noble', 'ojos azul oscuro muy expresivos',
];
const NARIZ = [
  'nariz pequeña y refinada', 'nariz recta y elegante', 'nariz fina de punta delicada', 'nariz proporcionada de perfil clásico',
  'nariz recta de puente alto', 'nariz pequeña ligeramente respingada',
];
const LABIOS_MUJER = [
  'labios llenos y bien definidos', 'labios carnosos de arco marcado', 'labios suaves de sonrisa amplia',
  'labios gruesos muy femeninos', 'labios de corazón, llenos y rosados', 'labios definidos de sonrisa segura',
];
const LABIOS_HOMBRE = [
  'labios firmes y bien definidos', 'labios proporcionados de gesto serio', 'labios llenos de sonrisa escasa',
  'labios rectos de expresión dura', 'labios carnosos de sonrisa fácil', 'labios finos de gesto concentrado',
];
const PELO_MUJER_ASIA = [
  'pelo negro largo y liso hasta la cintura', 'pelo negro ondulado hasta media espalda', 'pelo castaño oscuro liso con flequillo',
  'pelo negro en coleta alta y pulida', 'pelo castaño caoba con ondas suaves', 'pelo negro corto, a la altura de los hombros',
  'pelo castaño teñido con reflejos miel', 'pelo negro recogido en un moño bajo elegante', 'pelo marrón chocolate con rizos suaves',
  'pelo negro con raya al medio y ondas grandes',
];
const PELO_MUJER_OCC = [
  'pelo rubio dorado largo y ondulado', 'pelo castaño claro con mechas rubias', 'pelo pelirrojo cobrizo y brillante',
  'pelo rubio platino liso y largo', 'pelo moreno oscuro, largo y con volumen', 'pelo rubio miel en ondas suaves',
  'pelo castaño rojizo hasta los hombros', 'pelo negro azabache largo y liso', 'pelo rubio ceniza con ondas de playa',
  'pelo chocolate con rizos definidos',
];
const PELO_HOMBRE_ASIA = [
  'pelo negro peinado hacia atrás', 'pelo negro con flequillo ladeado', 'pelo castaño oscuro despeinado con estilo',
  'pelo negro corto y pulcro', 'pelo negro de largo medio peinado con raya', 'pelo negro ligeramente ondulado',
  'pelo castaño teñido con puntas claras', 'pelo negro recogido en una coleta corta',
];
const PELO_HOMBRE_OCC = [
  'pelo castaño claro peinado hacia atrás', 'pelo rubio oscuro corto y pulcro', 'pelo moreno ondulado de largo medio',
  'pelo castaño con barba de dos días', 'pelo negro azabache con raya al lado', 'pelo rojizo corto y ordenado',
  'pelo castaño despeinado con volumen', 'pelo rubio ceniza peinado hacia arriba',
];
const DETALLE_MUJER = [
  'un lunar pequeño junto a la comisura de los labios', 'hoyuelos que aparecen al sonreír', 'una mirada especialmente intensa',
  'cejas pobladas y muy expresivas', 'una sonrisa amplia y contagiosa', 'un lunar delicado en la mejilla',
  'pecas apenas visibles sobre la nariz', 'una cicatriz finísima, casi invisible, en la ceja',
];
const DETALLE_HOMBRE = [
  'una cicatriz fina en la mejilla', 'barba de dos días muy cuidada', 'un lunar marcado en la mandíbula',
  'cejas pobladas de gesto duro', 'hoyuelos que aparecen al sonreír', 'una mirada que impone respeto',
  'una cicatriz pequeña en la ceja', 'una sonrisa torcida muy característica',
];

const tomar = (lista, azar) => lista[Math.floor(azar() * lista.length)];
function barajar(lista, azar) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

// El sorteo completo de un proyecto: 6 fichas de hombre y 6 de mujer
// (el universo crea entre 3 y 7 personajes; sobran fichas a propósito).
// `azar` es inyectable para las pruebas; en producción es Math.random.
export function sorteoPersonajes(formulario, azar = Math.random) {
  const occ = formulario?.rasgos === 'occidentales';
  const ficha = (nombre, sexo) => sexo === 'mujer'
    ? {
        nombre, sexo,
        cara: tomar(CARA_MUJER, azar),
        ojos: tomar(occ ? OJOS_MUJER_OCC : OJOS_MUJER_ASIA, azar),
        nariz: tomar(NARIZ, azar),
        labios: tomar(LABIOS_MUJER, azar),
        pelo: tomar(occ ? PELO_MUJER_OCC : PELO_MUJER_ASIA, azar),
        detalle: tomar(DETALLE_MUJER, azar),
      }
    : {
        nombre, sexo,
        cara: tomar(CARA_HOMBRE, azar),
        ojos: tomar(occ ? OJOS_HOMBRE_OCC : OJOS_HOMBRE_ASIA, azar),
        nariz: tomar(NARIZ, azar),
        labios: tomar(LABIOS_HOMBRE, azar),
        pelo: tomar(occ ? PELO_HOMBRE_OCC : PELO_HOMBRE_ASIA, azar),
        detalle: tomar(DETALLE_HOMBRE, azar),
      };
  return {
    hombres: barajar(NOMBRES_HOMBRE, azar).slice(0, 6).map(n => ficha(n, 'hombre')),
    mujeres: barajar(NOMBRES_MUJER, azar).slice(0, 6).map(n => ficha(n, 'mujer')),
  };
}

// El bloque que viaja en el prompt del universo. Vacío si el proyecto
// no tiene sorteo (proyectos anteriores a esta regla).
export function textoSorteo(formulario) {
  const s = formulario?.sorteo;
  if (!s?.hombres?.length && !s?.mujeres?.length) return '';
  const linea = f => `  - ${f.nombre}: ${f.cara}; ${f.ojos}; ${f.nariz}; ${f.labios}; ${f.pelo}; rasgo distintivo: ${f.detalle}.`;
  return `
SORTEO DE IDENTIDAD DE ESTE PROYECTO (lo hace la app; es obligatorio y no se negocia): los personajes recurrentes toman su nombre y su cara de estas fichas, EN ORDEN dentro de cada sexo: el primer hombre del reparto usa la primera ficha de hombres, el segundo la segunda, y lo mismo con las mujeres. El nombre se usa TAL CUAL, sin apellidos y sin cambios. El «aspecto» y el «appearance» de cada personaje se construyen DESDE los rasgos de su ficha: esa cara, esos ojos, esa nariz, esos labios, ese pelo y ese rasgo distintivo son los suyos (puedes completar complexión, época, ropa y oficio, pero la cara sorteada manda: dos dramas nunca comparten protagonista porque dos sorteos nunca coinciden). Si el concepto del dueño ya nombra a un personaje, ese nombre se conserva para él y se le asigna la primera ficha libre de su sexo; el sorteo sigue con los demás.
HOMBRES SORTEADOS:
${(s.hombres || []).map(linea).join('\n')}
MUJERES SORTEADAS:
${(s.mujeres || []).map(linea).join('\n')}
`;
}
