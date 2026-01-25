<template>
  <div class="p-4">
    <h1 class="text-2xl">Quiz History</h1>
    <table class="w-full border mt-4">
      <thead>
        <tr><th>Date</th><th>Topic</th><th>Mode</th><th>Score</th></tr>
      </thead>
      <tbody>
        <tr v-for="item in quizStore.history" :key="item.date.toString()">
          <td>{{ item.date.toLocaleDateString() }}</td>
          <td>{{ item.topic }}</td>
          <td>{{ item.mode }}</td>
          <td>{{ item.score }}</td>
        </tr>
      </tbody>
    </table>
    <button @click="router.push('/dashboard')" class="bg-blue-500 text-white px-4 py-2 mt-4">Back</button>
  </div>
</template>

<script setup lang="ts">
import { useQuizStore } from '@/stores';
import { useRouter } from 'vue-router';

const quizStore = useQuizStore();
const router = useRouter();
</script>