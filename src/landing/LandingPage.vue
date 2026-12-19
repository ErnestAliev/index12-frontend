<script setup>
import { onMounted } from 'vue'
import ForecastDemo from './ForecastDemo.vue'
import { measureLanding, measureLoginClick } from './measurement'
import '@fontsource-variable/manrope'
import '../assets/styles/safe-area.css'
import './landing.css'

const props = defineProps({ login: String, devLogin: String, measure: Boolean, loginFailed: Boolean })
onMounted(() => {
  document.title = 'INDEX12 — платёжный календарь и финансы бизнеса'
  document.querySelector('meta[name="theme-color"]').content = '#f7faf8'
  document.querySelector('meta[name="viewport"]').content =
    'width=device-width, initial-scale=1, viewport-fit=cover'
  if (props.measure) measureLanding()
})

const questions = [
  [
    'Нужно ли подключать банк?',
    'Нет. Можно начать с текущих остатков и вручную внести ожидаемые поступления и расходы.',
  ],
  [
    'Как INDEX12 рассчитывает прогноз?',
    'К остатку на счетах система прибавляет запланированные поступления и вычитает расходы по датам. Если клиент переносит оплату, измените дату операции. Остатки на следующие дни пересчитаются.',
  ],
  [
    'Можно вести несколько компаний?',
    'Да. Привяжите счета к компаниям и отмечайте, к какому проекту относится каждая операция. Так вы сможете отдельно посмотреть расходы компании или проекта.',
  ],
  [
    'Что увидят сотрудники?',
    'Пригласите сотрудника и назначьте ему роль. Например, менеджеру можно открыть только те счета, с которыми он работает.',
  ],
  [
    'Как зарегистрироваться?',
    'Нажмите «Войти через Google» и выберите свой аккаунт. При первом входе INDEX12 создаст профиль. Используйте тот же аккаунт на компьютере и телефоне.',
  ],
]
</script>

<template>
  <div class="landing" id="top">
    <svg class="symbols" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <symbol id="google" viewBox="0 0 24 24">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.74 3.27-8.09Z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.04-3.71 1.04-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.09a6.61 6.61 0 0 1 0-4.18V7.07H2.15a11 11 0 0 0 0 9.86l3.69-2.84Z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.54 10.54 0 0 0 12 1a11 11 0 0 0-9.85 6.07l3.69 2.84C6.71 7.31 9.14 5.38 12 5.38Z"
        />
      </symbol>
    </svg>
    <header>
      <div class="wrap bar">
        <a href="#top" class="brand" aria-label="INDEX12, наверх">
          <svg viewBox="0 0 36 32" width="36" height="32" fill="currentColor" aria-hidden="true">
            <path d="M0 30 4 16h8L8 30zM11 30 17 9h8l-6 21zM22 30 30 2h6l-8 28z" /></svg
          >INDEX12
        </a>
        <nav aria-label="Разделы страницы">
          <a href="#features">Возможности</a>
          <a href="#start">С чего начать</a>
          <a href="#questions">Вопросы</a>
        </nav>
        <a class="sign compact" :href="login" @click="measureLoginClick" aria-label="Войти через Google">
          <svg aria-hidden="true"><use href="#google" /></svg>Войти
        </a>
      </div>
    </header>
    <main>
      <div class="intro">
        <div class="wrap hero">
          <div class="pitch">
            <h1>Хватит ли денег<br />на все платежи?</h1>
            <p>
              Соберите счета бизнеса в INDEX12. Платёжный календарь покажет, сколько денег останется
              после зарплаты, аренды и закупок.
            </p>
            <div v-if="loginFailed" role="alert">Вход через Google не завершён. Попробуйте ещё раз.</div>
            <div class="actions">
              <a class="sign google-login-button" :href="login" @click="measureLoginClick">
                <svg aria-hidden="true"><use href="#google" /></svg>Войти через Google
              </a>
              <a href="#features" class="more">Как это работает <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          <ForecastDemo />
        </div>
      </div>

      <section class="wrap features block" id="features">
        <h2>От общего остатка до каждой операции</h2>
        <div class="columns">
          <article>
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path d="M26 11V5L6 9a3 3 0 0 0-2 3v12q0 3 3 3h21V12H5M28 17h-6a3 3 0 0 0 0 6h6" />
              <circle cx="22" cy="20" r=".6" />
            </svg>
            <h3>Счета и кассы</h3>
            <p>
              Посмотрите, сколько денег в банке и наличными. При переводе между своими счетами общий
              остаток не меняется.
            </p>
          </article>
          <article>
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path d="m3 11 13-7 13 7-13 7zM3 16l13 7 13-7M3 21l13 7 13-7" />
            </svg>
            <h3>Компании и проекты</h3>
            <p>
              Выберите проект и проверьте, сколько уже заплатил заказчик и какая часть денег ушла
              подрядчикам.
            </p>
          </article>
          <article>
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path d="M4 27V9q0-4 4-4h16q4 0 4 4v10q0 4-4 4H10zM11 14l3 3 7-7" />
            </svg>
            <h3>Задачи и согласования</h3>
            <p>
              Поручите сотруднику проверить счёт и согласуйте оплату в чате. Переписка и файлы останутся
              рядом с задачей.
            </p>
          </article>
        </div>
      </section>
      <section class="start block" id="start">
        <div class="wrap halves">
          <div>
            <h2>Составьте план <br />на неделю</h2>
            <a class="sign" :href="login" @click="measureLoginClick">
              <svg aria-hidden="true"><use href="#google" /></svg>Войти через Google
            </a>
          </div>
          <ol>
            <li>
              <h3>Укажите остатки на счетах</h3>
              <p>Для первого прогноза достаточно знать, сколько денег есть сегодня.</p>
            </li>
            <li>
              <h3>Отметьте даты платежей</h3>
              <p>Внесите ближайшие расходы и суммы, которые должны поступить от клиентов.</p>
            </li>
            <li>
              <h3>Проверьте остаток по дням</h3>
              <p>
                Если денег на выбранную дату мало, вы успеете договориться о переносе платежа или
                запросить аванс.
              </p>
            </li>
          </ol>
        </div>
      </section>
      <section class="wrap block halves" id="questions">
        <h2>Частые вопросы</h2>
        <div>
          <details v-for="[question, answer] in questions" :key="question">
            <summary>{{ question }}</summary>
            <p>{{ answer }}</p>
          </details>
        </div>
      </section>
    </main>
    <footer>
      <div class="wrap">
        <h2>Сколько останется к концу недели?</h2>
        <a class="sign" :href="login" @click="measureLoginClick">
          <svg aria-hidden="true"><use href="#google" /></svg>Войти через Google
        </a>
        <div class="foot">
          <a href="#top">INDEX12 ↑</a>
          <a v-if="devLogin" :href="devLogin">Тестовый вход (Localhost)</a>
          <a href="#questions">Частые вопросы</a>
        </div>
      </div>
    </footer>
  </div>
</template>
