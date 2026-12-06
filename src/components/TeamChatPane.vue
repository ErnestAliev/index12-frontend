<script setup>
import { computed, ref, watch, onMounted, onBeforeUnmount } from "vue";
import TeamChatSearchBar from "./TeamChatSearchBar.vue";
import { useTeamChatSearchStore } from "@/stores/teamChatSearchStore";
const search = useTeamChatSearchStore(),
  searchBar = ref(null);
let clearSearchFocus;
import { useTeamChatStore } from "@/stores/teamChatStore";
import TeamChatConversation from "./TeamChatConversation.vue";
import TeamTaskPanel from "./TeamTaskPanel.vue";
import TeamChatAccess from "./TeamChatAccess.vue";
import TeamChatMcp from "./TeamChatMcp.vue";
import TeamAppUpdate from "./TeamAppUpdate.vue";
import TeamFileLibrary from './TeamFileLibrary.vue';
import TeamOperations from './TeamOperations.vue';
defineProps({ mobile: Boolean });
const chat = useTeamChatStore();
watch(() => JSON.stringify(chat.me?.projectIds ?? null), () => search.close(false));
const panelExists = computed(
  () =>
    chat.creatingTask ||
    chat.requestedTaskId ||
    chat.taskNotifications ||
    chat.tab === "tasks",
);
const panelOpen = computed(() => ['messages', 'tasks'].includes(chat.tab) && panelExists.value);
function startTask(parentTaskId = null) {
  chat.creatingTaskParentId = parentTaskId;
  chat.creatingTask = true;
  chat.requestedTaskId = null;
}
function closePanel() {
  const parentTaskId = chat.creatingTask
    ? chat.creatingTaskParentId
    : chat.state.tasks.find((t) => t._id === chat.requestedTaskId)
        ?.parentTaskId;
  chat.creatingTask = false;
  chat.creatingTaskParentId = null;
  chat.requestedTaskId = parentTaskId || null;
  chat.requestedTaskMessageId = null;
  chat.taskNotifications = false;
}
function createdTask(task) {
  chat.creatingTask = false;
  chat.creatingTaskParentId = null;
  chat.requestedTaskMessageId = null;
  chat.requestedTaskId = task.parentTaskId || null;
}
onMounted(() => {
  clearSearchFocus = search.registerFocus(() => searchBar.value?.focus());
});
onBeforeUnmount(() => {
  clearSearchFocus?.();
});
</script>
<template>
  <div
    class="team-pane team-workspace"
    :class="{ 'team-searching': search.open }"
    style="position: relative"
  >
    <TeamChatConversation
      :key="'conversation:' + JSON.stringify(chat.me?.projectIds ?? null)"
      v-if="
        chat.me?.status === 'active' &&
        chat.me?.permissions?.access?.chat !== false
      "
      v-show="!panelOpen && chat.tab === 'messages'"
      :mobile="mobile"
      :active="!panelOpen && chat.tab === 'messages'"
      :target-message-id="chat.requestedMessageId"
      @new="startTask"
    />
    <TeamTaskPanel
      :key="'tasks:' + JSON.stringify(chat.me?.projectIds ?? null)"
      v-if="panelExists"
      v-show="panelOpen"
      :inert="!panelOpen"
      :thread-active="panelOpen"
      :mobile="mobile"
      :creating="chat.creatingTask"
      :parent-task-id="chat.creatingTaskParentId"
      :task-id="chat.requestedTaskId"
      :notifications="chat.taskNotifications"
      @close="closePanel"
      @created="createdTask"
      @new="startTask"
    />
    <TeamOperations v-if="chat.tab === 'operations' && chat.me?.status === 'active' && chat.me?.permissions?.access?.chat !== false" :key="'operations:' + JSON.stringify(chat.me?.projectIds ?? null)" />
    <TeamFileLibrary v-if="chat.tab === 'files' && chat.me?.status === 'active'" :key="'files:' + JSON.stringify(chat.me?.projectIds ?? null)" embedded />
    <div
      v-if="chat.tab === 'members' && chat.isOwner && !panelOpen"
      class="team-scroll"
    >
      <TeamChatAccess />
    </div>
    <TeamChatSearchBar ref="searchBar" />
    <div v-if="chat.tab === 'updates'" class="team-scroll">
      <TeamAppUpdate />
    </div>
    <div
      v-if="chat.tab === 'mcp' && !chat.isOwner && !panelOpen"
      class="team-scroll"
    >
      <TeamChatMcp />
    </div>
  </div>
</template>
<style scoped src="./teamChat.css"></style>

<style scoped>
.team-searching :deep(.task-panel) {
  position: relative;
  inset: auto;
  flex: 1;
}
</style>
