<template>
  <div class="flex items-center justify-center h-screen bg-gray-100">
    <button @click="loginWithGoogle" class="bg-blue-500 text-white px-4 py-2 rounded">
      Login with Google
    </button>
  </div>
</template>

<script lang="ts" setup>
import { auth, googleProvider } from '@/services/firebase';
import { useAuthStore } from '@/stores';
import { signInWithPopup } from 'firebase/auth';
import { useRouter } from 'vue-router';

const router = useRouter();
const authStore = useAuthStore();

async function loginWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    console.log('User signed in:', result);
    if(!result.user) throw new Error('No user information found after Google sign-in.');
    authStore.setUser(result.user);
    router.push('dashboard');
  } catch (error) {
    console.error('Error during Google login:', error)
  }
}   
</script>
