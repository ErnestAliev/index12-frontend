<script setup>
import ChatWindowFrame from "./ChatWindowFrame.vue";
import DesktopAssistant from "./DesktopAssistant.vue";
import { watch } from 'vue';
import { useMainStore } from '@/stores/mainStore';
import { useCodexInboxStore } from '@/stores/codexInboxStore';
import { chatTransferScope } from '@/utils/chatTransfer';
defineProps({
  open: Boolean,
  mobile: Boolean,
  apiBaseUrl: { type: String, required: true },
});
const emit = defineEmits(["close", "open"]);
const main = useMainStore(), inbox = useCodexInboxStore();
watch(() => chatTransferScope(main.user), scope => inbox.setScope(scope), { immediate:true });
watch(() => inbox.openVersion, () => {
  if (inbox.items.some(item => item.scope === chatTransferScope(main.user))) emit('open');
}, { immediate:true });
</script>
<template>
  <ChatWindowFrame :open="open" :mobile="mobile" @close="emit('close')"
    ><template #default="slot"
      ><DesktopAssistant
        :api-base-url="apiBaseUrl"
        :mobile="slot.mobile" /></template
  ></ChatWindowFrame>
</template>
