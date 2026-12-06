<script setup>
import { ref } from 'vue';
import { teamApi, teamError } from '@/stores/teamChatStore';
const props = defineProps({ type: String, sourceId: String, revision: Number, receipt: Object });
const emit = defineEmits(['updated']);
const busy = ref(false), error = ref('');
const date = value => value ? new Date(value).toLocaleString('ru-RU', { timeZone: 'Asia/Almaty', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
async function acknowledge() {
  if (busy.value || props.receipt?.acknowledged) return;
  const id = props.sourceId, revision = props.revision;
  busy.value = true; error.value = '';
  try {
    const { data } = await teamApi.post(`/attention/${props.type}/${props.sourceId}/acknowledge`, { revision: props.revision, visibilityConfirmed: true });
    if (props.sourceId === id && props.revision === revision) emit('updated', data.attentionReceipt);
  } catch (e) { error.value = teamError(e); }
  finally { busy.value = false; }
}
</script>
<template>
  <div v-if="receipt && (receipt.canAcknowledge || receipt.readers?.length || receipt.acknowledgements?.length)" class="attention-receipt" @pointerdown.stop @pointerup.stop @click.stop @keydown.stop>
    <button v-if="receipt.canAcknowledge" type="button" class="attention-ack" :disabled="busy || receipt.acknowledged" @click="acknowledge">{{ receipt.acknowledged ? '✓ Ознакомился' : busy ? 'Сохранение…' : 'Ознакомился' }}</button>
    <details v-if="receipt.readers?.length || receipt.acknowledgements?.length">
      <summary>Прочитали: {{ receipt.readers?.length || 0 }}<span v-if="receipt.acknowledgements?.length"> · Ознакомились: {{ receipt.acknowledgements.length }}</span></summary>
      <div v-for="person in receipt.readers" :key="'read:' + person.actorId" class="attention-person"><span>{{ person.name }} · прочитано</span><time>{{ date(person.at) }}</time></div>
      <div v-for="person in receipt.acknowledgements" :key="'ack:' + person.actorId" class="attention-person"><span>{{ person.name }} · ознакомился</span><time>{{ date(person.at) }}</time></div>
    </details>
    <span v-if="error" role="alert">{{ error }}</span>
  </div>
</template>
<style scoped>
.attention-receipt { display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin-top:6px;color:var(--codex-pane-muted,var(--color-text));font-size:11px;line-height:1.4; }
.attention-receipt .attention-ack { display:inline-flex;align-items:center;min-height:32px;margin:0;padding:4px 8px;border:1px solid var(--codex-pane-border,var(--color-border));border-radius:5px;background:transparent;color:var(--codex-pane-accent,var(--color-primary));font:inherit;font-size:12px;cursor:pointer; }
.attention-receipt .attention-ack:disabled { opacity:.7;cursor:default; }
.attention-receipt :is(button,summary):focus-visible { outline:2px solid var(--codex-pane-accent,var(--color-primary));outline-offset:2px; }
.attention-receipt :is(button,summary):focus:not(:focus-visible) { outline:none;box-shadow:none; }
.attention-receipt summary { min-height:28px;display:list-item;align-content:center;cursor:pointer; }
.attention-receipt details[open] { flex-basis:100%; }
.attention-person { display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;padding:3px 0; }
.attention-receipt [role="alert"] { color:var(--color-danger,#dd6666); }
@media(pointer:coarse) { .attention-receipt .attention-ack,.attention-receipt summary { min-height:44px; } }
</style>
