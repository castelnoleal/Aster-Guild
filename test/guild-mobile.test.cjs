const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { makeGuildServer } = require('../src/main/guildMobile.ts');

test('private Guild protocol: pair, submit, deduplicate, deliver, review, reject invalid requests', async (t) => {
  const token = 'a'.repeat(64);
  const job = 'b'.repeat(32);
  const calls = [];
  const tasks = new Map();
  const server = makeGuildServer(token, {
    snapshot: () => ({version: 1, tasks: [...tasks.values()]}),
    submit(id, brief) {
      if (!tasks.has(id)) { calls.push(['submit', id, brief]); tasks.set(id, {id, title: brief}); }
      return {ok: true};
    },
    delivery(id, delivery, file) { calls.push(['read', id, delivery, file]); return {text: '+ test patch'}; },
    review(id, delivery, status, feedback) { calls.push(['review', id, delivery, status, feedback]); return {ok: true}; }
  });
  t.after(() => { server.closeAllConnections(); server.close(); });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  assert.equal(server.address().address, '127.0.0.1');
  const url = 'http://127.0.0.1:' + server.address().port + '/guild/v1/';
  const auth = {Authorization: 'Bearer ' + token, 'Content-Type': 'application/json'};
  const call = (path, body, headers = auth) => fetch(url + path, body ?
    {method: 'POST', headers, body: JSON.stringify(body)} : {headers});
  assert.equal((await call('floor', undefined, {})).status, 401);
  assert.equal((await call('floor', undefined, {...auth, Origin: 'https://example.com'})).status, 401);
  assert.equal((await call('terminal', {id: job})).status, 404);
  assert.equal((await call('task', {id: 'bad', brief: 'README title'})).status, 400);
  assert.equal((await call('task', {id: job, brief: 'x'.repeat(5000)})).status, 400);
  for (let i = 0; i < 2; i++) assert.equal((await call('task', {id: job, brief: 'README title'})).status, 200);
  assert.deepEqual(await (await call('floor')).json(), {version: 1, tasks: [{id: job, title: 'README title'}]});
  assert.equal((await call('file', {id: job, delivery: 'delivery', file: '../guide.diff'})).status, 400);
  assert.equal(await (await call('file', {id: job, delivery: 'delivery', file: 'guide.diff'})).json().then(v => v.text), '+ test patch');
  assert.equal((await call('review', {id: job, delivery: 'delivery', status: 'changes', feedback: ''})).status, 400);
  assert.equal((await call('review', {id: job, delivery: 'delivery', status: 'changes', feedback: 'Shorten title'})).status, 200);
  assert.equal((await call('review', {id: job, delivery: 'delivery', status: 'approved', feedback: ''})).status, 200);
  assert.deepEqual(calls.map(c => c[0]), ['submit', 'read', 'review', 'review']);
});

test('short pairing tokens are rejected before a listener exists', () => {
  assert.throws(() => makeGuildServer('secret', {}), /Invalid Guild/);
});

test('real hive route creates an immutable delivery and applies mobile review', async (t) => {
  const loadTs = require('./load-ts.cjs');
  const {HiveManager} = loadTs('src/main/hive.ts');
  const {guildFloorActions} = loadTs('src/main/guildFloor.ts');
  const fs = require('node:fs');
  const path = require('node:path');
  const os = require('node:os');
  let home = fs.mkdtempSync(path.join(os.tmpdir(), 'guild-test-'));
  const initial = home;
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'guild-project-'));
  t.after(() => { for (const p of [initial, project]) fs.rmSync(p, {recursive: true, force: true}); });
  const hive = new HiveManager(() => home);
  await hive.ensureAgent({id: 'manager', name: 'Vesper', provider: 'claude', cwd: project, isGod: true});
  await hive.ensureAgent({id: 'cinder', name: 'Cinder', provider: 'claude', cwd: project});
  const api = guildFloorActions(hive, hive.root(), () => false);
  const id = 'c'.repeat(32);
  const key = 'aster-guild-' + id;
  assert.deepEqual(api.submit(id, 'Adjust README title, no push.'), {ok: true});
  assert.match(hive.inbox('manager')[0].body, /Cinder/);
  assert.deepEqual(api.submit(id, 'duplicate'), {ok: true});
  assert.equal(api.snapshot().tasks.length, 1);
  assert.match(api.submit('d'.repeat(32), 'another').error, /active/);
  const deliver = (outbox, content) => {
    const file = 'readme.diff';
    fs.writeFileSync(path.join(project, file), content);
    fs.writeFileSync(path.join(home, 'hive', 'agents', 'cinder', 'outbox', outbox),
      JSON.stringify({to: 'human', act: 'done', subject: '[' + key + '] README', body: 'Checked.', attachments: [file]}));
    hive.routeOnce();
    return api.snapshot().tasks[0].deliveries[0].id;
  };
  const delivery = deliver('v1.json', '+ title one');
  fs.writeFileSync(path.join(project, 'readme.diff'), 'changed in worktree');
  assert.equal(api.delivery(id, delivery, 'readme.diff').text, '+ title one');
  assert.match(api.delivery('d'.repeat(32), delivery, 'readme.diff').error, /limited/);
  assert.deepEqual(api.review(id, delivery, 'changes', 'Shorten the title'), {ok: true});
  assert.ok(hive.inbox('cinder').some(m => m.body.includes('Shorten the title')));
  assert.match(api.review(id, delivery, 'approved', '').error, /replacement snapshot/);
  const updated = deliver('v2.json', '+ short title');
  assert.equal(api.delivery(id, updated, 'readme.diff').text, '+ short title');
  assert.match(api.review(id, delivery, 'approved', '').error, /newer snapshot/);
  assert.deepEqual(api.review(id, updated, 'approved', ''), {ok: true});
  assert.equal(api.snapshot().tasks[0].status, 'done');
  const late = deliver('v3.json', '+ late patch');
  assert.match(api.review(id, late, 'approved', '').error, /already has an approved/);
  home = project;
  assert.throws(() => api.snapshot(), /floor changed/);
});

test('Familiar roster and art modes do not change routing or existing identities', () => {
  const {GUILD_FAMILIARS, guildFamiliarFor, guildPortraitState} = require('../src/shared/guildFamiliar.ts');
  assert.deepEqual(GUILD_FAMILIARS, ['Vesper','Cinder','Orison','Mirren','Lyra','Argus']);
  for (const familiar of GUILD_FAMILIARS) assert.equal(guildFamiliarFor(familiar.toLowerCase()), familiar);
  assert.equal(guildFamiliarFor('Custom developer'), undefined);
  assert.equal(guildFamiliarFor('Ramon', true), 'Vesper');
  assert.equal(guildPortraitState('working').form, 1);
  assert.equal(guildPortraitState('thinking').form, 2);
  assert.equal(guildPortraitState('ghost').moving, false);
});
