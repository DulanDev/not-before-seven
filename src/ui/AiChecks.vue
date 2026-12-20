<script setup lang="ts">
import expectedReplies from '../../data/expected-replies.json'
import recording from '../../data/replies.json'
import { checkReply, passes, toExpectedReply } from '../domain/check'
import type { MachineId } from '../domain/types'
import { fullDate, replyInWords } from './format'

interface Props {
  refused: MachineId
}

const props = defineProps<Props>()

const checks = recording.replies.map(({ sentence, reply }) => {
  const expected = toExpectedReply(
    expectedReplies.expected.find((entry) => entry.sentence === sentence)?.reply,
  )
  const result = checkReply(reply, props.refused)
  return {
    sentence,
    expected: expected ? replyInWords(expected) : 'Nothing written down',
    recorded: result.ok ? replyInWords(result.reply) : `Not usable. ${result.problem}`,
    // A reply that checkReply rejects counts as failed.
    hasPassed: result.ok && expected !== null && passes(result.reply, expected),
  }
})
</script>

<template>
  <section class="section">
    <h2>How the AI did on these five sentences</h2>
    <p class="hint">
      Recorded on {{ fullDate(recording.recordedOn) }} with {{ recording.model }}.
    </p>
    <ul>
      <li v-for="check in checks" :key="check.sentence" class="check">
        <p>“{{ check.sentence }}”</p>
        <strong>{{ check.hasPassed ? 'Pass' : 'Fail' }}</strong>
        <p class="replies">
          <span>Expected: {{ check.expected }}</span>
          <span>AI: {{ check.recorded }}</span>
        </p>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.check {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0 var(--space-m);
  margin-top: var(--space-m);
}

.replies {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-column: 1 / -1;
  gap: 0 var(--space-m);
  color: var(--muted);
  font-size: var(--text-small);
}

@media (max-width: 600px) {
  .replies {
    grid-template-columns: 1fr;
  }
}
</style>
