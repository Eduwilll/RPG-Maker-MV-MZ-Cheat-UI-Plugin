// @ts-check

/**
 * Tiny store shared by every TCG card anchor and the single card layer.
 * Keeping it outside Vue means a tooltip can open a card without owning a
 * portal, and only one card is ever mounted at a time.
 */

var listeners = [];
var state = null;
var closeTimer = null;
var closingTimer = null;

function emit() {
  var snapshot = state;
  for (var i = 0; i < listeners.length; i++) {
    try {
      listeners[i](snapshot);
    } catch (error) {
      // A broken listener must not prevent the others from running, but it
      // must be visible in the diagnostics log instead of failing silently.
      try {
        if (typeof console !== "undefined" && console.error) {
          console.error(
            "[Cheat] TCG card layer failed",
            (error && error.stack) || error,
          );
        }
      } catch (logError) {
        // Logging is best effort.
      }
    }
  }
}

function clearTimers() {
  if (closeTimer) clearTimeout(closeTimer);
  if (closingTimer) clearTimeout(closingTimer);
  closeTimer = null;
  closingTimer = null;
}

export function subscribeTcgCard(listener) {
  if (typeof listener !== "function") return function () {};
  listeners.push(listener);
  listener(state);
  return function () {
    var index = listeners.indexOf(listener);
    if (index >= 0) listeners.splice(index, 1);
  };
}

export function getTcgCardState() {
  return state;
}

export function openTcgCard(request) {
  if (!request || !request.kind) return;
  clearTimers();
  if (closingTimer) closingTimer = null;
  state = {
    kind: request.kind,
    recordId: Number(request.recordId),
    label: request.label ? String(request.label) : "",
    anchor: request.anchor || null,
    pinned: !!request.pinned,
    side: "front",
    focusToken: 0,
    closing: false,
    openedAt: Date.now(),
  };
  emit();
}

export function closeTcgCard() {
  if (!state || state.closing) return;
  clearTimers();
  state = Object.assign({}, state, { closing: true });
  emit();
  closingTimer = setTimeout(function () {
    closingTimer = null;
    state = null;
    emit();
  }, 150);
}

export function scheduleTcgCardClose(delay) {
  if (!state || state.closing) return;
  if (closeTimer) clearTimeout(closeTimer);
  closeTimer = setTimeout(
    function () {
      closeTimer = null;
      closeTcgCard();
    },
    Math.max(0, Number(delay) || 0),
  );
}

export function cancelTcgCardClose() {
  if (closeTimer) clearTimeout(closeTimer);
  closeTimer = null;
}

export function setTcgCardSide(side) {
  if (!state || (side !== "front" && side !== "back")) return;
  if (state.side === side) return;
  state = Object.assign({}, state, { side: side });
  emit();
}

export function flipTcgCard() {
  if (!state) return;
  setTcgCardSide(state.side === "back" ? "front" : "back");
}

export function focusTcgCard() {
  if (!state) return;
  state = Object.assign({}, state, {
    pinned: true,
    focusToken: (state.focusToken || 0) + 1,
  });
  emit();
}

export function isTcgCardPinned() {
  return !!(state && state.pinned);
}
