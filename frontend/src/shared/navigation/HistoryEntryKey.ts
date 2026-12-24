/** Gives the open page's browser history entry the key under which the router saves its scroll position. The router adds a key only to the pages opened from a link. All the pages opened by their address would share one position, so a new one would not start at the top. */
export class HistoryEntryKey {
  /** Give the current history entry its own key, unless it already has one. An entry keeps its key on a reload and on going back, so the page returns to its position. Call this before the router is created, because it reads the key then. */
  static ensure() {
    // An entry without a key can still have a state, since the router writes its index there.
    const state = window.history.state;
    if (!state?.key) {
      window.history.replaceState(
        { ...state, key: HistoryEntryKey.create() },
        "",
      );
    }
  }

  /** Return a new random key, in the same format as the router's. It does not use crypto.randomUUID, which browsers offer only over HTTPS or on localhost. */
  private static create() {
    return Math.random().toString(36).slice(2, 10);
  }
}
