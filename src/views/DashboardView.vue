<template>
  <div class="p-4">
    <h1 class="text-2xl">Welcome, {{ user?.displayName }}</h1>
    <div class="mt-4">
      <label>Topic: <input v-model="topic" class="border p-1" placeholder="e.g., Arrays"></label>
      <label>Mode: 
        <select v-model="mode" class="border p-1">
          <option>Easy</option>
          <option>Medium</option>
          <option>Hard</option>
        </select>
      </label>
      <button @click="startQuiz" class="bg-green-500 text-white px-4 py-2 ml-2">Start Quiz</button>
    </div>
    <button @click="viewHistory" class="bg-blue-500 text-white px-4 py-2 mt-4">View History</button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useAuthStore, useQuizStore } from '@/stores';
import { useRouter } from 'vue-router';
import type { User } from '@/stores';

const authStore = useAuthStore();
const quizStore = useQuizStore();
const router = useRouter();
const topic = ref<string>('');
const mode = ref<string>('Easy');

const user: User | null = authStore.user;

async function startQuiz() {
  if (!topic.value) return alert('Enter a topic');
  await quizStore.generateNewQuiz(topic.value, mode.value);
  router.push('/quiz');
}

function viewHistory() {
  quizStore.loadHistory();
  router.push('/history');
}
</script>