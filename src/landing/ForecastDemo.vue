<script setup>
import { computed, ref } from 'vue'

const price = 480000
const wallets = [
  {
    name: 'BCC',
    icon: 'bank',
    balance: 1200000,
    entries: [
      { day: 15, name: 'Зарплата', value: -900000 },
      { day: 18, rent: true, name: 'Аренда офиса № 7', value: 750000 },
    ],
  },
  {
    name: 'Kaspi',
    icon: 'card',
    balance: 760000,
    entries: [{ day: 15, name: 'Коммунальные услуги', value: -210000 }],
  },
  { name: 'Касса', icon: 'cash', balance: 140000, entries: [] },
]
const date = ref(16)
const wallet = ref(0)
const delayed = ref(false)
const format = new Intl.NumberFormat('ru-RU')
function money(value) {
  return format.format(value).replace('-', '−') + ' ₸'
}
const options = computed(() =>
  wallets.map((w) => {
    const entries = w.entries.filter((item) => item.day <= date.value && !(item.rent && delayed.value))
    const after = entries.reduce((sum, item) => sum + item.value, w.balance) - price
    return { ...w, entries, after }
  }),
)
const selected = computed(() => options.value[wallet.value])
function chooseDate(day) {
  date.value = day
  delayed.value = false
}
function toggleDelay() {
  delayed.value = !delayed.value
  wallet.value = 0
}
</script>

<template>
  <section class="simulation" id="example" aria-label="Пример выбора кошелька для ремонта">
    <div class="request">
      <div class="request-name">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path
            d="M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16M2 21h20M8 7h2m4 0h2M8 11h2m4 0h2M10 21v-6h4v6"
          />
        </svg>
        <div>
          <small>Пример · Бизнес-центр</small>
          <h2>Ремонт лифта за {{ money(price) }}</h2>
        </div>
      </div>
      <div class="dates" role="group" aria-label="Дата ремонта">
        <span>Когда оплатить?</span>
        <div>
          <button
            v-for="d in [16, 19]"
            :key="d"
            :aria-pressed="date === d"
            @click="chooseDate(d)"
          >
            {{ d }} мая
          </button>
        </div>
      </div>
    </div>
    <div class="compare">
      <div class="choices" role="group" aria-label="Кошелёк для оплаты">
        <div class="wallet-head"><span>Кошелёк</span><span>Сейчас</span><span>После ремонта</span></div>
        <button
          v-for="(w, i) in options"
          :key="w.name"
          class="wallet"
          @click="wallet = i"
          :aria-pressed="wallet === i"
        >
          <span class="wallet-title">
            <svg aria-hidden="true" viewBox="0 0 24 24" :class="w.icon">
              <path v-if="i === 0" d="M2 9 12 3l10 6H2Zm3 3v6m5-6v6m4-6v6m5-6v6M2 21h20" />
              <path
                v-else-if="i === 1"
                d="M5 5h14q2 0 2 2v10q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M7 15h3"
              />
              <path v-else d="M3 7h18v13H3zM6 4h12m-9 9.5a3 3 0 1 0 6 0 3 3 0 1 0-6 0ZM6 13v1m12-1v1" />
            </svg>
            {{ w.name }}
          </span>
          <span>{{ money(w.balance) }}</span>
          <strong :key="date" :class="{ loss: w.after < 0 }">{{ money(w.after) }}</strong>
        </button>
        <button
          v-if="date === 19"
          class="late"
          role="switch"
          :aria-checked="delayed"
          @click="toggleDelay"
        >
          Арендатор задержал оплату
        </button>
      </div>
      <div class="estimate" aria-live="polite" aria-atomic="true">
        <div class="receipt" :key="wallet + '-' + date">
          <h3>{{ selected.name }} · {{ date }} мая</h3>
          <p>
            <span>Остаток сегодня</span><b>{{ money(selected.balance) }}</b>
          </p>
          <p v-for="item in selected.entries" :key="item.name">
            <span>{{ item.day }} мая · {{ item.name }}</span
            ><b>{{ item.value > 0 ? '+' : '' }}{{ money(item.value) }}</b>
          </p>
          <p>
            <span>{{ date }} мая · Ремонт лифта</span><b>{{ money(-price) }}</b>
          </p>
          <p class="result" :class="{ loss: selected.after < 0 }">
            <span>{{ selected.after < 0 ? 'Не хватит' : 'Останется' }}</span
            ><b>{{ money(Math.abs(selected.after)) }}</b>
          </p>
        </div>
      </div>
    </div>
    <div class="decision" aria-live="polite">
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 12h19m-7-7 7 7-7 7" /></svg>
      <span v-if="date === 16 && wallet === 0"
        >После зарплаты в BCC останется 300 000 ₸. Попробуйте оплатить из Kaspi или выберите 19 мая.
        Арендатор обещал заплатить 18-го.</span
      >
      <span v-else-if="wallet === 2"
        >В кассе не хватает денег. Посмотрите, сколько останется в Kaspi после оплаты коммунальных услуг
        и ремонта.</span
      >
      <span v-else-if="wallet === 1"
        >Можно оплатить из Kaspi уже 16 мая. После коммунальных услуг и ремонта останется 70 000 ₸.</span
      >
      <span v-else-if="delayed"
        >Без арендного платежа в BCC не хватит 180 000 ₸ даже 19 мая. Для ремонта в срок подойдёт
        Kaspi.</span
      >
      <span v-else
        >Если арендатор заплатит 18 мая, на следующий день вы сможете оплатить ремонт из BCC. После всех
        выплат останется 570 000 ₸.</span
      >
    </div>
  </section>
</template>

<style scoped>
.simulation {
  --positive: #007557;
  --negative: #bd3246;
  --pad: clamp(20px, 2.35vw, 36px);
  border-radius: 24px;
  background: #fff;
  box-shadow:
    0 25px 55px -25px #10285644,
    0 0 0 1px #18285112;
  text-align: left;
}
.simulation svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex: none;
}
.request,
.request-name,
.dates,
.dates div,
.wallet-title,
.receipt p,
.decision {
  display: flex;
  align-items: center;
}
.request {
  justify-content: space-between;
  gap: 18px;
  flex-wrap: wrap;
  padding: 22px var(--pad);
  border-bottom: 1px solid var(--line);
}
.request-name {
  gap: 15px;
}
.request-name svg {
  width: 48px;
  height: 48px;
  color: #2958d5;
  background: #eaf0ff;
  border-radius: 13px;
  padding: 11px;
}
.request-name small,
.wallet-head,
.dates > span {
  color: var(--muted);
  font-size: 14px;
  font-weight: 630;
}
.request-name h2 {
  font-size: clamp(21px, 1.7vw, 26px);
  letter-spacing: -0.035em;
  line-height: 1.32;
  font-weight: 765;
}
.dates {
  gap: 14px;
}
.dates div {
  border-radius: 13px;
  background: #eff2f8;
  padding: 4px;
  gap: 4px;
}
.dates button {
  font-size: 15px;
  font-weight: 700;
  min-height: 44px;
  border-radius: 10px;
  padding: 0 19px;
}
.dates [aria-pressed='true'] {
  background: var(--accent);
  color: white;
  box-shadow: 0 2px 6px #1226632e;
}
.compare {
  display: grid;
  grid-template-columns: 1.46fr 1fr;
  gap: var(--pad);
  padding: var(--pad);
}
.choices .late {
  display: flex;
  align-items: center;
  gap: 10px;
  justify-self: start;
  font-size: 14px;
  font-weight: 650;
  min-height: 44px;
}
.late::before {
  content: '';
  width: 38px;
  height: 22px;
  border-radius: 16px;
  background: radial-gradient(circle at 11px center, white 8px, transparent 9px) #7c8ca7;
}
.late[aria-checked='true']::before {
  background: radial-gradient(circle at 27px center, white 8px, transparent 9px) var(--accent);
}
.choices {
  display: grid;
  gap: 6px;
  align-content: start;
}
.wallet-head,
.wallet {
  display: grid;
  width: 100%;
  grid-template-columns: 1fr 1fr 1.1fr;
  align-items: center;
  padding: 0 16px;
  text-align: right;
}
.wallet-head {
  margin-bottom: 6px;
}
.wallet-head span:first-child {
  text-align: left;
}
.choices .wallet {
  border: 1.5px solid transparent;
  border-radius: 13px;
  min-height: 66px;
  font-size: clamp(15px, 1.31vw, 19px);
  letter-spacing: -0.025em;
  transition: background 0.18s;
}
.wallet[aria-pressed='true'] {
  border-color: #2a5bea;
  background: #f2f6ff;
}
.wallet-title {
  gap: 12px;
  font-weight: 750;
}
.wallet-title svg {
  width: 36px;
  height: 36px;
  padding: 8px;
  border-radius: 11px;
}
.bank {
  color: #00755c;
  background: #d7f7ec;
}
.card {
  color: #bf4136;
  background: #ffe4df;
}
.cash {
  color: #7b53ac;
  background: #f0e5ff;
}
.wallet strong,
.receipt .result {
  color: var(--positive);
  font-weight: 750;
}
.simulation .loss {
  color: var(--negative);
}
.estimate {
  background: #f5f7fb;
  border-radius: 16px;
  padding: 19px 23px;
  display: flex;
}
.receipt {
  display: flex;
  flex-direction: column;
  width: 100%;
  gap: 9px;
}
.receipt h3 {
  font-size: 18px;
  font-weight: 780;
  margin-bottom: 4px;
}
.receipt p {
  font-size: 15px;
  line-height: 1.38;
  justify-content: space-between;
  gap: 6px;
  color: #435270;
}
.receipt b {
  white-space: nowrap;
  font-weight: 700;
}
.receipt .result {
  border-top: 1px dashed #bec8df;
  padding-top: 10px;
  margin-top: auto;
  font-size: clamp(17px, 1.4vw, 21px);
}
.decision {
  gap: 16px;
  min-height: 84px;
  padding: 18px var(--pad);
  background: #eaf0ff;
  color: #173881;
  font-weight: 620;
  border-radius: 0 0 24px 24px;
}
.decision svg {
  width: 24px;
}
.receipt,
.wallet strong {
  animation: recalculate 0.35s ease-out;
}
@keyframes recalculate {
  from {
    opacity: 0.4;
    transform: translateY(5px);
  }
}
@media (hover: hover) {
  .wallet:hover,
  .dates button[aria-pressed='false']:hover {
    background: #eaf0ff;
  }
}
@media (max-width: 1060px) {
  .compare {
    grid-template-columns: 1.3fr 1fr;
    gap: 16px;
  }
  .wallet-head,
  .choices .wallet {
    padding: 0 10px;
  }
  .receipt p,
  .wallet-head {
    font-size: 13px;
  }
  .estimate {
    padding: 17px;
  }
}
@media (max-width: 880px) {
  .compare {
    grid-template-columns: 1fr;
  }
  .request {
    gap: 14px;
  }
  .dates {
    width: 100%;
    justify-content: space-between;
  }
  .receipt p {
    font-size: 15px;
  }
  .choices .wallet {
    min-height: 54px;
  }
  .receipt {
    gap: 8px;
  }
  .estimate {
    min-height: 210px;
  }
}
@media (max-width: 560px) {
  .simulation {
    --pad: 14px;
    border-radius: 19px;
  }
  .request {
    padding: 17px var(--pad) 13px;
  }
  .request-name svg {
    width: 36px;
    height: 36px;
    padding: 7px;
  }
  .request-name {
    gap: 10px;
  }
  .request-name h2 {
    font-size: clamp(16px, 4.48vw, 22px);
  }
  .dates button {
    padding: 0 12px;
    font-size: 14px;
  }
  .dates {
    gap: 5px;
  }
  .request-name small,
  .dates > span {
    font-size: 12px;
  }
  .compare {
    gap: 12px;
  }
  .wallet-head,
  .choices .wallet {
    grid-template-columns: 0.84fr 1fr 1.14fr;
    padding: 0 6px;
  }
  .wallet-head {
    font-size: clamp(10px, 2.75vw, 13px);
    margin-bottom: 2px;
  }
  .wallet-title {
    gap: 6px;
  }
  .wallet-title svg {
    width: 25px;
    height: 25px;
    border-radius: 8px;
    padding: 5px;
  }
  .choices .wallet {
    font-size: clamp(12px, 3.4vw, 16px);
    min-height: 49px;
  }
  .receipt p {
    font-size: clamp(12px, 3.4vw, 15px);
  }
  .estimate {
    padding: 14px;
    min-height: 190px;
  }
  .receipt .result {
    font-size: 17px;
  }
  .decision {
    font-size: 14px;
    align-items: flex-start;
    gap: 8px;
    border-radius: 0 0 19px 19px;
  }
  .decision svg {
    display: none;
  }
}
@media (max-width: 370px) {
  .wallet-title svg,
  .request-name svg {
    display: none;
  }
  .dates button {
    padding-inline: 8px;
  }
  .simulation {
    --pad: 11px;
  }
  .dates > span {
    max-width: 80px;
  }
}
</style>
