const ACTIVE_WINDOW_MS = 2 * 60 * 1000;
const sessions = new Map();

function getStats() {
  const cutoff = Date.now() - ACTIVE_WINDOW_MS;
  let active = 0;
  for (const row of sessions.values()) {
    if (new Date(row.last_seen_at).getTime() >= cutoff) active += 1;
  }
  return { total: sessions.size, active };
}

function trackVisit({ sessionId, refTag = 'direct', deviceType = 'Desktop', entryPath = '/', projectId = null } = {}) {
  const sid = String(sessionId || '').trim().slice(0, 80);
  if (sid.length < 4) return getStats();

  const cleanRef = String(refTag || '').trim().slice(0, 48) || 'direct';
  const cleanDevice = String(deviceType || '').trim().slice(0, 24) || 'Desktop';
  const cleanPath = String(entryPath || '').trim().slice(0, 120) || '/';
  const cleanProj = String(projectId || '').trim().slice(0, 80);
  const now = new Date().toISOString();

  const existing = sessions.get(sid);
  if (!existing) {
    sessions.set(sid, {
      session_id: sid,
      ref_tag: cleanRef,
      device_type: cleanDevice,
      entry_path: cleanPath,
      projects_viewed: cleanProj ? [cleanProj] : [],
      created_at: now,
      last_seen_at: now
    });
  } else {
    existing.last_seen_at = now;
    if (existing.ref_tag === 'direct' && cleanRef !== 'direct') {
      existing.ref_tag = cleanRef;
    }
    if (cleanProj && !existing.projects_viewed.includes(cleanProj)) {
      existing.projects_viewed.push(cleanProj);
    }
  }
  return getStats();
}

function listSessions(limit = 500) {
  return Array.from(sessions.values())
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, limit);
}

module.exports = { getStats, trackVisit, listSessions };
