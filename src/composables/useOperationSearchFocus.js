import { nextTick, onBeforeUnmount, ref, watch } from 'vue';

// Keep the actual search input mounted and focused while it moves above the keyboard.
export function useOperationSearchFocus(container, isOpen, enabled) {
  const pinned = ref(false), returning = ref(false), style = ref({});
  let popup, overlay, originHeight = 0, originScroll = 0, frame, finish;
  const number = value => parseFloat(value) || 0;
  const touch = () => window.matchMedia('(any-pointer: coarse)').matches || navigator.maxTouchPoints > 0;

  function measure() {
    if (!pinned.value || !container.value?.isConnected) return;
    const viewport = window.visualViewport;
    const bounds = container.value.getBoundingClientRect();
    const padding = getComputedStyle(overlay || popup);
    const top = viewport?.offsetTop || 0, left = viewport?.offsetLeft || 0;
    const width = viewport?.width || innerWidth, height = viewport?.height || innerHeight;
    const insetLeft = Math.max(12, number(padding.paddingLeft));
    const insetRight = Math.max(12, number(padding.paddingRight));
    const keyboardVisible = Math.max(innerHeight, document.documentElement.clientHeight) - height > 100;
    const insetBottom = keyboardVisible ? 12 : Math.max(12, number(padding.paddingBottom));
    const fieldWidth = Math.min(bounds.width, Math.max(0, width - insetLeft - insetRight));
    const fieldTop = returning.value ? bounds.top : top + Math.max(12, number(padding.paddingTop));
    style.value = {
      '--operation-search-top': `${fieldTop}px`,
      '--operation-search-left': `${returning.value ? bounds.left : Math.max(left + insetLeft, Math.min(bounds.left, left + width - insetRight - fieldWidth))}px`,
      '--operation-search-width': `${returning.value ? bounds.width : fieldWidth}px`,
      '--operation-search-origin-height': `${originHeight}px`,
      '--operation-search-trigger-height': `${returning.value ? originHeight : 44}px`,
      '--operation-search-list-height': `${Math.max(0, top + height - insetBottom - fieldTop - 44)}px`,
    };
  }
  function cleanup() {
    cancelAnimationFrame(frame); clearTimeout(finish);
    window.visualViewport?.removeEventListener('resize', layout);
    window.visualViewport?.removeEventListener('scroll', layout);
    window.removeEventListener('resize', layout);
    popup?.removeEventListener('scroll', layout);
    pinned.value = false; returning.value = false; style.value = {};
    popup = null; overlay = null;
  }
  function layout() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(measure);
    // Wait for the keyboard/viewport to settle before releasing the placeholder.
    if (returning.value) {
      clearTimeout(finish); finish = setTimeout(cleanup, 320);
    }
  }
  async function start() {
    if (!enabled() || !touch()) return;
    const target = container.value?.closest('.financial-operation-popup');
    if (!target) return;
    if (pinned.value) {
      clearTimeout(finish); returning.value = false; layout(); return;
    }
    const bounds = container.value.getBoundingClientRect();
    popup = target; overlay = popup.closest('.popup-overlay');
    originHeight = bounds.height; originScroll = popup.scrollTop;
    style.value = {
      '--operation-search-top': `${bounds.top}px`,
      '--operation-search-left': `${bounds.left}px`,
      '--operation-search-width': `${bounds.width}px`,
      '--operation-search-origin-height': `${originHeight}px`,
      '--operation-search-trigger-height': `${originHeight}px`,
      '--operation-search-list-height': '0px',
    };
    pinned.value = true;
    window.visualViewport?.addEventListener('resize', layout);
    window.visualViewport?.addEventListener('scroll', layout);
    window.addEventListener('resize', layout);
    popup.addEventListener('scroll', layout, { passive:true });
    await nextTick();
    if (!pinned.value || !isOpen.value) return;
    // Establish the starting position before the first animated viewport update.
    container.value?.querySelector('.select-trigger')?.getBoundingClientRect();
    layout();
  }
  function stop() {
    if (!pinned.value) return;
    returning.value = true;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    popup?.scrollTo({ top:originScroll, behavior:reduced ? 'instant' : 'smooth' });
    measure();
    clearTimeout(finish); finish = setTimeout(cleanup, reduced ? 0 : 320);
  }
  watch(isOpen, open => { if (open) void start(); else stop(); }, { flush:'sync' });
  onBeforeUnmount(cleanup);
  return { pinned, returning, style };
}
