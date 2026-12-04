/**
 * LiteReach - Real-Time Cloud Sync via Supabase
 * Memungkinkan Pemustaka dan Pustakawan saling terhubung antar perangkat berbeda (jarak jauh).
 */

let lrSupabaseClient = null;
let lrRealtimeChannel = null;

function isCloudSyncEnabled() {
  return (
    typeof LITEREACH_SUPABASE_CONFIG !== 'undefined' &&
    Boolean(LITEREACH_SUPABASE_CONFIG.url && LITEREACH_SUPABASE_CONFIG.url.trim()) &&
    Boolean(LITEREACH_SUPABASE_CONFIG.anonKey && LITEREACH_SUPABASE_CONFIG.anonKey.trim()) &&
    typeof window.supabase !== 'undefined'
  );
}

function getSupabaseClient() {
  if (!isCloudSyncEnabled()) return null;
  if (!lrSupabaseClient) {
    lrSupabaseClient = window.supabase.createClient(
      LITEREACH_SUPABASE_CONFIG.url.trim(),
      LITEREACH_SUPABASE_CONFIG.anonKey.trim()
    );
  }
  return lrSupabaseClient;
}

function mergeArrayById(localArr, cloudRows) {
  const map = new Map();
  (localArr || []).forEach(item => {
    if (item && item.id) map.set(item.id, item);
  });
  (cloudRows || []).forEach(row => {
    if (row && row.data && row.data.id) {
      map.set(row.data.id, row.data);
    }
  });
  return Array.from(map.values());
}

function refreshAllViewsAfterCloudSync(scope = 'all', targetId = null) {
  if (scope === 'consult' || scope === 'all') {
    if (typeof syncLibrarianFromStorage === 'function') syncLibrarianFromStorage(targetId);
    if (typeof syncConsultationRoomFromStorage === 'function') syncConsultationRoomFromStorage(targetId);
  }
  if (scope === 'dds' || scope === 'all') {
    if (typeof renderUserDocumentRequests === 'function') renderUserDocumentRequests();
    if (typeof renderLibrarianStats === 'function') renderLibrarianStats();
    if (typeof renderLibrarianDocRequests === 'function') renderLibrarianDocRequests();
  }
  if (scope === 'history' || scope === 'all') {
    if (typeof renderServiceHistory === 'function') renderServiceHistory();
    if (typeof renderAllServiceLogs === 'function') renderAllServiceLogs();
  }
}

async function pullAllFromCloud() {
  const client = getSupabaseClient();
  if (!client) return;

  try {
    const [cRes, dRes, hRes] = await Promise.all([
      client.from('consultations').select('id, data, updated_at').order('updated_at', { ascending: false }),
      client.from('doc_requests').select('id, data, updated_at').order('updated_at', { ascending: false }),
      client.from('service_history').select('id, data, updated_at').order('updated_at', { ascending: false })
    ]);

    if (!cRes.error && cRes.data) {
      const localC = JSON.parse(localStorage.getItem('lr_consultations') || '[]');
      const mergedC = mergeArrayById(localC, cRes.data);
      localStorage.setItem('lr_consultations', JSON.stringify(mergedC));
    }

    if (!dRes.error && dRes.data) {
      const localD = JSON.parse(localStorage.getItem('lr_doc_requests') || '[]');
      const mergedD = mergeArrayById(localD, dRes.data);
      localStorage.setItem('lr_doc_requests', JSON.stringify(mergedD));
    }

    if (!hRes.error && hRes.data) {
      const localH = JSON.parse(localStorage.getItem('lr_history') || '[]');
      const mergedH = mergeArrayById(localH, hRes.data);
      localStorage.setItem('lr_history', JSON.stringify(mergedH));
    }

    refreshAllViewsAfterCloudSync('all');
  } catch (err) {
    console.warn('LiteReach Cloud Sync pull error:', err);
  }
}

function initCloudRealtime() {
  const client = getSupabaseClient();
  if (!client || lrRealtimeChannel) return;

  lrRealtimeChannel = client
    .channel('litereach-global-sync')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'consultations' }, (payload) => {
      if (payload.new && payload.new.data) {
        const item = payload.new.data;
        const arr = JSON.parse(localStorage.getItem('lr_consultations') || '[]');
        const idx = arr.findIndex(x => x.id === item.id);
        if (idx !== -1) arr[idx] = item;
        else arr.unshift(item);
        localStorage.setItem('lr_consultations', JSON.stringify(arr));
        refreshAllViewsAfterCloudSync('consult', item.id);
      }
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'doc_requests' }, (payload) => {
      if (payload.new && payload.new.data) {
        const item = payload.new.data;
        const arr = JSON.parse(localStorage.getItem('lr_doc_requests') || '[]');
        const idx = arr.findIndex(x => x.id === item.id);
        if (idx !== -1) arr[idx] = item;
        else arr.unshift(item);
        localStorage.setItem('lr_doc_requests', JSON.stringify(arr));
        refreshAllViewsAfterCloudSync('dds', item.id);
      }
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'service_history' }, (payload) => {
      if (payload.new && payload.new.data) {
        const item = payload.new.data;
        const arr = JSON.parse(localStorage.getItem('lr_history') || '[]');
        const idx = arr.findIndex(x => x.id === item.id);
        if (idx !== -1) arr[idx] = item;
        else arr.unshift(item);
        localStorage.setItem('lr_history', JSON.stringify(arr));
        refreshAllViewsAfterCloudSync('history', item.id);
      }
    })
    .on('broadcast', { event: 'room_presence' }, ({ payload }) => {
      if (!payload || !payload.consultId) return;
      const presence = JSON.parse(localStorage.getItem('lr_room_presence') || '{}');
      if (!presence[payload.consultId]) presence[payload.consultId] = {};
      if (payload.role === 'librarian') {
        if (payload.isPresent) {
          presence[payload.consultId].librarian = Date.now();
          presence[payload.consultId].librarianName = payload.name;
        } else {
          delete presence[payload.consultId].librarian;
        }
      } else {
        if (payload.isPresent) {
          presence[payload.consultId].user = Date.now();
          presence[payload.consultId].userName = payload.name;
        } else {
          delete presence[payload.consultId].user;
        }
      }
      localStorage.setItem('lr_room_presence', JSON.stringify(presence));
      refreshAllViewsAfterCloudSync('consult', payload.consultId);
    })
    .subscribe();

  pullAllFromCloud();
}

async function syncConsultToCloud(consultObj) {
  const client = getSupabaseClient();
  if (!client || !consultObj || !consultObj.id) return;
  try {
    await client.from('consultations').upsert({
      id: consultObj.id,
      data: consultObj,
      updated_at: new Date().toISOString()
    });
  } catch (err) {
    console.warn('syncConsultToCloud error:', err);
  }
}

async function syncDocRequestToCloud(docObj) {
  const client = getSupabaseClient();
  if (!client || !docObj || !docObj.id) return;
  try {
    await client.from('doc_requests').upsert({
      id: docObj.id,
      data: docObj,
      updated_at: new Date().toISOString()
    });
  } catch (err) {
    console.warn('syncDocRequestToCloud error:', err);
  }
}

async function syncHistoryToCloud(historyObj) {
  const client = getSupabaseClient();
  if (!client || !historyObj || !historyObj.id) return;
  try {
    await client.from('service_history').upsert({
      id: historyObj.id,
      data: historyObj,
      updated_at: new Date().toISOString()
    });
  } catch (err) {
    console.warn('syncHistoryToCloud error:', err);
  }
}

function broadcastRoomPresenceToCloud(consultId, role, name, isPresent) {
  if (!lrRealtimeChannel || !consultId) return;
  try {
    lrRealtimeChannel.send({
      type: 'broadcast',
      event: 'room_presence',
      payload: { consultId, role, name, isPresent, ts: Date.now() }
    });
  } catch (err) {}
}

async function uploadDdsFileToCloud(reqId, file) {
  const client = getSupabaseClient();
  if (!client || !reqId || !file) return null;
  try {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${reqId}/${Date.now()}_${safeName}`;
    const { error } = await client.storage.from('dds-files').upload(path, file, { upsert: true });
    if (error) {
      console.warn('uploadDdsFileToCloud error:', error);
      return null;
    }
    const { data } = client.storage.from('dds-files').getPublicUrl(path);
    return data ? data.publicUrl : null;
  } catch (err) {
    console.warn('uploadDdsFileToCloud exception:', err);
    return null;
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCloudRealtime);
} else {
  initCloudRealtime();
}
