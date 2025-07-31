<template>
  <div class="bg-gradient-to-r from-wfrp-gold/10 to-wfrp-red/10 border border-wfrp-gold/30 rounded-lg p-4 relative overflow-hidden">
    <!-- Background decoration -->
    <div class="absolute top-2 right-2 opacity-10">
      <SigmarIcon icon="comet" size="lg" color="gold" />
    </div>
    
    <div class="relative z-10">
      <!-- Quote text -->
      <blockquote class="text-wfrp-gold font-medieval text-lg italic mb-3">
        "{{ currentQuote.text }}"
      </blockquote>
      
      <!-- Attribution -->
      <div class="flex items-center justify-between">
        <cite class="text-gray-400 text-sm not-italic">
          — {{ currentQuote.source }}
        </cite>
        
        <!-- Refresh button -->
        <button 
          @click="nextQuote"
          class="text-wfrp-gold hover:text-wfrp-red transition-colors duration-200 p-1 rounded"
          :title="'Następny cytat'"
        >
          <SigmarIcon icon="hammer" size="sm" :spinning="isChanging" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import SigmarIcon from './SigmarIcon.vue'

interface SigmarQuote {
  text: string
  source: string
}

const quotes: SigmarQuote[] = [
  {
    text: "Jedność jest siłą, podziały to słabość.",
    source: "Sigmar Heldenhammer"
  },
  {
    text: "Młot sprawiedliwości uderza w serca niegodziwych.",
    source: "Księga Sigmara"
  },
  {
    text: "W ciemności Starego Świata, wiara jest naszym światłem.",
    source: "Wielki Teogonista"
  },
  {
    text: "Chaos może korumpować ciało, ale nie może złamać ducha prawdziwego wiernego.",
    source: "Modlitwy Sigmarytów"
  },
  {
    text: "Dwuogoniasta kometa prowadzi nas przez najciemniejsze godziny.",
    source: "Kroniki Imperium"
  },
  {
    text: "Ghal Maraz nie zna litości dla wrogów ludzkości.",
    source: "Saga Sigmara"
  },
  {
    text: "Imperium stoi silne, gdy jego synowie stoją razem.",
    source: "Cesarz Karl Franz"
  },
  {
    text: "Łowcy Czarownic są mieczem Sigmara przeciwko Chaosowi.",
    source: "Kodeks Łowców Czarownic"
  },
  {
    text: "Magia jest narzędziem, ale wiara jest bronią.",
    source: "Arcykapłan Volkmar"
  },
  {
    text: "W każdym człowieku drzemie iskra boskości Sigmara.",
    source: "Nauki Świętego Gustava"
  },
  {
    text: "Nie ma większego honoru niż służba Imperatorowi i Sigmarowi.",
    source: "Przysięga Żołnierska"
  },
  {
    text: "Chaos szepcze kłamstwa, ale Sigmar mówi prawdę.",
    source: "Katechizm Wiary"
  }
]

const currentQuoteIndex = ref(0)
const isChanging = ref(false)

const currentQuote = ref(quotes[0])

const nextQuote = async () => {
  isChanging.value = true
  
  // Small delay for animation
  setTimeout(() => {
    currentQuoteIndex.value = (currentQuoteIndex.value + 1) % quotes.length
    currentQuote.value = quotes[currentQuoteIndex.value]
    isChanging.value = false
  }, 300)
}

// Auto-rotate quotes every 30 seconds
onMounted(() => {
  setInterval(() => {
    nextQuote()
  }, 30000)
})
</script>
