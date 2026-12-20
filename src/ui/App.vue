<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import day from '../../data/prices-2026-12-20.json'
import recording from '../../data/replies.json'
import wrong from '../../data/wrong-reply.json'
import { checkReply } from '../domain/check'
import { machines, siteLimitKw } from '../domain/machines'
import { plan } from '../domain/plan'
import type { MachineId, Rule } from '../domain/types'
import AiChecks from './AiChecks.vue'
import PageFooter from './PageFooter.vue'
import PlanTimeline from './PlanTimeline.vue'
import ReplyCard from './ReplyCard.vue'
import RuleCard from './RuleCard.vue'
import RulesInUse from './RulesInUse.vue'
import SentenceList from './SentenceList.vue'
import WrongAnswerSwitch from './WrongAnswerSwitch.vue'
import { euros, longDate } from './format'

const refused: MachineId = 'dryer'

const rulesInUse = ref<{ sentence: string; rule: Rule }[]>([])
const rulesBefore = ref<Rule[]>([])
const isSayingNo = ref(false)
const pickedSentence = ref<string | null>(null)
const showsWrong = ref(false)

const timeline = useTemplateRef('timeline')
const answer = useTemplateRef('answer')

const rules = computed(() => rulesInUse.value.map(({ rule }) => rule))
const currentPlan = computed(() => plan(day.prices, machines, rules.value))
const previousPlan = computed(() => plan(day.prices, machines, rulesBefore.value))

const answers = computed(() =>
  recording.replies.map(({ sentence, reply }) => {
    const isHandWritten = showsWrong.value && sentence === wrong.sentence
    const result = checkReply(isHandWritten ? wrong.reply : reply, refused)
    return { sentence, isHandWritten, result }
  }),
)
const picked = computed(() =>
  answers.value.find(({ sentence }) => sentence === pickedSentence.value),
)

const sentences = computed(() =>
  answers.value.map(({ sentence }) => ({
    text: sentence,
    inUse: rulesInUse.value.some((used) => used.sentence === sentence),
  })),
)

const ruleCard = computed(() => {
  if (!picked.value) return null

  const { sentence, isHandWritten, result } = picked.value
  if (!result.ok || result.reply.type !== 'rule') return null

  const { rule } = result.reply
  return {
    sentence,
    rule,
    extraMachines: result.extraMachines,
    isHandWritten,
    newPlan: plan(day.prices, machines, [...rules.value, rule]),
  }
})

const replyCard = computed(() => {
  if (!picked.value) return null

  const { sentence, result } = picked.value
  if (!result.ok) {
    return { sentence, title: "The AI's answer can't be used", text: result.problem }
  }
  const { reply } = result
  switch (reply.type) {
    case 'rule':
      return null
    case 'question':
      return { sentence, title: 'The AI has a question', text: reply.text }
    case 'refusal':
      return { sentence, title: 'The AI refused', text: reply.text }
    default: {
      const exhaustive: never = reply
      return exhaustive
    }
  }
})

const warnedMachines = computed(() =>
  ruleCard.value && ruleCard.value.extraMachines.length > 0 ? ruleCard.value.rule.machines : [],
)

async function sayNo() {
  isSayingNo.value = true
  pickedSentence.value = null
  await showAnswer()
}

async function pick(sentence: string) {
  pickedSentence.value = sentence
  await showAnswer()
}

async function showAnswer() {
  await nextTick()
  answer.value?.focus({ preventScroll: true })
  scrollToAnswer()
}

// On a phone the price and the buttons would otherwise stay below the edge.
function scrollToAnswer() {
  answer.value?.scrollIntoView({ behavior: 'instant', block: 'nearest' })
}

// Both prices must compare with the plan without rules, so the switch starts over.
async function startOver() {
  rulesInUse.value = []
  rulesBefore.value = []
  isSayingNo.value = true
  pickedSentence.value = wrong.sentence
  await nextTick()
  scrollToAnswer()
}

function close() {
  isSayingNo.value = false
  pickedSentence.value = null
  timeline.value?.querySelector('button')?.focus({ preventScroll: true })
}

function useRule(sentence: string, rule: Rule) {
  showTimeline()
  rulesBefore.value = rules.value
  rulesInUse.value = [...rulesInUse.value, { sentence, rule }]
  close()
}

function removeRule(sentence: string) {
  rulesInUse.value = rulesInUse.value.filter((used) => used.sentence !== sentence)
  // A removed rule is not a no, so nothing leaves an outline.
  rulesBefore.value = rules.value
}

// The move is easy to miss from further down the page, so jump up before it starts.
function showTimeline() {
  const box = timeline.value?.getBoundingClientRect()
  if (box && (box.top < 0 || box.bottom > window.innerHeight)) {
    timeline.value?.scrollIntoView({ behavior: 'instant', block: 'center' })
  }
}
</script>

<template>
  <main>
    <header>
      <div class="top">
        <h1>Not before seven</h1>
        <a class="code" href="https://github.com/DulanDev/not-before-seven">Code on GitHub</a>
      </div>
      <p class="intro">
        An energy plan puts three machines where power is cheap. The shift lead can say no in plain
        words. AI turns the no into a rule, code works out what it costs, and a person decides.
      </p>
      <h2>Plan for {{ longDate(day.date) }}</h2>
      <template v-if="currentPlan">
        <p class="cost">{{ euros(currentPlan.cost) }}</p>
        <p>
          Energy cost for the day. The dryer starts at {{ currentPlan.starts.dryer }}. Click "Not
          this one" to say no.
        </p>
      </template>
      <p v-else>No plan fits these rules. Remove one below.</p>
    </header>

    <div v-if="currentPlan" ref="timeline">
      <PlanTimeline
        :machines="machines"
        :plan="currentPlan"
        :previous-plan="previousPlan"
        :refusable="refused"
        :warned-machines="warnedMachines"
        :prices="day.prices"
        :limit-kw="siteLimitKw"
        @refuse="sayNo"
      />
    </div>

    <section v-if="isSayingNo && currentPlan" ref="answer" tabindex="-1" aria-label="Your no">
      <RuleCard
        v-if="ruleCard"
        :key="`${ruleCard.sentence} ${ruleCard.isHandWritten}`"
        :sentence="ruleCard.sentence"
        :rule="ruleCard.rule"
        :refused="refused"
        :extra-machines="ruleCard.extraMachines"
        :is-hand-written="ruleCard.isHandWritten"
        :current-plan="currentPlan"
        :new-plan="ruleCard.newPlan"
        :date="day.date"
        @use="useRule(ruleCard.sentence, ruleCard.rule)"
        @cancel="close"
      />
      <ReplyCard v-else-if="replyCard" v-bind="replyCard" @close="close" />
      <SentenceList v-else :sentences="sentences" @pick="pick" @cancel="close" />
    </section>

    <WrongAnswerSwitch v-model="showsWrong" @update:model-value="startOver" />

    <RulesInUse v-if="rulesInUse.length > 0" :rules="rulesInUse" @remove="removeRule" />

    <AiChecks :refused="refused" />

    <PageFooter :date="day.date" />
  </main>
</template>

<style scoped>
.top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-s);
}

.code {
  flex-shrink: 0;
  color: var(--muted);
  font-size: var(--text-small);
}

.intro {
  margin: var(--space-s) 0 var(--space-m);
}

.cost {
  font-size: var(--text-cost);
  font-weight: 700;
  line-height: 1.2;
}
</style>
