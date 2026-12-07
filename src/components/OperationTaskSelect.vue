<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { teamApi, teamError, useTeamChatStore } from '@/stores/teamChatStore';
import { useOperationStore } from '@/composables/useOperationStore';
import BaseSelect from './BaseSelect.vue';
const props = defineProps({ modelValue:{ type:String, default:undefined }, operation:Object, currentTask:{ type:Object, default:undefined }, disabled:Boolean });
const emit = defineEmits(['update:modelValue']);
const store = useOperationStore(), chat = useTeamChatStore();
const rows = ref([]), linked = ref(null), loading = ref(false), error = ref('');
const workspaceId = computed(() => String(store.user?.currentWorkspaceId || chat.me?.workspaceId || ''));
const options = computed(() => {
  const tasks = [...rows.value];
  if (props.modelValue && !tasks.some(task => task._id === props.modelValue)) tasks.unshift({ _id:props.modelValue, description:linked.value?._id === props.modelValue ? linked.value.description : 'Задача недоступна' });
  return [{ value:null, label:'Без задачи' }, ...tasks.map(task => ({ value:task._id, label:task.description || 'Задача' }))];
});
let generation = 0;
async function load() {
  const ticket = ++generation;
  loading.value = true; error.value = ''; linked.value = props.currentTask || null;
  if (props.disabled && props.currentTask !== undefined) { rows.value = props.currentTask ? [props.currentTask] : []; loading.value = false; return; }
  const id = props.operation?._id;
  const existing = /^[a-f\d]{24}$/i.test(id || '');
  const config = { headers:{ 'x-index12-workspace-id':workspaceId.value } };
  const [tasks, binding] = await Promise.allSettled([
    teamApi.get('/tasks',config),
    existing && props.currentTask === undefined ? teamApi.get(`/finance/operations/${id}/operation`,config) : Promise.resolve({ data:{ task:props.currentTask || null } }),
  ]);
  if (ticket !== generation) return;
  if (tasks.status === 'fulfilled') rows.value = tasks.value.data.tasks;
  else error.value = teamError(tasks.reason);
  if (binding.status === 'fulfilled') {
    linked.value = binding.value.data.task;
    if (props.modelValue === undefined) emit('update:modelValue', linked.value?._id || props.operation?.taskId || null);
  } else if (!error.value) error.value = teamError(binding.reason);
  loading.value = false;
}
watch([workspaceId, () => props.operation?._id], load, { immediate:true });
onBeforeUnmount(() => { ++generation; });
</script>
<template>
  <div class="input-spacing operation-task-field">
    <BaseSelect :model-value="modelValue || null" :options="options" searchable hide-selected-label label="Задача" :placeholder="loading ? 'Загрузка задач…' : 'Выбрать задачу'" :disabled="disabled || loading" @update:model-value="emit('update:modelValue',$event)" />
    <p v-if="error" class="operation-task-error" role="alert">{{ error }} <button type="button" :disabled="loading" @click="load">Повторить</button></p>
  </div>
</template>
<style scoped>
.operation-task-error { margin:4px 0 0;color:var(--color-danger);font-size:12px; }
.operation-task-error button { padding:2px 4px;border:0;background:transparent;color:inherit;font:inherit;cursor:pointer; }
</style>
