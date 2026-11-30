/* Family schedules are kept on this device; the shared scan API never receives them. */
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const {escape, icon, toast, modal} = MediUI;
  const page = document.body.dataset.page;
  const members = () => { const value = MediStore.read('familyMembers', []); return Array.isArray(value) ? value.filter(item => item && typeof item.id === 'string' && typeof item.name === 'string') : []; };
  const medicines = () => { const value = MediStore.read('familyMedicines', []); return Array.isArray(value) ? value.filter(item => item && typeof item.id === 'string' && typeof item.memberId === 'string' && typeof item.name === 'string' && typeof item.time === 'string' && /^\d{2}:\d{2}$/.test(item.time)) : []; };
  const id = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const today = () => { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`; };
  const minutes = time => Number(time.slice(0,2))*60+Number(time.slice(3,5));
  const timeLabel = time => new Date(2000,0,1,Number(time.slice(0,2)),Number(time.slice(3,5))).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});
  const person = (entry, list=members()) => list.find(item => item.id === entry.memberId)?.name || 'Family member';
  const store = (key, value) => { if (!MediStore.write(key,value)) { toast('Could not save on this device. Check browser storage.'); return false; } return true; };

  function renderTopbar() {
    const panel = $('#notifications');
    if (!panel) return;
    const list = medicines().filter(item => item.active !== false).sort((a,b) => a.time.localeCompare(b.time));
    panel.innerHTML = list.length
      ? `<strong>Today's medicine reminders</strong><p>${list.length} daily reminder${list.length===1?'':'s'} on this device.</p>${list.slice(0,4).map(item => `<p class="reminder-panel-item"><b>${escape(timeLabel(item.time))}</b> · ${escape(person(item))}: ${escape(item.name)}</p>`).join('')}<a href="family.html">Open family medicines</a>`
      : '<strong>No medicine reminders yet</strong><p>Add a family member and medicine time to get started.</p><a href="family.html">Set up reminders</a>';
    const button = document.querySelector('[data-dropdown="notifications"]');
    if (button) button.setAttribute('aria-label', list.length ? `${list.length} daily medicine reminders` : 'Set up medicine reminders');
    const dot = button?.querySelector('.notification-dot');
    if (dot) dot.hidden = !list.length;
  }

  function renderDashboard() {
    const target = $('#family-reminder-preview');
    if (!target) return;
    const list = medicines().filter(item => item.active !== false).sort((a,b) => a.time.localeCompare(b.time));
    const current = new Date(); const now = current.getHours()*60+current.getMinutes();
    const next = list.find(item => minutes(item.time) >= now) || list[0];
    target.innerHTML = `<div><span class="family-preview-icon">${icon('bell')}</span><div><strong>${next ? `Next: ${escape(person(next))} · ${escape(next.name)}` : 'Family medicine reminders'}</strong><p>${next ? `${escape(timeLabel(next.time))} daily${next.dose ? ' · '+escape(next.dose) : ''}` : 'Save a family member and a medicine time to get started.'}</p></div></div><a class="btn secondary" href="family.html">${next?'View schedule':'Set up reminders'} ${icon('arrow')}</a>`;
  }

  function renderFamily() {
    if (page !== 'family') return;
    const people = members(), list = medicines().sort((a,b) => a.time.localeCompare(b.time));
    $('#member-list').innerHTML = people.length
      ? people.map(item => `<div class="family-member"><span class="avatar">${escape(item.name.slice(0,1).toUpperCase())}</span><span><strong>${escape(item.name)}</strong><small>${escape(item.relation || 'Family')}</small></span><button class="icon-btn" type="button" data-remove-member="${escape(item.id)}" aria-label="Remove ${escape(item.name)}">${icon('trash')}</button></div>`).join('')
      : '<p class="family-empty">No family members saved yet.</p>';
    const select = $('#medicine-member'), selected = select.value;
    select.innerHTML = people.length ? `<option value="">Choose a member</option>${people.map(item => `<option value="${escape(item.id)}">${escape(item.name)} · ${escape(item.relation || 'Family')}</option>`).join('')}` : '<option value="">Add a family member first</option>';
    if (people.some(item => item.id === selected)) select.value = selected;
    $('#save-medicine').disabled = !people.length;
    $('#medicine-count').textContent = `${list.length} reminder${list.length===1?'':'s'}`;
    $('#medicine-list').innerHTML = list.length ? list.map(item => `<article class="medicine-schedule-item ${item.active===false?'is-paused':''}"><span class="schedule-time">${escape(timeLabel(item.time))}</span><div class="schedule-details"><strong>${escape(item.name)}</strong><p>${escape(person(item, people))}${item.dose?' · '+escape(item.dose):''}${item.notes?' · '+escape(item.notes):''}</p></div><span class="badge ${item.active===false?'neutral':'green'}">${item.active===false?'Paused':'Daily'}</span><div class="schedule-actions"><button class="text-btn" type="button" data-edit-medicine="${escape(item.id)}">Edit</button><button class="text-btn" type="button" data-toggle-medicine="${escape(item.id)}">${item.active===false?'Resume':'Pause'}</button><button class="text-btn danger-text" type="button" data-remove-medicine="${escape(item.id)}">Delete</button></div></article>`).join('') : '<div class="empty"><h2>No medicine reminders yet</h2><p>Add a member and a medicine time above.</p></div>';
    const active = list.filter(item => item.active !== false);
    $('#family-summary').innerHTML = `<div><strong>${people.length}</strong><span>family member${people.length===1?'':'s'}</span></div><div><strong>${active.length}</strong><span>active reminder${active.length===1?'':'s'}</span></div><div><strong>${active.length ? escape(timeLabel(active[0].time)) : '—'}</strong><span>first daily reminder</span></div>`;
    renderTopbar(); renderDashboard();
  }

  function resetMedicineForm() {
    $('#medicine-form').reset(); $('#medicine-id').value = '';
    $('#save-medicine').innerHTML = `${icon('plus')} Save reminder`;
    $('#cancel-medicine-edit').hidden = true;
  }

  if (page === 'family') {
    $('#member-form').addEventListener('submit', event => {
      event.preventDefault();
      const name = $('#member-name').value.trim(); if (!name) return;
      if (store('familyMembers', [...members(), {id:id(), name, relation:$('#member-relation').value}])) {
        $('#member-form').reset(); renderFamily(); toast('Family member saved on this device.');
      }
    });
    $('#medicine-form').addEventListener('submit', event => {
      event.preventDefault();
      const memberId = $('#medicine-member').value, name = $('#medicine-name').value.trim(), time = $('#medicine-time').value;
      if (!members().some(item => item.id === memberId) || !name || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) { toast('Choose a member, medicine and valid time.'); return; }
      const editId = $('#medicine-id').value, old = medicines(), prior = old.find(item => item.id === editId);
      const entry = {id:editId || id(), memberId, name, dose:$('#medicine-dose').value.trim(), time, notes:$('#medicine-notes').value.trim(), active:prior?.active !== false};
      const updated = editId ? old.map(item => item.id === editId ? entry : item) : [...old, entry];
      if (store('familyMedicines', updated)) { resetMedicineForm(); renderFamily(); toast('Medicine reminder saved on this device.'); }
    });
    $('#cancel-medicine-edit').onclick = resetMedicineForm;
    $('#member-list').addEventListener('click', event => {
      const button = event.target.closest('[data-remove-member]'); if (!button) return;
      const member = members().find(item => item.id === button.dataset.removeMember); if (!member) return;
      modal(`Remove ${member.name}?`, 'This also removes their medicine reminders from this browser.', () => {
        const remaining = members().filter(item => item.id !== member.id);
        if (store('familyMembers', remaining) && store('familyMedicines', medicines().filter(item => item.memberId !== member.id))) { resetMedicineForm(); renderFamily(); toast('Family member removed.'); }
      });
    });
    $('#medicine-list').addEventListener('click', event => {
      const button = event.target.closest('[data-edit-medicine],[data-toggle-medicine],[data-remove-medicine]'); if (!button) return;
      const targetId = button.dataset.editMedicine || button.dataset.toggleMedicine || button.dataset.removeMedicine;
      const entry = medicines().find(item => item.id === targetId); if (!entry) return;
      if (button.dataset.editMedicine) {
        $('#medicine-id').value = entry.id; $('#medicine-member').value = entry.memberId; $('#medicine-name').value = entry.name;
        $('#medicine-dose').value = entry.dose || ''; $('#medicine-time').value = entry.time; $('#medicine-notes').value = entry.notes || '';
        $('#save-medicine').textContent = 'Update reminder'; $('#cancel-medicine-edit').hidden = false;
        $('#medicine-form').scrollIntoView({behavior:'smooth',block:'center'}); return;
      }
      if (button.dataset.toggleMedicine) {
        if (store('familyMedicines', medicines().map(item => item.id === entry.id ? {...item, active:item.active === false} : item))) renderFamily();
        return;
      }
      modal(`Delete ${entry.name} reminder?`, 'This reminder will be removed from this browser.', () => {
        if (store('familyMedicines', medicines().filter(item => item.id !== entry.id))) { resetMedicineForm(); renderFamily(); toast('Medicine reminder deleted.'); }
      });
    });
    const permissionButton = $('#enable-reminders');
    function showPermission() {
      permissionButton.textContent = !('Notification' in window) ? 'Browser notifications unavailable' : Notification.permission === 'granted' ? 'Browser notifications enabled' : Notification.permission === 'denied' ? 'Notifications blocked in browser' : 'Enable notifications';
      permissionButton.disabled = !('Notification' in window) || Notification.permission === 'denied';
    }
    permissionButton.onclick = async () => {
      try { const result = await Notification.requestPermission(); showPermission(); toast(result === 'granted' ? 'Browser notifications enabled while this website is open.' : 'Use browser settings to allow notifications. In-app reminders can still appear.'); }
      catch { toast('Browser notification permission is unavailable.'); }
    };
    showPermission(); renderFamily();
  }

  const seenInMemory = new Set();
  function checkDue() {
    if (MediStore.read('notifications', true) === false) return;
    const date = today(), now = new Date(), current = now.getHours()*60+now.getMinutes();
    const sent = MediStore.read('familyReminderSent', {});
    for (const item of medicines().filter(item => item.active !== false)) {
      const key = `${date}:${item.id}:${item.time}`, due = minutes(item.time);
      if (current < due || current > due + 30 || sent[key] || seenInMemory.has(key)) continue;
      seenInMemory.add(key); sent[key] = true;
      const recent = Object.fromEntries(Object.entries(sent).filter(([entry]) => entry.startsWith(date + ':')));
      MediStore.write('familyReminderSent', recent);
      const title = `Medicine time for ${person(item)}`;
      const message = `${item.name}${item.dose ? ' · ' + item.dose : ''} · ${timeLabel(item.time)}`;
      toast(`${title}: ${message}`);
      if ('Notification' in window && Notification.permission === 'granted') {
        try { new Notification(title, {body:message, tag:key}); } catch { /* In-app reminder still appears. */ }
      }
    }
  }
  const shell = $('#shell');
  if (shell) new MutationObserver(() => renderTopbar()).observe(shell, {childList:true});
  renderTopbar(); renderDashboard(); checkDue();
  setInterval(checkDue, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { checkDue(); renderTopbar(); renderDashboard(); } });
  window.addEventListener('storage', event => { if (event.key?.includes('family')) { renderFamily(); renderTopbar(); renderDashboard(); checkDue(); } });
})();
