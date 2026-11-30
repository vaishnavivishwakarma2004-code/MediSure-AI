(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const conversation = []; // In-memory only; reload/clear forgets this conversation.
  let pending = false;
  let controller = null;
  let mode = 'checking';

  function addMessage(role, text) {
    const article = document.createElement('article');
    article.className = 'chat-message ' + role;
    const label = document.createElement('strong');
    label.textContent = role === 'user' ? 'You' : mode === 'local' ? 'Local help' : 'MediSure AI Help';
    const content = document.createElement('p');
    content.textContent = text; // Provider output is never treated as HTML or executable Markdown.
    article.append(label, content);
    $('#chat-messages').append(article);
    article.scrollIntoView({ block: 'nearest' });
    return article;
  }

  function setBusy(busy) {
    pending = busy;
    $('#chat-input').disabled = busy;
    $('#chat-send').disabled = busy || mode === 'checking';
    $('#clear-chat').disabled = busy;
    $('#chat-stop').hidden = !busy;
    $('#chat-typing').hidden = !busy;
    $('#chat-messages').setAttribute('aria-busy', String(busy));
    document.querySelectorAll('[data-prompt]').forEach(button => button.disabled = busy);
  }

  async function checkStatus() {
    if (pending) return;
    $('#chat-connection').textContent = 'Checking connection…';
    const statusController = new AbortController();
    const timer = setTimeout(() => statusController.abort(), 8000);
    try {
      const status = await MediChatAPI.status(statusController.signal);
      mode = status.configured === true ? 'online' : 'local';
    } catch (error) {
      mode = 'local';
    } finally {
      clearTimeout(timer);
      const local = mode === 'local';
      $('#chat-connection').textContent = local ? 'Local help · No API key needed' : 'OpenAI · Server configured';
      $('#chat-setup').hidden = true;
      $('#chat-typing').textContent = local ? 'Finding a help answer…' : 'Preparing an AI reply…';
      if (local) $('.chat-privacy').textContent = 'Built-in answers for app questions and label terms. Your question stays in this browser. Reload to clear the conversation.';
      $('#chat-send').disabled = pending;
    }
  }

  function currentContext(question) {
    // Keep complete turns: five previous question/answer pairs, then the new question.
    const history = conversation.slice(-10);
    while (history.reduce((sum, item) => sum + item.content.length, question.length) > 18000) {
      history.splice(0, 2);
    }
    return [...history, { role: 'user', content: question }];
  }

  $('#chat-form').addEventListener('submit', async event => {
    event.preventDefault();
    const question = $('#chat-input').value.trim();
    if (pending || mode === 'checking' || !question) return;
    if (question.length > 2000) { $('#chat-error').textContent = 'Keep your question within 2,000 characters.'; return; }
    $('#chat-error').textContent = '';
    $('#chat-empty').hidden = true;
    const bubble = addMessage('user', question);
    setBusy(true);
    controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; controller.abort(); }, 50000);
    try {
      const local = mode === 'local';
      const reply = local ? MediLocalHelp.reply(question) : await MediChatAPI.send(currentContext(question), controller.signal);
      if (!local) {
        conversation.push({ role: 'user', content: question }, { role: 'assistant', content: reply });
        if (conversation.length > 10) conversation.splice(0, conversation.length - 10);
      }
      addMessage('assistant', reply);
      $('#chat-input').value = '';
      $('#chat-count').textContent = '0 / 2,000';
    } catch (error) {
      // Failed turns do not enter the model context; retain the draft for explicit retry.
      bubble.remove();
      $('#chat-empty').hidden = !!$('#chat-messages').children.length;
      $('#chat-error').textContent = error.name === 'AbortError'
        ? (timedOut ? 'The request timed out. Your question is kept below; you can try again.' : 'Stopped waiting. Your question is kept below. The provider may still finish processing it.')
        : error.message;
    } finally {
      clearTimeout(timer);
      controller = null;
      setBusy(false);
      $('#chat-input').focus();
    }
  });
  $('#chat-input').addEventListener('input', () => {
    $('#chat-count').textContent = `${$('#chat-input').value.length} / 2,000`;
  });
  $('#chat-input').addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      $('#chat-form').requestSubmit();
    }
  });
  $('#chat-stop').onclick = () => controller?.abort();
  $('#clear-chat').onclick = () => {
    conversation.length = 0;
    $('#chat-messages').replaceChildren();
    $('#chat-empty').hidden = false;
    $('#chat-error').textContent = '';
    $('#chat-input').value = '';
    $('#chat-count').textContent = '0 / 2,000';
    MediUI.toast('Conversation cleared from this page.');
  };
  $('#check-connection').onclick = checkStatus;
  document.querySelectorAll('[data-prompt]').forEach(button => button.onclick = () => {
    $('#chat-input').value = button.dataset.prompt;
    $('#chat-input').dispatchEvent(new Event('input'));
    $('#chat-input').focus();
  });
  window.addEventListener('pagehide', () => controller?.abort());
  checkStatus();
})();
