/**
 * local-sync.ts — Multi-tab data sync via BroadcastChannel
 * Syncs lawyers collection changes across tabs/windows.
 */

const CHANNEL_NAME = 'bono-lawyers-sync';

interface SyncMessage {
  type: 'updated' | 'registered' | 'approved' | 'rejected';
  lawyers: Array<import('../types').Lawyer>;
}

export function broadcastLawyersUpdate(lawyers: Array<import('../types').Lawyer>) {
  const channel = new BroadcastChannel(CHANNEL_NAME);
  const msg: SyncMessage = { type: 'updated', lawyers };
  channel.postMessage(msg);
  channel.close();
}

export function listenLawyersSync(callback: (lawyers: Array<import('../types').Lawyer>) => void) {
  const channel = new BroadcastChannel(CHANNEL_NAME);
  channel.onmessage = (event) => {
    if (event.data.type === 'updated') {
      callback(event.data.lawyers);
    }
  };
  return () => channel.close();
}
