// An active bell must remain visible even inside the notification's lead time.
export function shouldShowAlertBell(alert, timeToSpawnMs, defaultLeadTime) {
  return !!alert || Math.floor(timeToSpawnMs / 60000) >= 15 &&
    Math.floor(timeToSpawnMs / 60000) > defaultLeadTime;
}

// Single-device state: reads started before a write cannot overwrite that write.
export function createPushAlertController({ read, write, apply, setPending }) {
  let generation = 0;
  let refreshing = null;
  let writing = false;

  function refresh() {
    if (writing) return Promise.resolve();
    if (refreshing) return refreshing;
    const started = generation;
    refreshing = Promise.resolve().then(read).then((alerts) => {
      if (!writing && started === generation) apply(alerts);
    }).finally(() => {
      refreshing = null;
    });
    return refreshing;
  }

  async function update(change) {
    if (writing) return;
    writing = true;
    generation += 1;
    setPending(true);
    try {
      apply(await write(change));
    } finally {
      writing = false;
      setPending(false);
    }
  }

  return { refresh, update };
}
