<script setup>
import { ref, watch } from 'vue';
import { useTeamChatStore } from '@/stores/teamChatStore';
import TeamFileLibrary from './TeamFileLibrary.vue';
const emit = defineEmits(['uploading']);
const props = defineProps({ party: Object, workspaceId: String });
const chat = useTeamChatStore();
const ready = ref(false), error = ref('');
watch(() => props.workspaceId, async id => {
  ready.value = false; error.value = '';
  if (chat.me?.workspaceId !== id || chat.me?.status !== 'active') await chat.start(id);
  ready.value = chat.me?.workspaceId === id && chat.me?.status === 'active';
  if (!ready.value) error.value = chat.error || 'Рабочий чат недоступен';
}, { immediate: true });
</script>
<template>
  <div class="party-files codex-chat-window">
    <TeamFileLibrary v-if="ready" :key="party.kind + party.id" embedded :party="party" @uploading="emit('uploading', $event)" />
    <p v-else :role="error ? 'alert' : 'status'">{{ error || 'Загрузка…' }}</p>
  </div>
</template>
<style scoped>
.party-files { position:relative;display:flex;flex:1;min-height:0;min-width:0;overflow:hidden;--codex-pane-bg:var(--color-background);--codex-pane-surface:var(--color-background-soft);--codex-pane-surface-soft:var(--color-background-mute,var(--color-background-soft));--codex-pane-border:var(--color-border);--codex-pane-text:var(--color-text);--codex-pane-muted:var(--color-text-soft,var(--color-text));--codex-pane-accent:var(--color-primary);--codex-pane-link:var(--color-primary); }
.party-files > p { margin:auto;padding:16px;font-size:13px; }
</style>
