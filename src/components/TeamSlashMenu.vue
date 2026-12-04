<script setup>
import UiIcon from './UiIcon.vue';
defineProps({ slash: { type: Object, required: true }, embedded: Boolean, label: { type: String, default: 'Вставить в сообщение' } });
</script>
<template>
  <div v-if="slash.open" :ref="element => slash.menu = element" class="team-slash-list" :class="{ embedded }" :style="embedded ? undefined : { maxHeight: slash.height + 'px' }" role="listbox" :aria-label="slash.group?.label || label">
    <div v-if="slash.group" class="team-slash-heading">{{ slash.group.label }}</div>
    <button v-for="(item, index) in slash.choices" :key="item.key" type="button" role="option" :aria-selected="index === slash.index" @mousedown.prevent @click="slash.choose(item)">
      <UiIcon :name="item.icon" />
      <span class="team-slash-name">{{ item.name }}<small v-if="item.detail">{{ item.detail }}</small></span>
      <UiIcon v-if="item.section" name="chevron-right" />
    </button>
    <p v-if="slash.loading" role="status">Загрузка…</p>
    <p v-else-if="slash.error" role="alert">{{ slash.error }}</p>
    <p v-else-if="!slash.choices.length" role="status">Ничего не найдено</p>
  </div>
</template>
<style scoped>
.team-slash-list { position:absolute;bottom:calc(100% + 4px);left:max(12px,var(--safe-area-left,0px));right:max(12px,var(--safe-area-right,0px));z-index:45;box-sizing:border-box;min-width:0;overflow:auto;overscroll-behavior:contain;padding:4px;border:1px solid var(--codex-pane-border);border-radius:8px;background:var(--codex-pane-surface);box-shadow:0 6px 24px #0003; }
.team-slash-list.embedded { position:relative;inset:auto;z-index:auto;flex:0 1 auto;min-height:44px;max-height:min(240px,30dvh);box-shadow:none; }
.team-slash-list[role="listbox"] button { display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:7px 10px;border:0;border-radius:5px;background:transparent;color:var(--codex-pane-text);font:inherit;font-size:13px;font-weight:400;text-align:left;cursor:pointer; }
.team-slash-list button[aria-selected="true"],.team-slash-list button:hover { background:var(--codex-pane-surface-soft); }
.team-slash-list .ui-icon { flex:none;color:var(--codex-pane-muted); }
.team-slash-name { flex:1;min-width:0;overflow-wrap:anywhere; }
.team-slash-name small { display:block;color:var(--codex-pane-muted);font-size:11px;line-height:1.4; }
.team-slash-heading,.team-slash-list p { margin:0;padding:7px 10px;color:var(--codex-pane-muted);font-size:12px;line-height:1.4; }
</style>
