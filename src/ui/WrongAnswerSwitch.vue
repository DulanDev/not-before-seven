<script setup lang="ts">
interface Props {
  modelValue: boolean
}

defineProps<Props>()
const emit = defineEmits<{ 'update:modelValue': [isOn: boolean] }>()
</script>

<template>
  <section class="section">
    <label class="tick">
      <input
        type="checkbox"
        role="switch"
        :checked="modelValue"
        @change="emit('update:modelValue', !modelValue)"
      />
      Show a wrong AI answer
    </label>
    <p class="hint">Only for “Not before 7”. Switching starts over without rules.</p>
  </section>
</template>
