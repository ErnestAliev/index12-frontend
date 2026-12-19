<script setup>
import { computed, ref } from 'vue'

const payments = [
  ['На начало дня', 900000],
  ['Доставка', -120000],
  ['Выручка', 320000],
  ['Аренда', -480000],
  ['Оплата от клиента', 1800000],
  ['Зарплата', -800000],
  ['Продажи', 620000],
]
const late = ref(false)
const day = ref(6)
const money = (value) => new Intl.NumberFormat('ru-RU').format(value) + ' ₸'
const week = computed(() => {
  let balance = 0
  return payments.map(([name, amount], i) => {
    if (late.value && i === 4) {
      name = 'Оплата перенесена на 22 мая'
      amount = 0
    }
    balance += amount
    return { date: 15 + i, name, amount, balance, y: 140 - balance / 20000 }
  })
})
const current = computed(() => week.value[day.value])
const curve = computed(() =>
  week.value.reduce((path, point, i, list) => {
    if (!i) return 'M0 ' + point.y
    const mid = i * 100 - 50
    return (
      path + ' C' + mid + ' ' + list[i - 1].y + ' ' + mid + ' ' + point.y + ' ' + i * 100 + ' ' + point.y
    )
  }, ''),
)
function toggleDelay() {
  late.value = !late.value
  day.value = late.value ? 5 : 6
}
</script>

<template>
  <section class="forecast" aria-label="Интерактивный пример платёжного календаря">
    <div class="balance" aria-live="polite" aria-atomic="true">
      <span>Остаток на {{ current.date }} мая</span>
      <strong :class="{ out: current.balance < 0 }">{{ money(current.balance) }}</strong>
    </div>
    <span class="sample">Пример</span>
    <div class="plot">
      <svg viewBox="0 0 600 160" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="fill-week" x2="0" y2="1">
            <stop stop-color="#48edbc" stop-opacity=".43" />
            <stop offset="1" stop-color="#48edbc" stop-opacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 20H600 M0 60H600 M0 100H600" stroke="#ffffff20" stroke-dasharray="4 5" />
        <path d="M0 140H600" :stroke="late ? '#ff967f' : '#ffffff30'" />
        <g :key="String(late)" class="trace">
          <path :d="curve + ' V160H0Z'" fill="url(#fill-week)" />
          <path
            :d="curve"
            stroke="#58efc3"
            fill="none"
            stroke-width="3"
            vector-effect="non-scaling-stroke"
          />
        </g>
      </svg>
      <button
        v-for="(point, i) in week"
        :key="i"
        type="button"
        :aria-pressed="day === i"
        :aria-label="point.date + ' мая, ' + money(point.balance)"
        :style="{ '--x': (i * 100) / 6 + '%', '--fraction': point.y / 160 }"
        :class="{ negative: point.balance < 0 }"
        @click="day = i"
      >
        <span>{{ point.date }}</span>
      </button>
    </div>
    <div class="payment" aria-live="polite">
      <span v-if="current.amount" class="arrow" :class="{ out: current.amount < 0 }">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M18 6 6 18M6 6v12h12" />
        </svg>
      </span>
      {{ current.name }}
      <b v-if="current.amount" :class="{ out: current.amount < 0 }"
        >{{ current.amount > 0 && day ? '+' : '' }}{{ money(current.amount) }}</b
      >
    </div>
    <button class="delay" type="button" role="switch" :aria-checked="late" @click="toggleDelay">
      Клиент заплатит на 3 дня позже
      <span aria-hidden="true"></span>
    </button>
    <p aria-live="polite">
      {{ late ? '20 мая на зарплату не хватит 180 000 ₸' : 'По плану денег хватит на все платежи' }}
    </p>
  </section>
</template>

<style scoped>
.forecast {
  --mint: #65efc7;
  --pad: clamp(22px, 2.55vw, 38px);
  position: relative;
  color: white;
  background: radial-gradient(ellipse at 100% 0%, #1a5348, transparent 68%), #0c2827;
  padding: var(--pad);
  border-radius: 30px;
  box-shadow:
    0 28px 55px -28px #0d433f70,
    inset 0 1px 1px #fff3;
}
.balance {
  color: #b7ceca;
  font-size: 15px;
  font-weight: 550;
}
.balance strong {
  display: block;
  color: white;
  font-size: clamp(34px, 3.45vw, 52px);
  letter-spacing: -0.04em;
  line-height: 1.25;
  margin-top: 5px;
  font-weight: 650;
}
.sample {
  position: absolute;
  right: var(--pad);
  top: var(--pad);
  font-size: 13px;
  border: 1px solid #ffffff38;
  padding: 5px 12px;
  border-radius: 18px;
  color: #d4ece5;
}
.plot {
  position: relative;
  height: clamp(130px, 11.7vw, 178px);
  margin: 22px 14px 54px;
}
.plot svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.trace {
  animation: draw 0.72s ease-out;
}
@keyframes draw {
  from {
    clip-path: inset(-5% 100% -5% -5%);
  }
  to {
    clip-path: inset(-5% -5% -5% -5%);
  }
}
.plot button {
  position: absolute;
  left: var(--x);
  top: 0;
  width: 16.66%;
  height: calc(100% + 40px);
  transform: translateX(-50%);
  font-size: 14px;
  color: #bbd2ce;
}
.plot button::before {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  height: calc(100% - 40px);
  border-left: 1px dashed transparent;
}
.plot button[aria-pressed='true']::before {
  border-color: #fff6;
}
.plot button::after {
  content: '';
  position: absolute;
  top: calc((100% - 40px) * var(--fraction, 0));
  left: 50%;
  width: 9px;
  height: 9px;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  border: 2px solid var(--mint);
  background: #11312e;
  transition:
    top 0.35s,
    box-shadow 0.2s;
}
.plot .negative {
  --mint: #ff9c89;
}
.plot button[aria-pressed='true']::after,
.plot button:hover::after {
  background: var(--mint);
  box-shadow:
    0 0 0 6px #ffffff26,
    0 0 18px var(--mint);
  width: 12px;
  height: 12px;
}
.plot span {
  position: absolute;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  font-weight: 650;
}
.plot button[aria-pressed='true'] span {
  background: var(--mint);
  color: #092825;
}
.payment,
.delay {
  display: flex;
  align-items: center;
  gap: 11px;
  font-weight: 580;
  font-size: 16px;
}
.payment {
  min-height: 54px;
  padding-bottom: 18px;
  border-bottom: 1px solid #fff2;
}
.arrow {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  color: var(--mint);
  background: #65efc719;
  flex: none;
}
.payment b {
  margin-left: auto;
  color: var(--mint);
  white-space: nowrap;
  font-weight: 690;
}
.forecast .out {
  color: #ffad98;
}
.arrow.out {
  transform: rotate(180deg);
  background: #ffad981a;
}
.delay {
  justify-content: space-between;
  width: 100%;
  text-align: left;
  margin-top: 14px;
  min-height: 44px;
}
.delay span {
  display: block;
  background: #57706d;
  width: 46px;
  padding: 3px;
  flex: none;
  border-radius: 22px;
  transition: background 0.2s;
}
.delay span::after {
  display: block;
  content: '';
  width: 20px;
  height: 20px;
  background: white;
  border-radius: 50%;
  transition: transform 0.2s;
}
.delay[aria-checked='true'] span {
  background: #09ac86;
}
.delay[aria-checked='true'] span::after {
  transform: translateX(20px);
}
.forecast p {
  font-size: 14px;
  color: var(--mint);
  font-weight: 550;
}
.delay[aria-checked='true'] + p {
  color: #ffad98;
}
@media (max-width: 540px) {
  .forecast {
    border-radius: 22px;
    --pad: clamp(16px, 5vw, 24px);
  }
  .sample {
    font-size: 11px;
    padding: 3px 8px;
  }
  .balance {
    font-size: 13px;
  }
  .plot {
    height: 112px;
    margin: 14px 10px 48px;
  }
  .plot button {
    font-size: 12px;
  }
  .plot span {
    width: 28px;
    height: 28px;
  }
  .payment,
  .delay {
    font-size: clamp(13px, 3.6vw, 15px);
    gap: 7px;
  }
  .payment {
    padding-bottom: 12px;
    min-height: 44px;
  }
  .arrow {
    width: 26px;
    height: 26px;
  }
  .delay {
    margin-top: 6px;
  }
  .forecast p {
    font-size: 12px;
  }
}
</style>
