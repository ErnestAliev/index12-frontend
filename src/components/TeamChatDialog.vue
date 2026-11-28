<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from "vue";
import UiIcon from "./UiIcon.vue";
import { useInputModality } from "@/composables/useInputModality";
const keyboardNavigation = useInputModality();
const props = defineProps({ title: String, busy: Boolean, closeWhileBusy: Boolean, bare: Boolean, dismissOutside: Boolean, expanded: Boolean });
const emit = defineEmits(["close"]),
  dialog = ref(null),
  bounds = ref({});
let previous, outsideStarted = false;
function outside(event) {
  const r = dialog.value.getBoundingClientRect();
  return event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom;
}
function pointerDown(event) { outsideStarted = props.dismissOutside && event.target === dialog.value && outside(event); }
function click(event) { if (outsideStarted && outside(event) && (!props.busy || props.closeWhileBusy)) emit('close'); outsideStarted = false; }
function resize() {
  const v = window.visualViewport;
  const style = getComputedStyle(document.documentElement),
    inset = (edge) =>
      parseFloat(style.getPropertyValue(`--safe-area-${edge}`)) || 0,
    width = v?.width || innerWidth,
    height = v?.height || innerHeight,
    top = inset("top"),
    bottom = innerHeight - height > 120 ? 0 : inset("bottom"),
    left = inset("left"),
    right = inset("right");
  const edge = props.expanded && width <= 600 ? 0 : 24;
  bounds.value = {
    left: `${(v?.offsetLeft || 0) + left + (width - left - right) / 2}px`,
    top: `${(v?.offsetTop || 0) + top + (height - top - bottom) / 2}px`,
    maxHeight: `${Math.max(160, height - top - bottom - edge)}px`,
    height: props.expanded ? `${height - top - bottom - edge}px` : undefined,
    width: `${Math.min(props.expanded ? 1100 : 440, width - left - right - edge)}px`,
  };
  nextTick(() => {
    if (dialog.value?.contains(document.activeElement))
      document.activeElement.scrollIntoView({ block: "nearest" });
  });
}
onMounted(() => {
  previous = document.activeElement;
  resize();
  dialog.value.showModal();
  window.visualViewport?.addEventListener("resize", resize);
  window.addEventListener("resize", resize);
});
onBeforeUnmount(() => {
  window.visualViewport?.removeEventListener("resize", resize);
  window.removeEventListener("resize", resize);
  dialog.value?.close();
  window.dispatchEvent(new Event("index12:chat-dialog-closed"));
  previous?.isConnected && previous.focus({ preventScroll: true });
});
</script>
<template>
  <dialog
    ref="dialog"
    class="team-create-dialog"
    :class="{ 'keyboard-navigation': keyboardNavigation }"
    :style="bounds"
    :aria-label="title"
    @pointerdown="pointerDown"
    @click="click"
    @keydown.stop
    @cancel.prevent="(!busy || closeWhileBusy) && emit('close')"
  >
    <header v-if="!bare">
      <strong>{{ title }}</strong>
      <slot name="header-actions" />
      <button
        type="button"
        :disabled="busy && !closeWhileBusy"
        :aria-label="`Закрыть ${title.toLowerCase()}`"
        @click="emit('close')"
      >
        <UiIcon name="close" />
      </button>
    </header>
    <slot />
  </dialog>
</template>
<style scoped>
.team-create-dialog {
  position: fixed;
  inset: auto;
  margin: 0;
  padding: 0;
  transform: translate(-50%, -50%);
  max-width: none;
  box-sizing: border-box;
  border: 1px solid var(--codex-pane-border, var(--color-border, #454545));
  border-radius: 12px;
  background: var(--codex-pane-bg, var(--color-background, #191919));
  color: var(--codex-pane-text, var(--color-text, #ededed));
  font:
    14px/1.4 system-ui,
    sans-serif;
  box-shadow: 0 16px 60px #0004;
  overflow: hidden;
}
.team-create-dialog[open] {
  display: flex;
  flex-direction: column;
}
.team-create-dialog::backdrop {
  background: #0006;
}
header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: none;
  min-height: 44px;
  padding: 0 12px;
  border-bottom: 1px solid var(--codex-pane-border, var(--color-border, #454545));
}
strong {
  font-size: 14px;
  font-weight: 500;
}
header button {
  display: grid !important;
  place-items: center;
  width: 44px;
  height: 44px;
  min-width: 44px;
  min-height: 44px;
  padding: 0 !important;
  border: 0 !important;
  background: transparent !important;
  color: inherit;
  cursor: pointer;
}
.team-create-dialog:not(.keyboard-navigation) :deep(button:focus-visible),
.team-create-dialog:not(.keyboard-navigation)
  :deep(.zoom-image-stage:focus-visible),
.team-create-dialog:not(.keyboard-navigation) :deep(.pdf-scroll:focus-visible) {
  outline: none !important;
  box-shadow: none !important;
}
header button:focus-visible {
  outline: 2px solid var(--codex-pane-focus, var(--color-primary, #3b6763));
  outline-offset: -4px;
}
</style>
