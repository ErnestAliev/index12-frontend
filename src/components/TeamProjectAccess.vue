<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { teamApi, teamError } from '@/stores/teamChatStore';
import TeamChatDialog from './TeamChatDialog.vue';
const props = defineProps({ member:{ type:Object, required:true }, save:{ type:Function, required:true } });
const emit = defineEmits(['close']);
const projects = ref([]), query = ref(''), loading = ref(true), busy = ref(false), error = ref('');
const all = ref(!Array.isArray(props.member.projectIds)), selected = ref([...(props.member.projectIds || [])]);
const visible = computed(() => [{ _id:'__none__', name:'Без проекта' }, ...projects.value].filter(row => row.name.toLocaleLowerCase('ru').includes(query.value.trim().toLocaleLowerCase('ru'))));
let active = true;
onBeforeUnmount(() => { active = false; });
async function load() {
  loading.value = true; error.value = '';
  try { const {data} = await teamApi.get('/task-options'); if (active) projects.value = data.projects; }
  catch(e) { if (active) error.value = teamError(e); }
  finally { if (active) loading.value = false; }
}
function toggle(id, checked) { selected.value = checked ? [...new Set([...selected.value,id])] : selected.value.filter(value => value !== id); }
async function submit() {
  if (busy.value) return;
  busy.value = true; error.value = '';
  try { if (await props.save(all.value ? null : selected.value)) emit('close'); else error.value = 'Не удалось сохранить доступ'; }
  catch(e) { error.value = teamError(e); }
  finally { busy.value = false; }
}
onMounted(load);
</script>
<template>
  <TeamChatDialog :title="`Проекты: ${member.name}`" :busy="busy" @close="emit('close')">
    <div class="project-access">
      <label><span>Все проекты</span><input v-model="all" type="checkbox" :disabled="busy" /></label>
      <input v-model="query" type="search" placeholder="Найти проект" aria-label="Найти проект" :disabled="busy" />
      <p v-if="loading" role="status">Загрузка…</p>
      <div v-else class="project-access-list">
        <label v-for="project in visible" :key="project._id"><span>{{ project.name }}</span><input type="checkbox" :checked="all || selected.includes(project._id)" :disabled="all || busy" @change="toggle(project._id,$event.target.checked)" /></label>
        <p v-if="!visible.length">Список пуст</p>
      </div>
      <p v-if="error" class="project-access-error" role="alert">{{ error }}</p>
      <button v-if="error && !projects.length" type="button" @click="load">Повторить</button>
      <button type="button" class="project-access-save" :disabled="busy || loading" @click="submit">{{ busy ? 'Сохранение…' : 'Сохранить' }}</button>
    </div>
  </TeamChatDialog>
</template>
<style scoped>
.project-access { display:flex;flex-direction:column;gap:10px;min-width:0; }
.project-access > input { box-sizing:border-box;width:100%;min-height:44px;padding:8px 10px;border:1px solid var(--codex-pane-border);border-radius:8px;background:var(--codex-pane-surface);color:var(--codex-pane-text);font:inherit;font-size:13px; }
.project-access-list { display:flex;flex-direction:column;max-height:45dvh;overflow-y:auto;overscroll-behavior:contain; }
label { display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:44px;padding:3px 4px;border-bottom:1px solid var(--codex-pane-border);font-size:13px;cursor:pointer; }
label span { min-width:0;overflow-wrap:anywhere; }
label input { flex:none;width:18px;height:18px;accent-color:var(--codex-pane-accent); }
p { margin:0;font-size:13px; }.project-access-error { color:var(--codex-pane-danger); }
.project-access-save { min-height:44px;padding:8px 12px;border:1px solid var(--codex-pane-border);border-radius:8px;background:var(--codex-pane-surface);color:var(--codex-pane-accent);font:inherit;font-size:13px;cursor:pointer; }
</style>
