<script setup lang="ts">
interface Props {
  padding?: 'sm' | 'md' | 'lg'
}

withDefaults(defineProps<Props>(), {
  padding: 'md'
})

const paddingClasses = {
  sm: 'p-3 sm:p-4',
  md: 'p-4 sm:p-6',
  lg: 'p-6 sm:p-8'
}
</script>

<template>
  <div
    :class="[
      'bg-white rounded-xl shadow-md border border-gray-100',
      paddingClasses[padding]
    ]"
  >
    <slot />
  </div>
</template>
