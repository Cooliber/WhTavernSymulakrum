<template>
  <div class="min-h-screen flex items-center justify-center bg-wfrp-dark">
    <!-- Background pattern -->
    <div class="absolute inset-0 bg-parchment opacity-5"></div>

    <div class="relative z-10 w-full max-w-md p-6">
      <WfrpCard padding="lg" class="text-center">
        <!-- Logo and title -->
        <div class="mb-8">
          <div class="w-16 h-16 bg-wfrp-red rounded-lg flex items-center justify-center mx-auto mb-4">
            <span class="text-white font-bold text-2xl">W</span>
          </div>
          <h1 class="text-2xl font-medieval font-bold text-wfrp-gold mb-2">
            {{ t('app.title') }}
          </h1>
          <p class="text-gray-400">
            {{ t('app.subtitle') }}
          </p>
        </div>

        <!-- Auth modes -->
        <div class="space-y-6">
          <!-- Sign In Mode -->
          <div v-if="mode === 'signin'">
            <h2 class="text-xl font-semibold text-white mb-6">{{ t('auth.welcomeBack') }}</h2>
            
            <form @submit.prevent="handleSignIn" class="space-y-4">
              <div>
                <input
                  v-model="email"
                  type="email"
                  :placeholder="t('auth.emailAddress')"
                  class="w-full px-4 py-3 bg-wfrp-gray border border-wfrp-gray-light rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
                  required
                />
              </div>

              <div>
                <input
                  v-model="password"
                  type="password"
                  :placeholder="t('common.password')"
                  class="w-full px-4 py-3 bg-wfrp-gray border border-wfrp-gray-light rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
                  required
                />
              </div>

              <WfrpButton
                type="submit"
                variant="primary"
                size="lg"
                full-width
                :loading="isLoading"
                glow
              >
                {{ t('auth.signIn') }}
              </WfrpButton>
            </form>

            <div class="mt-6">
              <div class="relative">
                <div class="absolute inset-0 flex items-center">
                  <div class="w-full border-t border-wfrp-gray-light"></div>
                </div>
                <div class="relative flex justify-center text-sm">
                  <span class="px-2 bg-wfrp-gray text-gray-400">{{ t('auth.orContinueWith') }}</span>
                </div>
              </div>

              <div class="mt-6">
                <WfrpButton
                  variant="outline"
                  size="lg"
                  full-width
                  @click="signInWithGoogle"
                  :loading="isGoogleLoading"
                >
                  <svg class="w-5 h-5 mr-2" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  {{ t('auth.google') }}
                </WfrpButton>
              </div>
            </div>

            <p class="mt-6 text-sm text-gray-400">
              {{ t('auth.dontHaveAccount') }}
              <button
                @click="mode = 'signup'"
                class="text-wfrp-gold hover:text-wfrp-gold-dark transition-colors"
              >
                {{ t('auth.signUp') }}
              </button>
            </p>
          </div>

          <!-- Sign Up Mode -->
          <div v-else-if="mode === 'signup'">
            <h2 class="text-xl font-semibold text-white mb-6">{{ t('auth.createAccount') }}</h2>

            <form @submit.prevent="handleSignUp" class="space-y-4">
              <div>
                <input
                  v-model="name"
                  type="text"
                  :placeholder="t('auth.fullName')"
                  class="w-full px-4 py-3 bg-wfrp-gray border border-wfrp-gray-light rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
                  required
                />
              </div>

              <div>
                <input
                  v-model="email"
                  type="email"
                  :placeholder="t('auth.emailAddress')"
                  class="w-full px-4 py-3 bg-wfrp-gray border border-wfrp-gray-light rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
                  required
                />
              </div>

              <div>
                <input
                  v-model="password"
                  type="password"
                  :placeholder="t('common.password')"
                  class="w-full px-4 py-3 bg-wfrp-gray border border-wfrp-gray-light rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
                  required
                />
              </div>

              <div>
                <input
                  v-model="confirmPassword"
                  type="password"
                  :placeholder="t('auth.confirmPassword')"
                  class="w-full px-4 py-3 bg-wfrp-gray border border-wfrp-gray-light rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
                  required
                />
              </div>

              <WfrpButton
                type="submit"
                variant="primary"
                size="lg"
                full-width
                :loading="isLoading"
                :disabled="!canSignUp"
                glow
              >
                {{ t('auth.createAccount') }}
              </WfrpButton>
            </form>

            <p class="mt-6 text-sm text-gray-400">
              {{ t('auth.alreadyHaveAccount') }}
              <button
                @click="mode = 'signin'"
                class="text-wfrp-gold hover:text-wfrp-gold-dark transition-colors"
              >
                {{ t('auth.signIn') }}
              </button>
            </p>
          </div>

          <!-- Loading State -->
          <div v-else-if="mode === 'loading'" class="py-8">
            <div class="spinner mx-auto mb-4"></div>
            <p class="text-gray-400">{{ t('common.loading') }}</p>
          </div>
        </div>

        <!-- Terms and Privacy -->
        <div class="mt-8 pt-6 border-t border-wfrp-gray-light">
          <p class="text-xs text-gray-500 text-center">
            {{ t('auth.bySigningUp') }}
            <a href="/terms" class="text-wfrp-gold hover:underline">{{ t('auth.termsAndConditions') }}</a>
            {{ t('auth.and') }}
            <a href="/privacy" class="text-wfrp-gold hover:underline">{{ t('auth.privacyPolicy') }}</a>
          </p>
        </div>
      </WfrpCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuth } from '@/composables/useSupabase'
import { useUIStore } from '@/stores/ui'
import { useI18n } from '@/composables/useI18n'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'

const router = useRouter()
const route = useRoute()
const { signIn, signUp, isAuthenticated } = useAuth()
const uiStore = useUIStore()
const { t } = useI18n()

// State
const mode = ref<'signin' | 'signup' | 'loading'>('signin')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const name = ref('')
const isLoading = ref(false)
const isGoogleLoading = ref(false)

// Computed
const canSignUp = computed(() => {
  return name.value && email.value && password.value && 
         password.value === confirmPassword.value && 
         password.value.length >= 6
})

// Methods
const handleSignIn = async () => {
  if (!email.value || !password.value) return

  isLoading.value = true
  try {
    await signIn(email.value, password.value)

    uiStore.showSuccess('Welcome back!', 'You have been signed in successfully.')

    // Redirect to intended page or dashboard
    const redirect = route.query.redirect as string || '/'
    router.push(redirect)
  } catch (error) {
    console.error('Sign in failed:', error)
    uiStore.showError('Sign in failed', error instanceof Error ? error.message : 'An unexpected error occurred')
  } finally {
    isLoading.value = false
  }
}

const handleSignUp = async () => {
  if (!canSignUp.value) return

  isLoading.value = true
  try {
    await signUp(email.value, password.value, name.value)

    uiStore.showSuccess('Account created!', 'Welcome to Warhammer GM Assistant!')

    // Redirect to dashboard
    router.push('/')
  } catch (error) {
    console.error('Sign up failed:', error)
    uiStore.showError('Sign up failed', error instanceof Error ? error.message : 'An unexpected error occurred')
  } finally {
    isLoading.value = false
  }
}

const signInWithGoogle = async () => {
  isGoogleLoading.value = true
  try {
    // TODO: Implement Google OAuth with PocketBase
    // For now, show a message that it's not implemented
    uiStore.showInfo('Coming Soon', 'Google OAuth integration will be available in a future update.')
  } catch (error) {
    console.error('Google sign in failed:', error)
    uiStore.showError('Google sign in failed', error instanceof Error ? error.message : 'An unexpected error occurred')
  } finally {
    isGoogleLoading.value = false
  }
}

// Initialize
onMounted(() => {
  // Check if user is already authenticated
  if (isAuthenticated.value) {
    const redirect = route.query.redirect as string || '/'
    router.push(redirect)
  }
})
</script>

<style scoped>
.spinner {
  border: 3px solid rgba(255, 215, 0, 0.3);
  border-radius: 50%;
  border-top: 3px solid #ffd700;
  width: 32px;
  height: 32px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>
