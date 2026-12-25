import React, { useEffect, useSyncExternalStore } from "react";
import {
  FaCheckCircle,
  FaExclamationCircle,
  FaInfoCircle,
  FaExclamationTriangle,
  FaQuestionCircle,
  FaTimes,
} from "react-icons/fa";
import { subscribe, getSnapshot, dismissToast } from "./notifier";

const TOAST_META = {
  success: { Icon: FaCheckCircle, title: "Success" },
  error: { Icon: FaExclamationCircle, title: "Something went wrong" },
  info: { Icon: FaInfoCircle, title: "Notice" },
};

function ConfirmModal({ confirm }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") confirm.resolve(false);
      if (e.key === "Enter") confirm.resolve(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirm]);

  const Icon = confirm.danger ? FaExclamationTriangle : FaQuestionCircle;

  return (
    <div className="ntf-overlay" onClick={() => confirm.resolve(false)}>
      <div
        className="ntf-confirm"
        role="alertdialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`ntf-confirm-icon ${confirm.danger ? "ntf-danger" : ""}`}>
          <Icon />
        </div>
        <h3 className="ntf-confirm-title">{confirm.title}</h3>
        <p className="ntf-confirm-text">{confirm.text}</p>
        <div className="ntf-confirm-actions">
          <button
            type="button"
            className="ntf-btn ntf-btn-cancel"
            onClick={() => confirm.resolve(false)}
          >
            {confirm.cancelText}
          </button>
          <button
            type="button"
            autoFocus
            className={`ntf-btn ${confirm.danger ? "ntf-btn-danger" : "ntf-btn-primary"}`}
            onClick={() => confirm.resolve(true)}
          >
            {confirm.confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Notifier() {
  const { toasts, confirm } = useSyncExternalStore(subscribe, getSnapshot);

  return (
    <>
      <div className="ntf-stack" aria-live="polite">
        {toasts.map((t) => {
          const { Icon, title } = TOAST_META[t.type] || TOAST_META.info;
          return (
            <div key={t.id} className={`ntf-toast ntf-${t.type}`} role="status">
              <div className="ntf-toast-icon">
                <Icon />
              </div>
              <div className="ntf-toast-body">
                <div className="ntf-toast-title">{title}</div>
                <div className="ntf-toast-text">{t.text}</div>
              </div>
              <button
                type="button"
                className="ntf-toast-close"
                aria-label="Dismiss"
                onClick={() => dismissToast(t.id)}
              >
                <FaTimes />
              </button>
              <span className="ntf-toast-bar" style={{ animationDuration: `${t.ms}ms` }} />
            </div>
          );
        })}
      </div>
      {confirm && <ConfirmModal confirm={confirm} />}
    </>
  );
}
