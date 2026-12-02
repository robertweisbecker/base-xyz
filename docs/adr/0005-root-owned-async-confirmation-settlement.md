# ADR 0005: Root-owned asynchronous confirmation settlement

- Status: Accepted
- Date: 2026-08-13
- Clarified: 2026-09-07 (settlement timing and validation ownership); 2026-12-01 (dismissal while pending)

## Context

A confirmation control previously closed its dialog and announced success as soon as its click was not synchronously prevented. Consumers could start asynchronous publish, archive, or save work, but a later rejection arrived after the dialog had closed and after success had already been announced.

Async settlement also coordinates every Confirm part under one dialog, imperative closing, duplicate suppression, loading presentation, failure feedback, and unmount safety. Owning those concerns in each button would create competing operations and inconsistent state.

## Decision

- `ConfirmationDialog.Root` owns the canonical `onConfirm` operation and the shared pending state. Confirm parts request that operation through private compound context.
- A Confirm part remains a normal Button while work is pending. It invokes its public click handler first and does nothing when that handler prevents the event.
- Root closes through Base UI's dialog actions ref only after `onConfirm` resolves. A caller-supplied actions ref remains the same ref used by Root.
- Root announces success only after resolution. Rejection keeps the dialog open, restores its controls, optionally announces configurable failure feedback, and reports the error through `onConfirmError` without rethrowing the rejected operation from the event path.
- While an operation is pending, Root cancels user dismissal (Escape, Cancel, other close controls) without calling `onOpenChange` and opens a nested alert dialog. Keeping the operation returns to the pending dialog. Stopping it aborts the `AbortSignal` passed to `onConfirm`, closes the dialog, and discards the operation's later settlement: no feedback, no `onConfirmError`, and no effect on a reopened dialog or newer operation. Settlement closes an open alert. Backdrop presses neither dismiss nor warn. Owner-initiated closes through controlled `open`, the actions ref, or a dialog handle bypass the alert and do not stop the operation.
- A synchronous ref guard prevents duplicate operations before React renders pending state. Every Confirm part beneath the Root reflects the same pending operation.
- Promise settlement after unmount must not update state, add feedback, or close a stale dialog. Mounted-state effects must remain correct under React StrictMode effect replay.
- Async verification must observe pending and settled states separately and capture browser errors. Test commands belong in the [validation guide](../agents/validation.md).

## Consequences

Consumers provide one operation at Root rather than coordinating closing and feedback inside click handlers. Without `onConfirm`, the same settlement path completes without waiting for external work; closing still follows the asynchronous `await` boundary. Asynchronous consumers gain deterministic success and retryable failure behavior.

Stopping is cooperative: Root cannot interrupt work that ignores the signal, so consumers forward it and own any rollback. The alert therefore warns that changes already made may not be undone. An operation that never settles can be stopped by the user; consumers still own timeouts.

The block owns a small amount of operation lifecycle state and an imperative Base UI ref. Browser regressions must cover the pending intermediate state, resolution, rejection, duplicate input, prevented input, dismissal while pending, stopping, and StrictMode behavior; build-only checks do not prove this contract.
