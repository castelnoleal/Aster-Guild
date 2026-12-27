const test = require('node:test');
const assert = require('node:assert/strict');

test('Guild motion follows existing actor and task states', async () => {
  const {guildAction, guildActorForm, GUILD_ACTORS} = await import('../src/shared/guildMotion.mjs');
  assert.equal(Object.keys(GUILD_ACTORS).length, 6);
  assert.equal(guildAction('walking', 'working'), 'walk');
  assert.equal(guildAction('sitting', 'working'), 'work');
  assert.equal(guildAction('standing', 'working'), 'focus');
  assert.equal(guildAction('sitting', 'working', 'waiting'), 'blocked');
  assert.equal(guildAction('sitting', 'error'), 'blocked');
  assert.equal(guildAction('standing', 'idle', 'success'), 'done');
  assert.equal(guildAction('away', 'working'), 'away');
  assert.equal(guildAction('standing', 'idle'), 'idle');
  assert.equal(guildActorForm('idle'), 0);
  assert.equal(guildActorForm('working'), 1);
  assert.equal(guildActorForm('working', 'thinking'), 2);
  assert.equal(guildActorForm('working', 'compacting'), 2);
});
