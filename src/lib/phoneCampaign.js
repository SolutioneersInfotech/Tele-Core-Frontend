export function eligibleContacts(contacts) {
  const seen = new Set(contacts.filter(c => c.optedOut).map(c => c.phone));
  return contacts.filter(c => {
    if (!c.phone || seen.has(c.phone) || c.consentStatus !== 'granted') return false;
    seen.add(c.phone);
    return true;
  });
}

export async function runCampaign({ api, selected, agentId, templateId, name, providerRef, signal, progress,
  wait = () => new Promise(resolve => setTimeout(resolve, 5000)) }) {
  const campaignId = crypto.randomUUID();
  for (const contact of eligibleContacts(selected)) {
    signal.throwIfAborted();
    const current = eligibleContacts((await api.listContacts()).items);
    signal.throwIfAborted();
    const id = contact.contactId;
    if (!current.some(c => c.contactId === id && c.phone === contact.phone)) {
      progress(id, 'Skipped · contact changed');
      continue;
    }
    progress(id, 'Submitting');
    let session;
    try {
      session = await api.initiateCall({ agentId, templateId: templateId || undefined, providerRef,
        contactId: id, expectedPhone: contact.phone, metadata: { campaignId, campaignName: name } },
        'campaign_' + campaignId + '_' + id);
      const deadline = Date.now() + 1000 * ((Number(session.maxDurationSeconds) || 600) + 120);
      while (session.status !== 'ended') {
        progress(id, session.callStatus);
        signal.throwIfAborted();
        if (Date.now() >= deadline) throw Error('Status timeout');
        await wait();
        signal.throwIfAborted();
        session = await api.getSession(session.voiceSessionId);
      }
    } catch (err) {
      progress(id, signal.aborted ? 'Check history' : 'Stopped · check history');
      throw err;
    }
    progress(id, session.callStatus);
    if (session.callStatus === 'failed') throw Error('Dial failed');
  }
}
