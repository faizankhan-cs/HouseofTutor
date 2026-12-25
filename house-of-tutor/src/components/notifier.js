// =============================================================
//  NOTIFIER STORE
//  Replaces the browser's native alert()/confirm() popups with
//  in-app toasts and a confirm dialog. The visual part lives in
//  Notifier.jsx; this file only holds state + the public API:
//
//    toast(message, type?)            -> shows a toast
//    confirmDialog(message, options?) -> Promise<boolean>
// =============================================================

let state = { toasts: [], confirm: null };
let nextId = 1;
const listeners = new Set();

const emit = () => listeners.forEach((l) => l());
const setState = (patch) => {
  state = { ...state, ...patch };
  emit();
};

export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const getSnapshot = () => state;

const SUCCESS_WORDS =
  /success|saved|added|welcome|completed|approved|sent|updated|deleted|created|accepted|restored|rejected|blocked|cancelled|canceled|submitted|uploaded|finalized|marked|enrolled|registered|done|removed/i;
const ERROR_WORDS =
  /fail|error|invalid|cannot|can't|could not|unable|not found|expired|denied|wrong|required|must|missing|already|exceeds|not allowed|unauthori|session|please (enter|select|choose|fill|provide|set|login|log in)|no .* (found|available)/i;

export const detectType = (message) => {
  const text = String(message || "");
  if (ERROR_WORDS.test(text)) return "error";
  if (SUCCESS_WORDS.test(text)) return "success";
  return "info";
};

export const dismissToast = (id) =>
  setState({ toasts: state.toasts.filter((t) => t.id !== id) });

export const toast = (message, type, duration) => {
  const text =
    typeof message === "string"
      ? message
      : message === undefined || message === null
        ? ""
        : typeof message === "object"
          ? message.message || JSON.stringify(message)
          : String(message);
  if (!text.trim()) return;

  const kind = type || detectType(text);
  const id = nextId++;
  const ms = duration || (kind === "error" ? 6000 : 4200);

  // Same message already on screen: don't stack duplicates.
  const rest = state.toasts.filter((t) => t.text !== text);
  setState({ toasts: [...rest, { id, text, type: kind, ms }].slice(-4) });
  setTimeout(() => dismissToast(id), ms);
};

const DANGER_WORDS = /block|reject|delete|cancel|remove|reset|discard/i;

const CONFIRM_LABELS = [
  [/reschedule/i, "Reschedule"],
  [/block/i, "Block"],
  [/reject/i, "Reject"],
  [/delete/i, "Delete"],
  [/cancel/i, "Yes, cancel"],
  [/remove/i, "Remove"],
  [/reset/i, "Reset"],
  [/restore/i, "Restore"],
  [/accept|approve/i, "Accept"],
  [/mark|complete/i, "Mark done"],
];

export const confirmDialog = (message, options = {}) =>
  new Promise((resolve) => {
    // Only one confirm at a time; a new one cancels the previous.
    if (state.confirm) state.confirm.resolve(false);

    const text = String(message || "");
    const danger = options.danger ?? DANGER_WORDS.test(text);
    const label =
      options.confirmText ||
      (CONFIRM_LABELS.find(([re]) => re.test(text)) || [null, "Confirm"])[1];

    setState({
      confirm: {
        text,
        title: options.title || (danger ? "Are you sure?" : "Please confirm"),
        confirmText: label,
        cancelText: options.cancelText || "Cancel",
        danger,
        resolve: (value) => {
          setState({ confirm: null });
          resolve(value);
        },
      },
    });
  });
