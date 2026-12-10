'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf8');
const js = fs.readFileSync(path.join(__dirname, '../public/script.js'), 'utf8');
test('el perfil muestra el rol global y los roles institucionales del usuario', () => {
  assert.match(html, /id="profRolGlobal"/);
  assert.match(html, /id="profRolesInstitucionales"/);
  assert.match(js, /function actualizarRolesPerfil\(\)/);
  assert.match(js, /usuarioActual\?\.rol_global/);
  assert.match(js, /institucion\.rol/);
  assert.match(js, /etiquetaRolUsuario\(institucion\.rol\)/);
  assert.match(js, /actualizarRolesPerfil\(\);/);
});
