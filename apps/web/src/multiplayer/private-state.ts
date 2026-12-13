type Listener = (message: unknown) => void;

// Keep only the latest snapshot while the match bundle is loading.
export function createPrivateStateChannel() {
  let pending: unknown;
  let listener: Listener | undefined;
  return {
    receive(message: unknown) {
      if (listener) listener(message);
      else pending = message;
    },
    subscribe(next: Listener) {
      listener = next;
      if (pending !== undefined) {
        const snapshot = pending;
        pending = undefined;
        next(snapshot);
      }
      return () => {
        if (listener === next) listener = undefined;
      };
    },
  };
}

const channels = new WeakMap<ColyseusRoom, ReturnType<typeof createPrivateStateChannel>>();

export function privateStateFor(room: ColyseusRoom) {
  const existing = channels.get(room);
  if (existing) return existing;
  const channel = createPrivateStateChannel();
  channels.set(room, channel);
  const remove = room.onMessage("privateState", channel.receive);
  room.onLeave.once(() => {
    remove();
    channels.delete(room);
  });
  return channel;
}
