'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '../public/reports.css'), 'utf8');
const js = fs.readFileSync(path.join(__dirname, '../public/reports.js'), 'utf8');
const operationsJs = fs.readFileSync(path.join(__dirname, '../public/operations.js'), 'utf8');

test('usa el hash oficial de Leaflet para no bloquear el mapa', () => {
  assert.match(html, /leaflet@1\.9\.4\/dist\/leaflet\.css/);
  assert.match(html, /sha256-p4NxAoJBhIIN\+hmNHrzRCf9tD\/miZyoHS5obTRR9BMY=/);
  assert.doesNotMatch(html, /miZyoZOZUeZ9qjL2E93/);
  assert.match(html, /reports\.css\?v=3/);
});

test('el mapa está contenido en la tarjeta y los estilos son responsivos', () => {
  assert.match(css, /#reportesArea \.reporte-map-shell\s*\{/);
  assert.match(css, /overflow: hidden/);
  assert.match(css, /#reportesArea \.reporte-map\s*\{/);
  assert.match(css, /isolation: isolate/);
  assert.match(css, /@media \(max-width: 600px\)/);
});

test('todas las coordenadas externas pertenecen al formulario del reporte', () => {
  for (const id of ['reporteLatitud', 'reporteLongitud', 'reporteReferencia']) {
    const exp = new RegExp('<input[^>]*id="' + id + '"[^>]*form="formReporte"');
    assert.match(html, exp);
  }
  assert.match(html, /id="enviarReporte"[^>]*type="submit"[^>]*form="formReporte"/);
  assert.match(html, /id="reporteFotos"[^>]*name="fotografias"/);
});

test('las fotografías de evidencias se muestran en un tamaño mayor y adaptable', () => {
  assert.ok(css.includes('.reporte-fotos img {width:220px;height:165px;max-width:100%'));
  assert.ok(css.includes('.reporte-fotos img {width:150px;height:112px'));
});

test('los identificadores consultados por el script existen en la interfaz', () => {
  const ids = [...js.matchAll(/getElementById\('([^']+)'\)/g)].map(item => item[1]);
  for (const id of new Set(ids)) {
    assert.match(html, new RegExp('id="' + id + '"'), 'Falta ' + id);
  }
  assert.match(js, /addEventListener\('change', mostrarArchivosSeleccionados\)/);
});


test('integra el historial ciudadano en Mis reportes y conserva la gestión institucional', () => {
  for (const id of [
    'authorityArea', 'dispatchArea',
    'navAuthorityInbox', 'navDispatch',
    'listaBandejaInstitucional',
    'distributionTypeSelect', 'listaReportesSinAsignar'
  ]) {
    assert.match(html, new RegExp('id="' + id + '"'), 'Falta el elemento ' + id);
  }
  for (const id of ['trackingArea', 'navTracking', 'listaSeguimientoCiudadano']) {
    assert.doesNotMatch(html, new RegExp('id="' + id + '"'),
      'El módulo independiente ya no debe existir: ' + id);
  }
  assert.match(js, /Ver historial de actuaciones/);
  assert.match(js, /\/api\/reportes\/.*\/seguimiento/);
  assert.doesNotMatch(operationsJs, /function cargarSeguimientoCiudadano/);
  for (const funcion of [
    'cargarBandejaInstitucional', 'cargarPanelDespacho', 'guardarDistribucion'
  ]) {
    assert.ok(operationsJs.includes('function ' + funcion) ||
      operationsJs.includes('async function ' + funcion), 'Falta ' + funcion);
  }
  assert.ok(html.includes('operations.js?v=1'));
  assert.ok(html.includes('operations.css?v=1'));
  assert.ok(html.includes('operations.js?v=1'));
  assert.ok(html.includes('operations.css?v=1'));
});
test('mis reportes presenta el estado operativo y el avance de cada institución', () => {
  assert.match(js, /function resolverEstadoVisibleReporte\(reporte\)/);
  assert.match(js, /reporte\.estado_emergencia/);
  assert.match(js, /reporte\.instituciones/);
  assert.match(js, /En seguimiento/);
  assert.match(js, /Emergencia controlada/);
  assert.match(js, /Atendida y cerrada/);
  assert.match(js, /Prioridad asignada:/);
  assert.match(js, /Instituciones responsables/);
  assert.match(js, /Pendiente de asignación/);
});
