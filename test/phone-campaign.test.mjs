import test from 'node:test';
import assert from 'node:assert/strict';
import { eligibleContacts, runCampaign } from '../src/lib/phoneCampaign.js';
const a = { contactId: 'a', phone: '+15005550006', consentStatus: 'granted' };
const b = { ...a, contactId: 'b', phone: '+15005550007' };
test('remove duplicates, unconsented and opted out numbers', () => {
  assert.deepEqual(eligibleContacts([a, b, a, { ...b, optedOut: true }]), [a]);
  assert.deepEqual(eligibleContacts([{ ...a, consentStatus: 'pending' }]), []);
});
test('wait for a terminal call and recheck contact before submitting next', async () => {
  const seen = [];
  const api = {
    listContacts: async () => ({ items: seen.length ? [a, { ...b, optedOut: true }] : [a,b] }),
    initiateCall: async body => { seen.push(body.contactId); return { voiceSessionId: 'one', status: 'active' }; },
    getSession: async id => { seen.push(id); return { status: 'ended', callStatus: 'completed' }; },
  };
  await runCampaign({ api, selected: [a,b], signal: new AbortController().signal, progress() {}, wait: async () => {} });
  assert.deepEqual(seen, ['a','one']);
});
test('stopping prevents later dials', async () => {
  const controller = new AbortController();
  const api = { listContacts: async () => { controller.abort(); return { items: [a] }; } };
  await assert.rejects(runCampaign({ api, selected: [a], signal: controller.signal }), { name: 'AbortError' });
});
