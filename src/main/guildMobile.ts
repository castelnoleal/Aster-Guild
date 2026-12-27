import {createServer, type IncomingMessage, type ServerResponse} from 'node:http';
import {timingSafeEqual} from 'node:crypto';

export const GUILD_PORT = 18745;
const ID = /^[a-f0-9]{32}$/;
const SECRET = /^[a-f0-9]{64}$/;
type Data = Record<string, unknown>;

export interface GuildActions {
  snapshot(): unknown;
  submit(id: string, brief: string): unknown;
  delivery(id: string, delivery: string, file: string): unknown;
  review(id: string, delivery: string, status: 'approved' | 'changes', feedback: string): unknown;
}

async function readObject(req: IncomingMessage): Promise<Data> {
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] ?? '')) throw new Error();
  let size = 0;
  const parts: Buffer[] = [];
  for await (const chunk of req) {
    const bytes = Buffer.from(chunk);
    size += bytes.length;
    if (size > 12_288) throw new Error();
    parts.push(bytes);
  }
  const value: unknown = JSON.parse(Buffer.concat(parts).toString('utf8'));
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
  return value as Data;
}

/** Opt-in main-process bridge. This never binds beyond loopback and has no
 * terminal, arbitrary filesystem, environment, or shell endpoint. */
export function makeGuildServer(secret: string, actions: GuildActions) {
  if (!SECRET.test(secret)) throw new Error('Invalid Guild pairing token');
  const expected = Buffer.from('Bearer ' + secret);
  const server = createServer({requestTimeout: 6000, headersTimeout: 5000, maxHeaderSize: 8192}, (req, res) => {
    const send = (status: number, data: unknown) => {
      res.writeHead(status, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'});
      res.end(JSON.stringify(data));
    };
    const actual = Buffer.from(req.headers.authorization ?? '');
    if (req.headers.origin || actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
      send(401, {error: 'Not paired'}); return;
    }
    const run = async (_res: ServerResponse) => {
      if (req.method === 'GET' && req.url === '/guild/v1/floor') {
        send(200, actions.snapshot()); return;
      }
      if (req.method !== 'POST' || !['/guild/v1/task', '/guild/v1/file', '/guild/v1/review'].includes(req.url ?? '')) {
        send(404, {error: 'Unknown Guild action'}); return;
      }
      let data: Data;
      try { data = await readObject(req); } catch { send(400, {error: 'Invalid Guild request'}); return; }
      const {id, brief, delivery, file, status, feedback} = data;
      if (typeof id !== 'string' || !ID.test(id)) { send(400, {error: 'Invalid task ID'}); return; }
      if (req.url === '/guild/v1/task' && typeof brief === 'string' && brief.trim() && brief.length <= 3000) {
        send(200, actions.submit(id, brief.trim())); return;
      }
      if (typeof delivery === 'string' && delivery.length <= 128) {
        if (req.url === '/guild/v1/file' && typeof file === 'string' && file.length <= 240 && !/[\/\\\x00]/.test(file) && !['.', '..'].includes(file)) {
          send(200, actions.delivery(id, delivery, file)); return;
        }
        if (req.url === '/guild/v1/review' && (status === 'approved' || status === 'changes') &&
          typeof feedback === 'string' && feedback.length <= 1000 && (status === 'approved' || feedback.trim())) {
          send(200, actions.review(id, delivery, status, feedback.trim())); return;
        }
      }
      send(400, {error: 'Invalid Guild action'});
    };
    void run(res).catch(() => { if (!res.headersSent) send(503, {error: 'Guild floor unavailable'}); });
  });
  server.maxConnections = 8;
  server.setTimeout(8000, socket => socket.destroy());
  return server;
}
