<template>
  <div style="padding: 20px; background: #1a1a1a; color: white; min-height: 100vh;">
    <h1 style="color: #ffd700; font-size: 2rem; margin-bottom: 1rem;">🍺 PROSTY TEST KARCZMY 🍺</h1>
    <p style="margin-bottom: 1rem;">To jest bardzo prosty test komponentu.</p>

    <div style="background: #333; padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
      <h2 style="color: #ffd700; margin-bottom: 0.5rem;">Status:</h2>
      <p style="color: #00ff00;">✅ Komponent renderuje się poprawnie!</p>
      <p style="margin-top: 0.5rem;">Jeśli widzisz ten tekst, Vue Router działa.</p>
    </div>

    <button
      @click="showAlert"
      style="background: #ffd700; color: black; padding: 8px 16px; border: none; border-radius: 4px; cursor: pointer;"
    >
      Test JavaScript
    </button>

    <div style="margin-top: 1rem; color: #ccc;">
      <p>Czas: {{ currentTime }}</p>
      <p>Licznik: {{ counter }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const currentTime = ref('Ładowanie...')
const counter = ref(0)

const showAlert = () => {
  alert('JavaScript działa poprawnie!')
  counter.value++
}

const updateTime = () => {
  currentTime.value = new Date().toLocaleTimeString('pl-PL')
}

onMounted(() => {
  console.log('TavernTest component mounted!')
  updateTime()
  setInterval(updateTime, 1000)
})
</script>
