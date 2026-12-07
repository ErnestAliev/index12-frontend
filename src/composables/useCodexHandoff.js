import { computed } from 'vue';
import { useMainStore } from '@/stores/mainStore';
import { useTeamChatStore } from '@/stores/teamChatStore';
import { useCodexInboxStore } from '@/stores/codexInboxStore';
import { chatTransferScope } from '@/utils/chatTransfer';

export function useCodexHandoff() {
  const main = useMainStore(), chat = useTeamChatStore(), inbox = useCodexInboxStore();
  const available = computed(() => chat.me?.owner === true && chat.me.status === 'active' &&
    String(chat.me.workspaceId) === String(main.user?.currentWorkspaceId) &&
    chat.me.actorId === `owner:${main.user?._id || main.user?.id}`);
  function enqueue(kind, sourceId, label) {
    if (!available.value || !sourceId) throw Error('Сеанс изменился. Откройте объект заново');
    inbox.add({ kind, sourceId, label:String(label || '').slice(0,120), scope:chatTransferScope(main.user), workspaceId:chat.me.workspaceId });
  }
  return {
    available,
    task: task => enqueue('task', task._id, task.description || 'Задача'),
    message: message => enqueue('message', message._id, message.text || 'Сообщение'),
    file: file => enqueue('file', file.fileId, file.name || 'Файл'),
  };
}
