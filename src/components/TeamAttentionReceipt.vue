<script setup>
import { computed, ref, useId, watch } from 'vue';
import UiIcon from './UiIcon.vue';
import { teamApi, teamError } from '@/stores/teamChatStore';
const props = defineProps({ type: String, sourceId: String, revision: Number, receipt: Object });
const emit = defineEmits(['updated']);
const busy = ref(false), error = ref(''), expanded = ref(false);
const detailsId = useId();
const hasDetails = computed(() => !!(props.receipt?.readers?.length || props.receipt?.acknowledgements?.length));
const label = computed(() => `Прочитали: ${props.receipt?.readers?.length || 0}${props.receipt?.acknowledgements?.length ? ' · Ознакомились: ' + props.receipt.acknowledgements.length : ''}`);
watch(() => [props.sourceId, props.revision], () => { expanded.value = false; });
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
  <div v-if="receipt?.canAcknowledge || hasDetails || $slots.default || $slots.indicator" class="attention-receipt" @pointerdown.stop @pointerup.stop @click.stop @keydown.stop>
    <div class="attention-controls">
      <button v-if="receipt?.canAcknowledge" type="button" class="attention-ack" :disabled="busy || receipt.acknowledged" @click="acknowledge">{{ receipt.acknowledged ? '✓ Ознакомился' : busy ? 'Сохранение…' : 'Ознакомился' }}</button>
      <button v-if="hasDetails" type="button" class="attention-disclosure" :aria-expanded="expanded" :aria-controls="detailsId" :aria-label="label" :title="label" @click="expanded = !expanded">
        <slot name="indicator" /><span class="attention-label">{{ label }}</span><UiIcon :name="expanded ? 'chevron-up' : 'chevron-down'" />
      </button>
      <slot v-else name="indicator" />
      <slot name="actions" />
    </div>
    <span v-if="$slots.default" class="attention-stamp"><slot /></span>
    <div v-if="expanded && hasDetails" :id="detailsId" class="attention-people" role="region" aria-label="Сведения о прочтении" @keydown.esc.stop.prevent="expanded = false">
      <div v-for="person in receipt.readers" :key="'read:' + person.actorId" class="attention-person"><span>{{ person.name }} · прочитано</span><time :datetime="person.at">{{ date(person.at) }}</time></div>
      <div v-for="person in receipt.acknowledgements" :key="'ack:' + person.actorId" class="attention-person"><span>{{ person.name }} · ознакомился</span><time :datetime="person.at">{{ date(person.at) }}</time></div>
    </div>
    <span v-if="error" class="attention-error" role="alert">{{ error }}</span>
  </div>
</template>
<style scoped>
.attention-receipt { display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:8px;min-width:0;width:100%;margin-top:4px;color:var(--codex-pane-muted,var(--color-text));font-size:11px;line-height:1.4; }
.attention-controls { display:flex;align-items:center;gap:6px;min-width:0;min-height:18px; }
.attention-receipt .attention-ack,.attention-receipt .attention-disclosure { display:inline-flex;align-items:center;min-height:28px;min-width:0;max-width:100%;margin:0;padding:2px 0;border:0;background:transparent;color:inherit;font:inherit;font-size:11px;cursor:pointer;white-space:nowrap; }
.attention-receipt .attention-ack { flex:0 1 auto;color:var(--codex-pane-accent,var(--color-primary));overflow:hidden;text-overflow:ellipsis; }
.attention-receipt .attention-disclosure { flex:0 1 auto;gap:4px;text-align:left; }
.attention-label { min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
.attention-disclosure > .ui-icon { flex:none;width:12px;height:12px; }
.attention-stamp { display:inline-flex;align-items:center;gap:4px;min-height:18px;white-space:nowrap; }
.attention-receipt .attention-ack:disabled { opacity:.7;cursor:default; }
.attention-receipt button:focus-visible { outline:2px solid var(--codex-pane-accent,var(--color-primary));outline-offset:2px; }
.attention-receipt button:focus:not(:focus-visible) { outline:none;box-shadow:none; }
.attention-people { grid-column:1/-1;min-width:0;max-height:min(240px,40dvh);overflow:auto;overscroll-behavior:contain;padding:4px 0; }
.attention-person { display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;padding:3px 0; }
.attention-person > span { overflow-wrap:anywhere; }
.attention-person time { white-space:nowrap; }
.attention-error { grid-column:1/-1;color:var(--color-danger,#dd6666); }
@media(pointer:coarse) { .attention-receipt .attention-ack,.attention-receipt .attention-disclosure { min-height:44px; } }
</style>
