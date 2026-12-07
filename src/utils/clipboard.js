export async function copyText(value, { container } = {}) {
  const text = String(value ?? '');
  try {
    const clipboard = globalThis.navigator?.clipboard;
    if (typeof clipboard?.writeText === 'function') {
      await clipboard.writeText(text);
      return;
    }
  } catch { /* Fall back to a selection inside the current modal. */ }

  const previous = document.activeElement;
  const selection = window.getSelection();
  const ranges = selection ? Array.from({ length:selection.rangeCount }, (_,index) => selection.getRangeAt(index).cloneRange()) : [];
  const parent = container?.isConnected ? container : previous?.closest('dialog[open]') || [...document.querySelectorAll('dialog[open]')].at(-1) || document.body;
  const field = document.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  field.tabIndex = -1;
  field.style.cssText = `position:fixed;top:${window.visualViewport?.offsetTop || 0}px;left:${window.visualViewport?.offsetLeft || 0}px;width:1px;height:1px;padding:0;margin:0;border:0;opacity:0;font-size:16px;pointer-events:none;`;
  parent.append(field);
  try {
    field.focus({ preventScroll:true });
    field.select(); field.setSelectionRange(0, text.length);
    if (typeof document.execCommand !== 'function' || !document.execCommand('copy')) throw Error('copy failed');
  } catch {
    throw Error('Не удалось скопировать. Попробуйте ещё раз');
  } finally {
    field.remove();
    if (previous?.isConnected) previous.focus?.({ preventScroll:true });
    if (selection) {
      selection.removeAllRanges();
      for (const range of ranges) if (range.commonAncestorContainer.isConnected) selection.addRange(range);
    }
  }
}
