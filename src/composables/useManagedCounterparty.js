import { computed, ref, watch } from 'vue';
const idOf = value => String(value?._id || value || '');
// Linked income/expense pairs use wallet IDs, never a wallet owner's identity.
export function useManagedCounterparty({ store, selected, accountId, operation, canChoose, canAccess, direction }) {
  const peerAccountId = ref(null);
  const isManaged = computed(() => (selected.value || '').startsWith('wallet_'));
  const available = computed(() => store.accounts.filter(wallet => canAccess(wallet._id) && idOf(wallet) !== idOf(accountId.value)));
  const ownOptions = computed(() => !canChoose() ? [] : available.value.map(wallet => ({ value:'wallet_' + wallet._id, label:wallet.name })));
  const peerOptions = computed(() => available.value.map(wallet => ({ value:wallet._id, label:wallet.name })));
  watch([selected, peerOptions], () => {
    const id = isManaged.value ? selected.value.slice(7) : null;
    peerAccountId.value = peerOptions.value.some(option => option.value === id) ? id : null;
  });
  watch(peerAccountId, id => { if (isManaged.value && id) selected.value = 'wallet_' + id; });
  function restore(op) {
    if (!op.purchaseGroupId) return;
    const peer = idOf(direction === 'expense' ? op.toAccountId : op.fromAccountId);
    selected.value = peer ? 'wallet_' + peer : null;
    peerAccountId.value = peer || null;
  }
  function validate() {
    if (operation()?.purchaseGroupId && !isManaged.value) return 'Выберите второй кошелёк связанной операции.';
    if (isManaged.value && !peerOptions.value.some(option => option.value === peerAccountId.value)) return 'Выберите доступный второй кошелёк.';
    return null;
  }
  return { isManaged, ownOptions, peerAccountId, peerOptions, restore, validate };
}
