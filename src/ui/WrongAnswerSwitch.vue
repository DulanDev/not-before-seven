<script setup lang="ts">
const isOn = defineModel<boolean>({ required: true })
</script>

<template>
  <section class="section">
    <label class="tick">
      <input v-model="isOn" type="checkbox" role="switch" />
      Show a wrong AI answer
    </label>
    <p class="hint">Only for “Not before 7”. Switching starts over without rules.</p>
  </section>
</template>
