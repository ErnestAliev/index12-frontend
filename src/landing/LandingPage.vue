<script setup>
import { onMounted, ref } from 'vue'
import ForecastDemo from './ForecastDemo.vue'
import { measureLanding, measureLoginClick } from './measurement'
import '@fontsource-variable/manrope'
import '../assets/styles/safe-area.css'
import './landing.css'

const props = defineProps({ login: String, devLogin: String, measure: Boolean, loginFailed: Boolean })
onMounted(() => {
  document.title = 'INDEX12 — остатки по кошелькам и планирование платежей'
  document.querySelector('meta[name="theme-color"]').content = '#122756'
  document.querySelector('meta[name="viewport"]').content =
    'width=device-width, initial-scale=1, viewport-fit=cover'
  if (props.measure) measureLanding()
})

const promptIndex = ref(0)
const prompts = [
  [
    'Сверить выписку',
    'Сверь выписку BCC за май с операциями в кошельке BCC в INDEX12. Покажи платежи, которых нет в журнале, возможные дубли и расхождения по суммам. Ничего не меняй.',
  ],
  [
    'Проверить покупку',
    'Сравни оплату ремонта на 480 000 ₸ из BCC и Kaspi 16 и 19 мая. Учти зарплату и коммунальные услуги. Что изменится, если арендатор задержит оплату на неделю?',
  ],
  [
    'Разобрать чат',
    'Посмотри новые сообщения по бизнес-центру. Какие счета ждут моего решения? По ремонту лифта поставь инженеру задачу получить акт до 21 мая и ответь ему в чате.',
  ],
]
const questions = [
  [
    'Что такое кошелёк?',
    'Это отдельный остаток денег в INDEX12. Создайте кошелёк для каждого банковского счёта и кассы. Для резерва на ремонт можно завести отдельный кошелёк и отразить перевод в него. Реальные деньги при этом остаются в банке.',
  ],
  [
    'Нужно ли сразу подключать банк или 1С?',
    'Начать можно вручную. Укажите, сколько денег сейчас в каждом кошельке, внесите ближайшие поступления и расходы. Прогноз строится по вашим записям. Если оплата задерживается, перенесите её на новую дату.',
  ],
  [
    'Увидит ли сотрудник остатки на всех счетах?',
    'Вы можете пригласить сотрудника только в рабочий чат. Доступ к кошелькам, проектам и данным 1С настраивается отдельно. Например, кассиру можно открыть кассу, оставив банковские счета закрытыми.',
  ],
  [
    'Кто обрабатывает мои данные?',
    'Для хранения данных используем MongoDB. Рабочие операции и переписку не используем для рекламы. Вход выполняется через Google. При работе с ChatGPT или 1С учитывайте, какие данные вы передаёте этим сервисам и какие права выдаёте при подключении.',
  ],
  [
    'Попадают ли суммы платежей в рекламную статистику?',
    'Нет. В кабинете рекламный пиксель не загружается. Остатки, операции и переписку мы не отправляем в рекламные события.',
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
          <a href="#example">Кошельки</a>
          <a href="#rent">Арендный бизнес</a>
          <a href="#ai">ChatGPT</a>
          <a href="#author">Об авторе</a>
        </nav>
        <a class="sign compact" :href="login" @click="measureLoginClick" aria-label="Войти через Google">
          <svg aria-hidden="true"><use href="#google" /></svg>Войти
        </a>
      </div>
    </header>
    <main>
      <div class="intro">
        <svg class="waves" viewBox="0 0 1440 520" preserveAspectRatio="none" aria-hidden="true">
          <path
            v-for="i in 18"
            :key="i"
            :transform="'translate(0 ' + i * 8 + ')'"
            d="M-40 116 C120 116 105 369 390 369 S900 457 1130 245 S1320 168 1500 49"
          />
        </svg>
        <div class="wrap">
          <div class="pitch">
            <h1>С какого счёта платить<br />и сколько останется?</h1>
            <p>
              В INDEX12 у каждого счёта и кассы свой кошелёк. Перед согласованием покупки сравните,
              сколько денег в каждом из них сегодня и сколько останется после всех платежей.
            </p>
            <div v-if="loginFailed" role="alert">Вход через Google не завершён. Попробуйте ещё раз.</div>
            <div class="actions">
              <a class="sign google-login-button" :href="login" @click="measureLoginClick">
                <svg aria-hidden="true"><use href="#google" /></svg>Войти через Google
              </a>
              <a href="#example" class="more"
                >Попробовать на примере <span aria-hidden="true">↓</span></a
              >
            </div>
          </div>
          <ForecastDemo />
        </div>
      </div>
      <section class="wrap story" id="rent">
        <div class="lead">
          <h2>Как управлять деньгами арендного бизнеса</h2>
          <p>
            Инженер прислал счёт за ремонт. Арендатор обещал заплатить 18 мая. Собственник хочет знать,
            можно ли начинать работы уже сейчас.
          </p>
          <a class="sign" :href="login" @click="measureLoginClick"
            ><svg aria-hidden="true"><use href="#google" /></svg>Войти через Google</a
          >
        </div>
        <ol>
          <li>
            <h3>Соберите платежи по объекту</h3>
            <p>
              Создайте проект для бизнес-центра. Внесите арендную плату по каждому договору, укажите дату
              и кошелёк для поступления. Прикрепите договор к задаче по арендатору.
            </p>
          </li>
          <li>
            <h3>Получите счёт в рабочем чате</h3>
            <p>
              Инженеру достаточно доступа к чату. Он прикладывает счёт к задаче и запрашивает
              согласование. Задача со сроком автоматически появляется в календаре.
            </p>
          </li>
          <li>
            <h3>Выберите дату и кошелёк</h3>
            <p>
              Внесите ремонт в план и проверьте остаток с учётом зарплаты, налогов и коммунальных услуг.
              Согласуйте расход в задаче. Собственнику можно сразу ответить, что 16 мая после ремонта в
              Kaspi останется 70 000 ₸.
            </p>
          </li>
          <li>
            <h3>Подготовьте документы в 1С</h3>
            <p>
              Варианты оплаты сравнивайте в INDEX12. Когда решение принято, в подключённой 1С можно
              создать счёт на оплату, акт выполненных работ (АВР) и счёт-фактуру. Доступные документы
              зависят от настроек 1С и ваших прав. По счёту подрядчика INDEX12 может поставить задачу
              запросить акт.
            </p>
          </li>
        </ol>
      </section>
      <section class="assistant" id="ai">
        <div class="wrap">
          <div class="lead">
            <h2>Что можно поручить ChatGPT</h2>
            <p>
              Подключите INDEX12 к ChatGPT через MCP. По вашему поручению он может проверить платежи,
              прочитать сообщения, ответить сотрудникам и поставить задачи.
            </p>
            <p>
              Для сверки выгрузите выписку из банка и загрузите её в ChatGPT. Он сравнит файл с
              доступными ему операциями INDEX12.
            </p>
          </div>
          <div class="conversation">
            <div class="topics" role="group" aria-label="Примеры запросов в ChatGPT">
              <button
                v-for="([name], i) in prompts"
                :key="name"
                :aria-pressed="i === promptIndex"
                @click="promptIndex = i"
              >
                {{ name }}
              </button>
            </div>
            <div class="speech">
              <span>Пример запроса в ChatGPT</span>
              <div v-if="promptIndex === 0" class="file">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                  aria-hidden="true"
                >
                  <path d="M5 2h9l5 5v15H5zM14 2v6h5M8 12h8m-8 4h8" />
                </svg>
                Выписка BCC за май.xlsx
              </div>
              <p aria-live="polite">{{ prompts[promptIndex][1] }}</p>
            </div>
          </div>
        </div>
      </section>
      <section class="wrap author" id="author">
        <img
          src="/Эрнест Алиев Основатель и создатель INDEX12.com.jpg"
          width="260"
          height="300"
          loading="lazy"
          alt="Эрнест Алиев"
        />
        <div>
          <h2>Кто стоит за INDEX12?</h2>
          <p>
            Меня зовут Эрнест Алиев. Я предприниматель из Казахстана. Управлял коммерческими помещениями
            в Алматы и Астане и гостиницей Green Pine Burabay в Боровом.
          </p>
          <p>
            Я устал собирать информацию о собственном бизнесе из таблиц, переписок, банковских приложений
            и бухгалтерских программ. Хотел открыть один сервис и сразу увидеть, сколько заработал,
            сколько потратил, кто мне должен и что происходит на каждом объекте.
          </p>
          <p>
            Я создал INDEX12 для себя и пользуюсь им каждый день. Здесь же храню финансовые данные своего
            бизнеса. Новые функции добавляю, когда они нужны мне в работе. Если вам чего-то не хватает
            или есть замечания, напишите мне лично.
          </p>
          <h3>Эрнест Алиев</h3>
          <span>Основатель и разработчик INDEX12</span>
          <div class="social">
            <a href="mailto:Ernestalievae@gmail.com">Написать Эрнесту</a>
            <a href="https://www.instagram.com/ernest_ereke" target="_blank" rel="noopener noreferrer"
              >Instagram</a
            >
            <a href="https://youtube.com/@ernest_ereke" target="_blank" rel="noopener noreferrer"
              >YouTube</a
            >
            <a href="https://www.tiktok.com/@ernest_ereke" target="_blank" rel="noopener noreferrer"
              >TikTok</a
            >
          </div>
        </div>
      </section>
      <section class="wrap questions" id="questions">
        <div class="lead">
          <h2>Доступ и данные</h2>
          <p>
            Вы решаете, кому показать остатки. Рекламный пиксель OpenAI работает только на публичной
            главной и измеряет просмотры и нажатия на «Войти через Google».
          </p>
        </div>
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
        <h2>Проверьте ближайшую покупку</h2>
        <p>
          Добавьте первый кошелёк и укажите остаток. Внесите платежи на неделю и посмотрите, на какой
          день запланировать расход.
        </p>
        <a class="sign" :href="login" @click="measureLoginClick">
          <svg aria-hidden="true"><use href="#google" /></svg>Войти через Google
        </a>
        <div class="foot">
          <a href="#top">INDEX12 ↑</a>
          <a v-if="devLogin" :href="devLogin">Тестовый вход (Localhost)</a>
          <a href="#questions">Доступ и данные</a>
        </div>
      </div>
    </footer>
  </div>
</template>
