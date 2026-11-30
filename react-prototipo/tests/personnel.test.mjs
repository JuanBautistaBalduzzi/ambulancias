import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

// Ejecuta las reglas reales de TypeScript sin otro runner ni archivos compilados.
const source = await readFile(new URL('../src/types/personnel.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } });
const { validatePersonnel, getPersonnelRole, emptyPersonnelDraft } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
const validDraft = (patch = {}) => ({
  ...emptyPersonnelDraft(), firstName: 'Persona', lastName: 'Prueba', email: 'persona@example.test',
  dni: '30123456', license: 'MN 123456', photoAuthorized: true,
  photo: { dataUrl: 'data:image/jpeg;base64,TEST', width: 640, height: 640, fileName: 'fixture.jpg' },
  ...patch,
});

test('médicos y enfermeros requieren matrícula', () => {
  for (const role of ['medico', 'enfermero']) {
    assert.match(validatePersonnel(validDraft({ role, license: '  ' }), []), /matrícula/);
    assert.equal(validatePersonnel(validDraft({ role }), []), null);
  }
});

test('conductor, camillero y técnico pueden registrarse sin matrícula', () => {
  for (const role of ['conductor', 'camillero', 'tecnico']) {
    assert.equal(validatePersonnel(validDraft({ role, license: '' }), []), null);
    assert.ok(getPersonnelRole(role).billingConcept);
  }
});

test('cada rol tiene una clasificación de facturación diferente', () => {
  const concepts = ['medico', 'enfermero', 'tecnico', 'conductor', 'camillero'].map((role) => getPersonnelRole(role).billingConcept);
  assert.equal(new Set(concepts).size, 5);
});

test('rechaza DNI y correo duplicados, incluso variaciones de mayúsculas', () => {
  const existing = [validDraft()];
  assert.match(validatePersonnel(validDraft({ email: 'otra@example.test' }), existing), /DNI/);
  assert.match(validatePersonnel(validDraft({ dni: '32123456', email: ' PERSONA@EXAMPLE.TEST ' }), existing), /correo/);
});

test('valida campos obligatorios y formato de DNI y correo', () => {
  for (const patch of [{ firstName: ' ' }, { lastName: '' }, { email: 'invalido' }, { dni: '123' }, { dni: '30.123.456' }]) {
    assert.ok(validatePersonnel(validDraft(patch), []));
  }
  assert.equal(validatePersonnel(validDraft({ dni: '7123456' }), []), null);
  assert.ok(validatePersonnel(validDraft({ role: 'invalido' }), []));
});

test('requiere foto válida y autorización', () => {
  assert.match(validatePersonnel(validDraft({ photo: null }), []), /foto/);
  assert.match(validatePersonnel(validDraft({ photo: { dataUrl: 'data:image/jpeg;base64,TEST', width: 100, height: 100 } }), []), /foto/);
  assert.match(validatePersonnel(validDraft({ photoAuthorized: false }), []), /autorización/);
  assert.equal(validatePersonnel(validDraft(), []), null);
});