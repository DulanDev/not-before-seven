<script setup lang="ts">
interface Props {
  sentence: string
  title: string
  text: string
}

defineProps<Props>()
const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <article class="card">
    <p class="hint">“{{ sentence }}”</p>
    <h2>{{ title }}</h2>
    <p>{{ text }}</p>
    <p>The plan hasn't changed.</p>
    <div class="buttons">
      <button type="button" @click="emit('close')">Close</button>
    </div>
  </article>
</template>
