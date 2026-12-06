<script setup>
import UiIcon from './UiIcon.vue';
</script>
<template>
  <div class="locked-task" role="note" aria-label="Задача закрыта: нет доступа к проекту">
    <div class="locked-task-lines" aria-hidden="true"><i /><i /></div>
    <span><UiIcon name="lock" />Нет доступа к проекту</span>
  </div>
</template>
<style scoped>
.locked-task { position:relative;box-sizing:border-box;display:grid;place-items:center;min-height:92px;width:100%;padding:16px;border:1px solid var(--codex-pane-border);border-radius:8px;background:var(--codex-pane-surface-soft,var(--codex-pane-surface));color:var(--codex-pane-muted);overflow:hidden;user-select:none; }
.locked-task > span { position:relative;display:flex;align-items:center;gap:7px;font-size:12px; }
.locked-task .ui-icon { flex:none;width:16px;height:16px; }
.locked-task-lines { position:absolute;inset:16px;display:flex;flex-direction:column;justify-content:space-between;gap:24px;opacity:.35; }
.locked-task-lines i { display:block;height:8px;width:60%;border-radius:4px;background:var(--codex-pane-border); }.locked-task-lines i + i { width:38%; }
</style>
