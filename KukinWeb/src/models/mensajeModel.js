/**
 * Modelo de mensajes de contacto.
 * Guarda los mensajes en data/mensajes.json, que funciona como una base de datos sencilla.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const carpetaDatos = path.join(__dirname, '..', '..', 'data');
const archivo = path.join(carpetaDatos, 'mensajes.json');

// Temas que se pueden elegir en el formulario (el servidor solo acepta estos valores)
const TEMAS = [
  { valor: 'receta', texto: 'Sugerir una receta o un ingrediente' },
  { valor: 'error', texto: 'Reportar un error en la app' },
  { valor: 'aviso', texto: 'Que me avisen cuando llegue a Google Play' },
  { valor: 'otro', texto: 'Otro tema' }
];

const LIMITES = { nombreMax: 80, correoMax: 120, mensajeMin: 10, mensajeMax: 1000 };

function leerTodos() {
  try {
    const contenido = fs.readFileSync(archivo, 'utf8');
    const datos = JSON.parse(contenido);
    return Array.isArray(datos) ? datos : [];
  } catch (err) {
    return []; // si el archivo no existe o está vacío, todavía no hay mensajes
  }
}

function guardarTodos(mensajes) {
  fs.mkdirSync(carpetaDatos, { recursive: true });
  fs.writeFileSync(archivo, JSON.stringify(mensajes, null, 2), 'utf8');
}

/** Limpia y valida los datos del formulario. Devuelve { valores, errores }. */
function validar(cuerpo) {
  const valores = {
    nombre: String(cuerpo.nombre || '').trim(),
    correo: String(cuerpo.correo || '').trim().toLowerCase(),
    tema: String(cuerpo.tema || '').trim(),
    mensaje: String(cuerpo.mensaje || '').trim()
  };
  const errores = {};

  if (!valores.nombre) errores.nombre = 'Escribe tu nombre.';
  else if (valores.nombre.length > LIMITES.nombreMax) errores.nombre = 'Tu nombre puede tener hasta ' + LIMITES.nombreMax + ' caracteres.';

  if (!valores.correo) errores.correo = 'Escribe tu correo electrónico.';
  else if (valores.correo.length > LIMITES.correoMax || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valores.correo)) {
    errores.correo = 'Escribe un correo válido, por ejemplo: nombre@correo.com';
  }

  if (!TEMAS.some((t) => t.valor === valores.tema)) errores.tema = 'Elige de qué se trata tu mensaje.';

  if (valores.mensaje.length < LIMITES.mensajeMin) errores.mensaje = 'Cuéntanos un poco más (mínimo ' + LIMITES.mensajeMin + ' caracteres).';
  else if (valores.mensaje.length > LIMITES.mensajeMax) errores.mensaje = 'Tu mensaje puede tener hasta ' + LIMITES.mensajeMax + ' caracteres.';

  return { valores, errores };
}

/** Crea y guarda un mensaje nuevo. Devuelve el mensaje guardado. */
function crear(valores) {
  const mensajes = leerTodos();
  const nuevo = {
    id: crypto.randomUUID(),
    nombre: valores.nombre,
    correo: valores.correo,
    tema: valores.tema,
    mensaje: valores.mensaje,
    fecha: new Date().toISOString()
  };
  mensajes.push(nuevo);
  guardarTodos(mensajes);
  return nuevo;
}

function buscarPorId(id) {
  return leerTodos().find((m) => m.id === id) || null;
}

/** Todos los mensajes, del más reciente al más antiguo. */
function listar() {
  return leerTodos().sort((a, b) => b.fecha.localeCompare(a.fecha));
}

function textoTema(valor) {
  const tema = TEMAS.find((t) => t.valor === valor);
  return tema ? tema.texto : 'Otro tema';
}

/** Oculta parte del correo para no exponerlo completo en pantalla: jesus@gmail.com → je***@gmail.com */
function ocultarCorreo(correo) {
  const [usuario, dominio] = String(correo).split('@');
  if (!dominio) return '***';
  return usuario.slice(0, 2) + '***@' + dominio;
}

module.exports = { TEMAS, LIMITES, validar, crear, buscarPorId, listar, textoTema, ocultarCorreo };
