<script setup>
import { ref, watch, onBeforeUnmount, defineAsyncComponent } from 'vue';
import { teamApi, teamError, useTeamChatStore } from '@/stores/teamChatStore';
import { fileDate } from '@/utils/fileLibrary';
import UiIcon from './UiIcon.vue';
const TeamTaskPanel = defineAsyncComponent(() => import('./TeamTaskPanel.vue'));
const TeamChatConversation = defineAsyncComponent(() => import('./TeamChatConversation.vue'));
const props = defineProps({ party: Object, source: Object });
const emit = defineEmits(['close']);
const chat = useTeamChatStore();
const tasks = ref([]), messages = ref([]), selected = ref(null), error = ref(''), loading = ref(false), nextOffset = ref(null);
let generation = 0, controller;
async function load(append = false) {
  const ticket = ++generation;
  controller?.abort(); controller = new AbortController(); loading.value = true; error.value = '';
  try {
    const { data } = await teamApi.get('/files/library/related', { params: { partyKind: props.party.kind, partyId: props.party.id, offset: append ? nextOffset.value : 0 }, signal: controller.signal });
    if (ticket !== generation) return;
    tasks.value = data.tasks; messages.value = append ? [...new Map([...messages.value, ...data.messages].map(row => [row._id, row])).values()] : data.messages; nextOffset.value = data.nextOffset;
  } catch (e) { if (ticket === generation && e.code !== 'ERR_CANCELED') error.value = teamError(e); }
  finally { if (ticket === generation) loading.value = false; }
}
async function open(source) {
  const ticket = generation;
  error.value = '';
  if (source.taskId) {
    try {
      const { data } = await teamApi.get('/tasks/' + source.taskId);
      if (ticket !== generation) return;
      const at = chat.state.tasks.findIndex(task => task._id === data.task._id);
      if (at < 0) chat.state.tasks.push(data.task); else chat.state.tasks[at] = data.task;
    } catch (e) { if (ticket === generation) error.value = teamError(e); return; }
  }
  selected.value = source;
}
watch(() => [props.party.kind, props.party.id, props.source], async () => {
  selected.value = null; await load();
  if (props.source?.kind !== 'overview') await open(props.source);
}, { immediate: true });
watch(selected, value => { if (!value && !loading.value) void load(); });
watch(() => chat.state, () => { if (!selected.value && !loading.value) void load(); });
onBeforeUnmount(() => { ++generation; controller?.abort(); });
</script>
<template>
  <aside class="party-context" aria-label="Задачи и переписка контрагента">
    <header><button v-if="selected" type="button" aria-label="Назад к связям" @click="selected = null"><UiIcon name="back" /></button><strong>{{ selected?.taskId ? 'Задача' : selected ? 'Обсуждение' : 'Задачи и чат' }}</strong><button type="button" aria-label="Закрыть связанные записи" @click="emit('close')"><UiIcon name="close" /></button></header>
    <p v-if="error" role="alert">{{ error }} <button type="button" @click="load()">Повторить</button></p>
    <div v-if="selected" class="party-context-content">
      <TeamTaskPanel v-if="selected.taskId" :key="selected.taskId" :task-id="selected.taskId" embedded-context @navigate-task="open({ kind:'task', taskId:$event })" :target-message-id="selected.kind === 'message' ? selected.messageId : undefined" @close="selected = null" />
      <TeamChatConversation v-else :key="selected.messageId" :target-message-id="selected.messageId" :party="party" />
    </div>
    <div v-else class="party-context-list">
      <button type="button" :disabled="loading" @click="load()"><UiIcon name="refresh" />Обновить</button>
      <h3>Задачи · {{ tasks.length }}</h3>
      <button v-for="task in tasks" :key="task._id" type="button" class="related-record" @click="open({ kind:'task', taskId:task._id })"><span class="related-status">{{ ({ open:'Новая', progress:'В процессе', delayed:'Не успеваю', done:'Готово' })[task.status] }}</span><span>{{ task.description }}</span><small>{{ task.creatorName }} · {{ fileDate(task.createdAt) }}</small></button>
      <h3>Переписка</h3>
      <button v-for="row in messages" :key="row._id" type="button" class="related-record" @click="open({ kind:'message', taskId:row.taskId, messageId:row._id })"><small>{{ row.authorName }} · {{ fileDate(row.createdAt) }}{{ row.taskId ? ' · В задаче' : ' · Общий чат' }}</small><span>{{ row.text || row.attachments?.map(file => file.name).join(', ') }}</span></button>
      <p v-if="loading" role="status">Загрузка…</p>
      <p v-else-if="!tasks.length && !messages.length">Связанных записей нет</p>
      <button v-if="nextOffset !== null" type="button" :disabled="loading" @click="load(true)">Показать ещё</button>
    </div>
  </aside>
</template>
<style scoped>
.party-context { display:flex;flex-direction:column;min-width:0;min-height:0;height:100%;overflow:hidden;background:var(--codex-pane-bg);color:var(--codex-pane-text); }
.party-context > header { display:flex;align-items:center;gap:8px;flex:none;min-height:44px;padding:4px 8px;border-bottom:1px solid var(--codex-pane-border); }
.party-context header strong { flex:1;font-size:13px;font-weight:500; }
.party-context button { font:inherit;color:inherit;border:0;background:transparent;cursor:pointer;padding:8px;min-height:44px;text-align:left; }
.party-context button:focus-visible { outline:2px solid var(--codex-pane-accent);outline-offset:-2px; }
.party-context-content { position:relative;display:flex;flex:1;min-height:0;overflow:hidden; }
.party-context-content > :deep(.team-chat-conversation) { flex:1;min-width:0; }
.party-context-list { flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:8px; }
.party-context h3 { font-size:13px;font-weight:500;margin:12px 0 6px; }
.party-context .related-record { display:flex;flex-direction:column;gap:6px;width:100%;margin-bottom:6px;border:1px solid var(--codex-pane-border);border-radius:6px;font-size:13px;overflow-wrap:anywhere;white-space:pre-wrap; }
.related-record small,.related-status { color:var(--codex-pane-muted);font-size:11px; }
.party-context p { margin:8px;font-size:13px; }
@media(max-width:700px) { .party-context { position:absolute;inset:0;z-index:3; } }
</style>
