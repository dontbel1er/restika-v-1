import { useEffect, useRef } from "react";

/**
 * Диалог подтверждения в стиле сайта (вместо браузерного window.confirm).
 * Показывается поверх страницы, закрывается по Escape, клику по фону
 * или кнопкам.
 */
export default function ConfirmDialog({
  title,
  message,
  confirmText = "Подтвердить",
  cancelText = "Отмена",
  onConfirm,
  onCancel,
}) {
  const confirmRef = useRef(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKey);
    confirmRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [onCancel]);

  return (
    <div
      className="modal modal--confirm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        className="modal__box modal__box--confirm"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-text"
      >
        <h3 id="confirm-title">{title}</h3>
        <p className="modal__lead" id="confirm-text">
          {message}
        </p>
        <div className="modal__actions modal__actions--confirm">
          <button className="btn btn--ghost" onClick={onCancel}>
            {cancelText}
          </button>
          <button className="btn" ref={confirmRef} onClick={onConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
