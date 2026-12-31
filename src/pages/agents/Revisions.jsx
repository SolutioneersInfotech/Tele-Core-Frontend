import React, { useState } from 'react';
import { apiRequest } from '../../lib/api';

export default function Revisions({ agent, restore }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  async function open() {
    setError('');
    if (items) return setItems(null);
    try {
      const data = await apiRequest(`/api/v1/agents/${encodeURIComponent(agent.agentId)}/versions`);
      setItems(data.items);
    } catch (err) { setError(err.message); }
  }
  if (agent.version < 2) return null;
  return <div className="text-sm space-y-2">
    <button type="button" className="text-primary" onClick={open}>{items ? 'Hide history' : 'Version history'}</button>
    {error && <p role="alert">{error}</p>}
    {items?.length === 0 && <p>No earlier versions were captured.</p>}
    {items?.map(item => <div className="flex justify-between gap-3" key={item.version}>
      <span>v{item.version} · {item.name} · {new Date(item.updatedAt).toLocaleString()}</span>
      <button type="button" className="text-primary" onClick={() => restore(item)}>Review &amp; restore</button>
    </div>)}
  </div>;
}
