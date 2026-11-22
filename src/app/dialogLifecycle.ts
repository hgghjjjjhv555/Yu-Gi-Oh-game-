/** Close an open native dialog so its `close` listeners can settle pending UI promises. */
export function dismissDialog(dialog: { open: boolean; close: () => void; remove: () => void }): void {
  if (dialog.open) dialog.close();
  else dialog.remove();
}
