<template>
  <WfrpCard title="Dashboard Wdrożenia - Warhammer Fantasy GM Assistant" padding="lg" class="deployment-dashboard">
    <div class="space-y-6">
      <!-- Deployment Status Overview -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-2xl font-bold" :class="getStatusColor(deploymentStatus.health_status)">
            {{ t(`deployment.status.${deploymentStatus.health_status}`) }}
          </div>
          <div class="text-sm text-gray-400">{{ t('deployment.overallHealth') }}</div>
        </div>
        
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-2xl font-bold text-wfrp-gold">{{ deploymentStatus.environment }}</div>
          <div class="text-sm text-gray-400">{{ t('deployment.environment') }}</div>
        </div>
        
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-2xl font-bold text-blue-400">{{ deploymentStatus.version }}</div>
          <div class="text-sm text-gray-400">{{ t('deployment.version') }}</div>
        </div>
        
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-2xl font-bold text-green-400">{{ deploymentStatus.performance_metrics.uptime }}%</div>
          <div class="text-sm text-gray-400">{{ t('deployment.uptime') }}</div>
        </div>
      </div>

      <!-- Service Health Status -->
      <WfrpCard title="Status Usług" padding="md">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="space-y-3">
            <h4 class="font-semibold text-wfrp-gold">{{ t('deployment.coreServices') }}</h4>
            <div class="space-y-2">
              <div class="flex items-center justify-between p-2 bg-wfrp-dark bg-opacity-50 rounded">
                <div class="flex items-center space-x-2">
                  <div class="w-3 h-3 rounded-full" :class="getServiceStatusColor(deploymentStatus.api_status)"></div>
                  <span class="text-white">{{ t('deployment.services.api') }}</span>
                </div>
                <span class="text-sm text-gray-400">{{ deploymentStatus.api_status }}</span>
              </div>
              
              <div class="flex items-center justify-between p-2 bg-wfrp-dark bg-opacity-50 rounded">
                <div class="flex items-center space-x-2">
                  <div class="w-3 h-3 rounded-full" :class="getServiceStatusColor(deploymentStatus.database_status)"></div>
                  <span class="text-white">{{ t('deployment.services.database') }}</span>
                </div>
                <span class="text-sm text-gray-400">{{ deploymentStatus.database_status }}</span>
              </div>
            </div>
          </div>

          <div class="space-y-3">
            <h4 class="font-semibold text-wfrp-gold">{{ t('deployment.externalServices') }}</h4>
            <div class="space-y-2">
              <div
                v-for="check in healthChecks.filter(c => ['supabase', 'openrouter'].includes(c.service))"
                :key="check.service"
                class="flex items-center justify-between p-2 bg-wfrp-dark bg-opacity-50 rounded"
              >
                <div class="flex items-center space-x-2">
                  <div class="w-3 h-3 rounded-full" :class="getHealthStatusColor(check.status)"></div>
                  <span class="text-white">{{ t(`deployment.services.${check.service}`) }}</span>
                </div>
                <span class="text-sm text-gray-400">{{ check.response_time }}ms</span>
              </div>
            </div>
          </div>

          <div class="space-y-3">
            <h4 class="font-semibold text-wfrp-gold">{{ t('deployment.performanceMetrics') }}</h4>
            <div class="space-y-2">
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('deployment.responseTime') }}:</span>
                <span class="text-white">{{ deploymentStatus.performance_metrics.response_time }}ms</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('deployment.errorRate') }}:</span>
                <span :class="getErrorRateColor(deploymentStatus.performance_metrics.error_rate)">
                  {{ deploymentStatus.performance_metrics.error_rate }}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </WfrpCard>

      <!-- Deployment Configuration -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Features Status -->
        <WfrpCard title="Status Funkcji" padding="md">
          <div class="space-y-3">
            <div
              v-for="feature in deploymentStatus.features_enabled"
              :key="feature"
              class="flex items-center justify-between p-2 bg-wfrp-dark bg-opacity-50 rounded"
            >
              <div class="flex items-center space-x-2">
                <div class="w-3 h-3 rounded-full bg-green-400"></div>
                <span class="text-white">{{ t(`deployment.features.${feature}`) }}</span>
              </div>
              <span class="text-sm text-green-400">{{ t('deployment.enabled') }}</span>
            </div>
          </div>
        </WfrpCard>

        <!-- Deployment Information -->
        <WfrpCard title="Informacje o Wdrożeniu" padding="md">
          <div class="space-y-3">
            <div class="flex justify-between text-sm">
              <span class="text-gray-400">{{ t('deployment.buildTime') }}:</span>
              <span class="text-white">{{ formatDateTime(deploymentStatus.build_time) }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span class="text-gray-400">{{ t('deployment.lastDeployment') }}:</span>
              <span class="text-white">{{ formatDateTime(deploymentStatus.last_deployment) }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span class="text-gray-400">{{ t('deployment.environment') }}:</span>
              <span class="text-white capitalize">{{ deploymentStatus.environment }}</span>
            </div>
          </div>
        </WfrpCard>
      </div>

      <!-- Deployment Recommendations -->
      <WfrpCard title="Rekomendacje Wdrożenia" padding="md" v-if="recommendations.length > 0">
        <div class="space-y-3">
          <div
            v-for="recommendation in recommendations"
            :key="recommendation.recommendation"
            class="p-3 bg-wfrp-dark bg-opacity-50 rounded border-l-4"
            :class="getRecommendationBorderColor(recommendation.priority)"
          >
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <div class="flex items-center space-x-2 mb-1">
                  <span class="text-sm font-medium" :class="getRecommendationTextColor(recommendation.priority)">
                    {{ t(`deployment.priority.${recommendation.priority}`) }}
                  </span>
                  <span class="text-xs text-gray-400">{{ recommendation.category }}</span>
                </div>
                <div class="text-white text-sm mb-1">{{ recommendation.recommendation }}</div>
                <div class="text-xs text-gray-400">{{ recommendation.impact }}</div>
              </div>
            </div>
          </div>
        </div>
      </WfrpCard>

      <!-- Actions -->
      <WfrpCard title="Akcje Wdrożenia" padding="md">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <WfrpButton
            variant="outline"
            size="sm"
            @click="runHealthChecks"
            :loading="actionLoading.healthCheck"
          >
            <HeartIcon class="w-4 h-4 mr-2" />
            {{ t('deployment.runHealthCheck') }}
          </WfrpButton>
          
          <WfrpButton
            variant="outline"
            size="sm"
            @click="validateConfiguration"
            :loading="actionLoading.validate"
          >
            <CheckCircleIcon class="w-4 h-4 mr-2" />
            {{ t('deployment.validateConfig') }}
          </WfrpButton>
          
          <WfrpButton
            variant="outline"
            size="sm"
            @click="generateDeploymentReport"
            :loading="actionLoading.report"
          >
            <DocumentTextIcon class="w-4 h-4 mr-2" />
            {{ t('deployment.generateReport') }}
          </WfrpButton>
          
          <WfrpButton
            variant="outline"
            size="sm"
            @click="refreshStatus"
            :loading="actionLoading.refresh"
          >
            <ArrowPathIcon class="w-4 h-4 mr-2" />
            {{ t('deployment.refresh') }}
          </WfrpButton>
        </div>
      </WfrpCard>

      <!-- Environment Variables Check -->
      <WfrpCard title="Sprawdzenie Zmiennych Środowiskowych" padding="md">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            v-for="envVar in environmentVariables"
            :key="envVar.name"
            class="flex items-center justify-between p-2 bg-wfrp-dark bg-opacity-50 rounded"
          >
            <span class="text-white text-sm">{{ envVar.name }}</span>
            <div class="flex items-center space-x-2">
              <div class="w-3 h-3 rounded-full" :class="envVar.configured ? 'bg-green-400' : 'bg-red-400'"></div>
              <span class="text-xs text-gray-400">
                {{ envVar.configured ? t('deployment.configured') : t('deployment.missing') }}
              </span>
            </div>
          </div>
        </div>
      </WfrpCard>
    </div>
  </WfrpCard>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { DeploymentManager, type DeploymentStatus, type HealthCheck } from '@/services/deployment-manager'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import {
  HeartIcon,
  CheckCircleIcon,
  DocumentTextIcon,
  ArrowPathIcon
} from '@heroicons/vue/24/outline'

const { t } = useI18n()

// Services
const deploymentManager = new DeploymentManager()

// State
const deploymentStatus = ref<DeploymentStatus>({
  environment: 'development',
  version: '1.0.0',
  build_time: new Date().toISOString(),
  last_deployment: new Date().toISOString(),
  health_status: 'healthy',
  api_status: 'online',
  database_status: 'connected',
  features_enabled: [],
  performance_metrics: {
    response_time: 0,
    error_rate: 0,
    uptime: 99.9
  }
})

const healthChecks = ref<HealthCheck[]>([])
const recommendations = ref([])

const actionLoading = ref({
  healthCheck: false,
  validate: false,
  report: false,
  refresh: false
})

const environmentVariables = ref([
  { name: 'VITE_SUPABASE_URL', configured: !!import.meta.env.VITE_SUPABASE_URL },
  { name: 'VITE_SUPABASE_ANON_KEY', configured: !!import.meta.env.VITE_SUPABASE_ANON_KEY },
  { name: 'VITE_OPENROUTER_API_KEY', configured: !!import.meta.env.VITE_OPENROUTER_API_KEY },
  { name: 'VITE_APP_ENV', configured: !!import.meta.env.VITE_APP_ENV }
])

// Methods
const runHealthChecks = async () => {
  actionLoading.value.healthCheck = true
  
  try {
    const checks = await deploymentManager.runHealthChecks()
    healthChecks.value = checks
    
    // Update deployment status
    await refreshStatus()
    
    console.log('Health checks completed:', checks)
    
  } catch (error) {
    console.error('Health checks failed:', error)
  } finally {
    actionLoading.value.healthCheck = false
  }
}

const validateConfiguration = async () => {
  actionLoading.value.validate = true
  
  try {
    const validation = deploymentManager.validateDeploymentConfig()
    
    if (validation.valid) {
      console.log('Configuration is valid')
    } else {
      console.warn('Configuration validation failed:', validation.errors)
    }
    
    // Update recommendations
    recommendations.value = deploymentManager.getDeploymentRecommendations()
    
  } finally {
    actionLoading.value.validate = false
  }
}

const generateDeploymentReport = async () => {
  actionLoading.value.report = true
  
  try {
    const report = {
      timestamp: new Date().toISOString(),
      deployment_status: deploymentStatus.value,
      health_checks: healthChecks.value,
      recommendations: recommendations.value,
      environment_variables: environmentVariables.value,
      configuration: deploymentManager.getDeploymentConfig()
    }
    
    const dataStr = JSON.stringify(report, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `deployment-report-${new Date().toISOString().slice(0, 19)}.json`
    link.click()
    URL.revokeObjectURL(url)
    
    console.log('Deployment report generated')
    
  } finally {
    actionLoading.value.report = false
  }
}

const refreshStatus = async () => {
  actionLoading.value.refresh = true
  
  try {
    const status = await deploymentManager.getDeploymentStatus()
    deploymentStatus.value = status
    
    console.log('Deployment status refreshed:', status)
    
  } finally {
    actionLoading.value.refresh = false
  }
}

// Helper methods
const getStatusColor = (status: string): string => {
  const colors = {
    healthy: 'text-green-400',
    warning: 'text-yellow-400',
    error: 'text-red-400'
  }
  return colors[status] || 'text-gray-400'
}

const getServiceStatusColor = (status: string): string => {
  const colors = {
    online: 'bg-green-400',
    degraded: 'bg-yellow-400',
    offline: 'bg-red-400',
    connected: 'bg-green-400',
    disconnected: 'bg-red-400'
  }
  return colors[status] || 'bg-gray-400'
}

const getHealthStatusColor = (status: string): string => {
  const colors = {
    healthy: 'bg-green-400',
    warning: 'bg-yellow-400',
    error: 'bg-red-400'
  }
  return colors[status] || 'bg-gray-400'
}

const getErrorRateColor = (rate: number): string => {
  if (rate < 1) return 'text-green-400'
  if (rate < 5) return 'text-yellow-400'
  return 'text-red-400'
}

const getRecommendationBorderColor = (priority: string): string => {
  const colors = {
    low: 'border-blue-400',
    medium: 'border-yellow-400',
    high: 'border-red-400'
  }
  return colors[priority] || 'border-gray-400'
}

const getRecommendationTextColor = (priority: string): string => {
  const colors = {
    low: 'text-blue-400',
    medium: 'text-yellow-400',
    high: 'text-red-400'
  }
  return colors[priority] || 'text-gray-400'
}

const formatDateTime = (dateString: string): string => {
  return new Date(dateString).toLocaleString('pl-PL', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Lifecycle
onMounted(async () => {
  // Initialize deployment manager
  await deploymentManager.initializeDeployment(
    (import.meta.env.VITE_APP_ENV || 'development') as any
  )
  
  // Load initial status
  await refreshStatus()
  
  // Load recommendations
  recommendations.value = deploymentManager.getDeploymentRecommendations()
  
  console.log('Deployment dashboard initialized')
})
</script>

<style scoped>
.deployment-dashboard {
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.9), rgba(20, 60, 40, 0.95));
  border: 2px solid rgba(212, 175, 55, 0.4);
}
</style>
