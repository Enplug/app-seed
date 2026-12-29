import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import test from 'node:test';

const run = promisify(execFile);
const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);
const cliRequire = createRequire(require.resolve('@angular/cli/package.json'));
const pacote = cliRequire('pacote');
const pacoteRequire = createRequire(cliRequire.resolve('pacote'));
const tar = pacoteRequire('tar');
const keyManagerRoot = dirname(
  fileURLToPath(import.meta.resolve('@jsverse/transloco-keys-manager'))
);
const { setConfig, defaultConfig } = await import(pathToFileURL(join(keyManagerRoot, 'config.js')));
const { templateCommentsExtractor } = await import(
  pathToFileURL(join(keyManagerRoot, 'keys-builder/template/comments.extractor.js'))
);

async function temporary(t) {
  const dir = await mkdtemp(join(tmpdir(), 'app-seed-dependency-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}
async function fixture(t) {
  const dir = await temporary(t);
  const source = join(dir, 'source');
  await mkdir(join(source, 'bin'), { recursive: true });
  const manifest = {
    name: 'seed-compat-fixture',
    version: '1.0.0',
    bin: { 'seed-fixture': 'bin/run.js' },
  };
  await writeFile(join(source, 'package.json'), JSON.stringify(manifest));
  await writeFile(join(source, 'index.js'), 'export const seed = true;\n');
  await writeFile(join(source, 'bin/run.js'), '#!/usr/bin/env node\n');
  await writeFile(join(source, '.npmignore'), '*.private\n');
  await writeFile(join(source, 'ignored.private'), 'local fixture');
  const archive = await pacote.tarball(source, {
    tree: { path: source, package: manifest, isProjectRoot: true },
    cache: join(dir, 'cache'),
    ignoreScripts: true,
  });
  const file = join(dir, 'fixture.tgz');
  await writeFile(file, archive);
  return { dir, source, archive, file, manifest };
}

test('pacote packs directories and extracts local archives using tar 8', async (t) => {
  const f = await fixture(t);
  const destination = join(f.dir, 'out');
  const result = await pacote.extract(f.file, destination, { cache: join(f.dir, 'cache') });
  assert.ok(result.integrity);
  assert.match(await readFile(join(destination, 'index.js'), 'utf8'), /seed = true/);
  assert.equal((await stat(join(destination, 'bin/run.js'))).mode & 0o111, 0o111);
  await assert.rejects(stat(join(destination, 'ignored.private')), { code: 'ENOENT' });
  assert.equal(
    (await pacote.manifest(f.file, { cache: join(f.dir, 'cache') })).name,
    f.manifest.name
  );
});

test('pacote handles registry metadata, HTTP archive streams, and cached extraction', async (t) => {
  const f = await fixture(t);
  const integrity = 'sha512-' + createHash('sha512').update(f.archive).digest('base64');
  const server = createServer((req, res) => {
    if (req.url === '/fixture.tgz') {
      res.end(f.archive);
      return;
    }
    const metadata = { ...f.manifest, dist: { tarball: `${url}fixture.tgz`, integrity } };
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        name: f.manifest.name,
        'dist-tags': { latest: '1.0.0' },
        versions: { '1.0.0': metadata },
      })
    );
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}/`;
  const options = { registry: url, cache: join(f.dir, 'cache'), retry: 0 };
  assert.equal((await pacote.manifest('seed-compat-fixture@1.0.0', options)).version, '1.0.0');
  for (const suffix of ['http', 'cached']) {
    const result = await pacote.extract('seed-compat-fixture@1.0.0', join(f.dir, suffix), options);
    assert.equal(result.integrity, integrity);
    assert.match(await readFile(join(f.dir, suffix, 'index.js'), 'utf8'), /seed = true/);
  }
});

test('pacote rejects corrupt archives without hanging', { timeout: 10000 }, async (t) => {
  const dir = await temporary(t);
  const file = join(dir, 'broken.tgz');
  await writeFile(file, 'not a tar archive');
  await assert.rejects(pacote.extract(file, join(dir, 'out'), { cache: join(dir, 'cache') }));
});

test('updated node-gyp installs local header archives using its tar 8 API', async (t) => {
  const dir = await temporary(t);
  const source = join(dir, 'node-headers', 'include', 'node');
  await mkdir(source, { recursive: true });
  await writeFile(join(source, 'node.h'), '// Header fixture\n');
  await writeFile(join(source, 'common.gypi'), '{}\n');
  await writeFile(join(source, 'ignored.txt'), 'not a header\n');
  const file = join(dir, 'headers.tgz');
  await tar.create({ file, cwd: dir, gzip: true }, ['node-headers']);
  const runScriptRequire = createRequire(pacoteRequire.resolve('@npmcli/run-script'));
  const gyp = runScriptRequire('node-gyp')();
  gyp.opts = { target: '24.22.1', tarball: file };
  gyp.devDir = join(dir, 'installed');
  await gyp.commands.install(['24.22.1']);
  assert.match(
    await readFile(join(gyp.devDir, '24.22.1', 'include', 'node', 'node.h'), 'utf8'),
    /Header fixture/
  );
  await assert.rejects(stat(join(gyp.devDir, '24.22.1', 'include', 'node', 'ignored.txt')), {
    code: 'ENOENT',
  });
});

const commentFixtures = JSON.parse(
  await readFile(new URL('./fixtures/transloco-comments.json', import.meta.url), 'utf8')
);
for (const [i, fixture] of commentFixtures.entries()) {
  test(`translation comment extraction preserves the original result (${i + 1})`, async (t) => {
    const dir = await temporary(t),
      file = join(dir, 'template.html');
    await writeFile(file, fixture.html);
    setConfig(defaultConfig());
    const scopeToKeys = { __global: {} };
    templateCommentsExtractor({
      file,
      scopes: { aliasToScope: {}, scopeToAlias: {} },
      defaultValue: '',
      scopeToKeys,
    });
    assert.deepEqual(Object.keys(scopeToKeys.__global).sort(), fixture.keys);
  });
}

test('Angular CLI dry-run component generation remains available', async () => {
  const result = await run(
    process.execPath,
    [
      join(dirname(require.resolve('@angular/cli/package.json')), 'bin/ng.js'),
      'generate',
      'component',
      'security-check',
      '--dry-run',
      '--skip-tests',
    ],
    { cwd: root, timeout: 20000 }
  );
  assert.match(result.stdout, /CREATE.*security-check/);
});

test('translation find still rejects missing keys and extract retains literals, prefixes and markers', async (t) => {
  const dir = await temporary(t),
    input = join(dir, 'input'),
    translations = join(dir, 'translations'),
    output = join(dir, 'output');
  await mkdir(input);
  await mkdir(translations);
  await writeFile(
    join(input, 'example.html'),
    `{{ 'literal.one' | transloco }}<span *transloco="let t; read: 'scope'">{{ t('title') }}</span><!-- t(comment.key) -->`
  );
  await writeFile(
    join(translations, 'en.json'),
    JSON.stringify({
      literal: { one: 'One' },
      scope: { title: 'Title' },
      comment: { key: 'Comment' },
    })
  );
  const cli = join(keyManagerRoot, 'index.js');
  const find = ['find', '--input', input, '--translations-path', translations];
  await run(process.execPath, [cli, ...find], { cwd: root, timeout: 15000 });
  await writeFile(
    join(translations, 'en.json'),
    JSON.stringify({ literal: { one: 'One' }, scope: { title: 'Title' } })
  );
  await assert.rejects(
    run(process.execPath, [cli, ...find], { cwd: root, timeout: 15000 }),
    (error) => error.code === 1
  );
  await run(
    process.execPath,
    [cli, 'extract', '--input', input, '--output', output, '--default-value', 'kept'],
    { cwd: root, timeout: 15000 }
  );
  const extracted = JSON.parse(await readFile(join(output, 'en.json'), 'utf8'));
  const flatten = (value, prefix = '') =>
    Object.entries(value).flatMap(([key, item]) =>
      typeof item === 'object' ? flatten(item, `${prefix}${key}.`) : [`${prefix}${key}`]
    );
  assert.deepEqual(flatten(extracted).sort(), ['comment.key', 'literal.one', 'scope.title']);
});

test('TUF target delegation retains minimatch path semantics', () => {
  const sigstoreRequire = createRequire(pacoteRequire.resolve('sigstore'));
  const tufRequire = createRequire(sigstoreRequire.resolve('@sigstore/tuf'));
  const tufJsRequire = createRequire(tufRequire.resolve('tuf-js'));
  const { DelegatedRole } = tufJsRequire('@tufjs/models/dist/role.js');
  const role = new DelegatedRole({
    keyIDs: [],
    threshold: 1,
    name: 'fixture',
    terminating: false,
    paths: ['packages/*.tgz'],
  });
  assert.equal(role.isDelegatedPath('packages/fixture.tgz'), true);
  assert.equal(role.isDelegatedPath('packages/nested/fixture.tgz'), false);
  assert.equal(role.isDelegatedPath('other/fixture.tgz'), false);
});
