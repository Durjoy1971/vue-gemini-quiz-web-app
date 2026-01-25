<script setup lang="ts">
interface Props {
  type: 'success' | 'error' | 'warning' | 'info'
  message: string
  dismissible?: boolean
}

defineProps<Props>()
const emit = defineEmits<{
  dismiss: []
}>()

const typeClasses = {
  success: 'bg-green-50 border-green-500 text-green-800',
  error: 'bg-red-50 border-red-500 text-red-800',
  warning: 'bg-yellow-50 border-yellow-500 text-yellow-800',
  info: 'bg-blue-50 border-blue-500 text-blue-800'
}

const iconPaths = {
  success: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
  error: 'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z',
  warning: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
  info: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
}
</script>

<template>
  <div
    :class="['border-l-4 p-4 rounded-r-lg', typeClasses[type]]"
    role="alert"
    aria-live="polite"
  >
    <div class="flex items-start gap-3">
      <svg
        class="h-5 w-5 shrink-0 mt-0.5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          :d="iconPaths[type]"
        />
      </svg>
      <p class="flex-1 text-sm font-medium">{{ message }}</p>
      <button
        v-if="dismissible"
        @click="emit('dismiss')"
        class="shrink-0 p-1 rounded hover:bg-black/5 transition-colors"
        aria-label="Dismiss alert"
      >
        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  </div>
</template>
