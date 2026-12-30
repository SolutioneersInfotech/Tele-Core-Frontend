import test from 'node:test';
import assert from 'node:assert/strict';
import { startBrowserTest } from '../src/lib/browserTest.js';

test('browser test keeps stream credentials out of URL and waits for replies', async () => {
  let socket;
  const received = [];
  const api = {
    createBrowserSession: async body => ({ voiceSessionId: body.agentId }),
    streamCredentials: async id => ({ token: id }),
    terminateSession: async () => {},
  };
  class Socket {
    readyState = 1;
    constructor(url, protocols) { Object.assign(this, { url, protocols }); socket = this; }
    send(data) { received.push(JSON.parse(data)); }
    close() { this.readyState = 3; }
  }
  const call = startBrowserTest({ api, base: 'https://example.org', agent: { agentId: 'abc' }, Socket,
    onReply: data => {
      received.push(data.reply);
      if (data.reply === 'hello') assert.equal(call.send('bye'), true);
    }, onEnd: () => received.push('ended') });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(socket.url, 'wss://example.org/ws');
  assert.deepEqual(socket.protocols, ['telecore.browser.v1', 'bearer.abc']);
  assert.equal(call.send('early'), false);
  socket.onmessage({ data: '{"type":"bot_response","reply":"hello"}' });
  assert.equal(socket.readyState, 1);
  assert.equal(call.send('duplicate'), false);
  socket.onmessage({ data: '{"type":"bot_response","reply":"bye","action":"hangup"}' });
  call.end();
  assert.deepEqual(received, ['hello', { type: 'text', text: 'bye' }, 'bye', 'ended']);
});
