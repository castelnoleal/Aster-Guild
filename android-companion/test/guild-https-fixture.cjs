const { readFileSync } = require('node:fs');
const { createServer } = require('node:https');
const { request } = require('node:http');
const { makeGuildServer } = require('../../src/main/guildMobile.ts');
const tasks = new Map();
const bridge = makeGuildServer('a'.repeat(64), {
  snapshot: () => ({ version: 1, desks: [], tasks: [...tasks.values()] }),
  submit(id, brief) {
    if (!tasks.has(id)) tasks.set(id, {id, title: brief});
    return {ok: true};
  },
  delivery: () => ({text: '+ Guild fixture'}),
  review: () => ({ok: true})
});
const tls = { key: readFileSync(process.argv[2]), cert: readFileSync(process.argv[3]) };
bridge.listen(0, '127.0.0.1', () => {
  const proxy = createServer(tls, (req, res) => {
    const relay = request({ host: '127.0.0.1', port: bridge.address().port, path: req.url,
      method: req.method, headers: req.headers }, reply => {
      res.writeHead(reply.statusCode, reply.headers);
      reply.pipe(res);
    });
    relay.on('error', () => res.destroy());
    req.pipe(relay);
  });
  const redirect = createServer(tls, (_req, res) => {
    res.writeHead(302, {Location: 'https://desktop.demo.ts.net:' + proxy.address().port + '/guild/v1/floor'});
    res.end();
  });
  proxy.listen(0, '127.0.0.1', () => redirect.listen(0, '127.0.0.1', () =>
    console.log(proxy.address().port + ' ' + redirect.address().port)));
});
