<script setup lang="ts">
interface Props {
  sentences: { text: string; inUse: boolean }[]
}

defineProps<Props>()
const emit = defineEmits<{ pick: [sentence: string]; cancel: [] }>()
</script>

<template>
  <h2>Why not the dryer?</h2>
  <ul class="sentences">
    <li v-for="{ text, inUse } in sentences" :key="text">
      <button class="sentence" type="button" :disabled="inUse" @click="emit('pick', text)">
        “{{ text }}”<template v-if="inUse"> (in use)</template>
      </button>
    </li>
  </ul>
  <button type="button" @click="emit('cancel')">Cancel</button>
</template>

<style scoped>
.sentences {
  display: grid;
  gap: var(--space-s);
  margin: var(--space-m) 0;
}

.sentence {
  width: 100%;
  text-align: left;
}
</style>
