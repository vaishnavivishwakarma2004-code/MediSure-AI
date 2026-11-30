/* Same-origin transport only: the browser never receives the provider API key. */
window.MediChatAPI = (() => {
  async function call(path, options = {}) {
    if (!['http:', 'https:'].includes(location.protocol)) {
      throw new Error('Start the Java backend and open http://localhost:8080/help.html.');
    }
    let response;
    try {
      response = await fetch(path, {
        cache: 'no-store', credentials: 'same-origin', ...options
      });
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      throw new Error('Cannot reach the chatbot backend. Start Spring Boot and open its localhost:8080 address.');
    }
    if (!response.headers.get('content-type')?.includes('application/json')) {
      throw new Error('Chat requires the Java backend. Open http://localhost:8080/help.html, not the static preview server.');
    }
    let data;
    try { data = await response.json(); }
    catch { throw new Error('The backend returned an unreadable response. Please try again.'); }
    if (!response.ok) throw new Error(data.error || 'Chat request failed. Please try again.');
    return data;
  }
  return {
    status: signal => call('/api/chat/status', { signal }),
    async send(messages, signal) {
      const data = await call('/api/chat', {
        method: 'POST', signal,
        headers: { 'Content-Type': 'application/json', 'X-MediScan-Client': 'web' },
        body: JSON.stringify({ messages })
      });
      if (typeof data.reply !== 'string' || !data.reply.trim()) {
        throw new Error('No reply was returned. Please try again.');
      }
      return data.reply;
    }
  };
})();
