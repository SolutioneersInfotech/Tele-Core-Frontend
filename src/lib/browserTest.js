export function startBrowserTest({ api, base, agent, onReply, onEnd, Socket = WebSocket }) {
  let socket, id, timer, ended = false, ready = false;
  function stop(message = '', cleanup = false) {
    if (ended) return;
    ended = true;
    clearTimeout(timer);
    socket?.close();
    if (cleanup && id) api.terminateSession(id).catch(() => {});
    onEnd(message);
  }
  function deadline() {
    clearTimeout(timer);
    timer = setTimeout(() => stop('Agent timed out. Start a new test.', true), 30000);
  }
  async function open() {
    deadline();
    try {
      const session = await api.createBrowserSession({
        agentId: agent.agentId, language: agent.language || 'en-IN', consentGranted: true,
      });
      id = session.voiceSessionId;
      if (ended) return api.terminateSession(id).catch(() => {});
      const { token } = await api.streamCredentials(id);
      if (ended) return;
      const url = new URL('/ws', base);
      url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
      socket = new Socket(url.href, ['telecore.browser.v1', 'bearer.' + token]);
      socket.onclose = () => stop('Connection closed or test limit reached.', true);
      socket.onerror = () => stop('Could not connect to the voice server.', true);
      socket.onmessage = event => {
        if (ended) return;
        let data;
        try { data = JSON.parse(event.data); } catch { return stop('Invalid response.', true); }
        if (data.type !== 'bot_response' || typeof data.reply !== 'string') {
          return stop('Test failed. Check agent access and try again.', true);
        }
        clearTimeout(timer);
        ready = data.action !== 'hangup';
        onReply(data);
        if (data.action === 'hangup') stop();
      };
    } catch (error) {
      stop(error.status ? error.message : 'Could not start browser test.', true);
    }
  }
  open();
  return {
    end: () => stop('', true),
    send(text) {
      if (ended || !ready || socket.readyState !== 1 || !text.trim() || text.length > 1000) return false;
      ready = false;
      deadline();
      socket.send(JSON.stringify({ type: 'text', text }));
      return true;
    },
  };
}
