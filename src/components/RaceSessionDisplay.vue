<template>
  <div v-if="loading" class="f1-results-container">
    <div class="f1-card">
      <div class="f1-card-content">
        <div class="flex items-center justify-center py-8">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-mercedes-petronas"></div>
          <span class="ml-4 text-mercedes-platinum font-racing">Chargement des données de session...</span>
        </div>
      </div>
    </div>
  </div>

  <div v-else-if="error" class="f1-results-container">
    <div class="f1-card">
      <div class="f1-card-content">
        <div class="text-center py-8">
          <div class="text-red-400 text-lg font-racing mb-2">❌ Erreur</div>
          <div class="text-mercedes-dark-silver">{{ error }}</div>
        </div>
      </div>
    </div>
  </div>

  <div v-else-if="sessionInfo" class="f1-results-container">
    <!-- Session Header Card -->
    <div class="f1-header-card f1-header-card-petronas">
      <div class="f1-header-info">
        <div>
          <h3 class="f1-header-title value-petronas">
            {{ sessionInfo.session_name || 'SESSION' }} OVERVIEW
          </h3>
          <p class="f1-header-description">
            {{ sessionInfo.location }} - {{ sessionInfo.country_name }} {{ sessionInfo.year }}
          </p>
        </div>
        <div class="telemetry-display">
          <div class="text-xs">DRIVERS</div>
          <div class="text-2xl font-bold">{{ drivers.length || 'N/A' }}</div>
        </div>
      </div>
    </div>

    <!-- Tab Navigation -->
    <div class="f1-card mb-6">
      <div class="f1-card-content">
        <div class="f1-tabs">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="activeTab = tab.id"
            :class="['f1-tab', { 'f1-tab-active': activeTab === tab.id }]"
          >
            <div class="f1-tab-icon">{{ tab.icon }}</div>
            <span class="f1-tab-label">{{ tab.label }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Tab Content -->
    <div class="f1-tab-content">
      <!-- Session Overview Tab -->
      <div v-if="activeTab === 'overview'" class="f1-tab-panel">
        <!-- Session Information -->
        <div class="f1-card">
          <div class="f1-card-content">
            <h4 class="f1-section-title">
              <div class="w-1 h-6 bg-gradient-to-t from-mercedes-petronas to-mercedes-cyan rounded mr-3"></div>
              SESSION DETAILS
            </h4>

            <div class="f1-data-grid-4">
              <div class="f1-metric-card" style="--accent-color: #00D2BE;">
                <div class="f1-metric-header">
                  <h5 class="f1-metric-title">Session Type</h5>
                  <div class="f1-metric-indicator indicator-petronas"></div>
                </div>
                <div class="f1-metric-value value-petronas">
                  {{ sessionInfo.session_name || 'N/A' }}
                </div>
                <div class="f1-metric-subtitle">{{ sessionInfo.session_type }}</div>
              </div>

              <div class="f1-metric-card" style="--accent-color: #C0C0C0;">
                <div class="f1-metric-header">
                  <h5 class="f1-metric-title">Circuit</h5>
                  <div class="f1-metric-indicator indicator-silver"></div>
                </div>
                <div class="f1-metric-value value-silver">
                  {{ sessionInfo.circuit_short_name || sessionInfo.location || 'N/A' }}
                </div>
                <div class="f1-metric-subtitle">{{ sessionInfo.country_name || 'Circuit' }}</div>
              </div>

              <div class="f1-metric-card" style="--accent-color: #00FF7F;">
                <div class="f1-metric-header">
                  <h5 class="f1-metric-title">Date & Time</h5>
                  <div class="f1-metric-indicator indicator-green"></div>
                </div>
                <div class="f1-metric-value value-green">
                  {{ formatDate(sessionInfo.date_start) || 'N/A' }}
                </div>
                <div class="f1-metric-subtitle">{{ formatDate(sessionInfo.date_end) ? 'Terminé' : 'En cours' }}</div>
              </div>

              <div class="f1-metric-card" style="--accent-color: #00F5FF;">
                <div class="f1-metric-header">
                  <h5 class="f1-metric-title">Total Tours</h5>
                  <div class="f1-metric-indicator indicator-cyan"></div>
                </div>
                <div class="f1-metric-value-large value-cyan">
                  {{ totalLaps || 'N/A' }}
                </div>
                <div class="f1-metric-subtitle">Tours complétés</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Weather Information -->
        <div v-if="weather && weather.length > 0" class="f1-card">
          <div class="f1-card-content">
            <h4 class="f1-section-title">
              <div class="w-1 h-6 bg-gradient-to-t from-blue-400 to-blue-600 rounded mr-3"></div>
              CONDITIONS MÉTÉO
            </h4>

            <div class="f1-data-grid-4">
              <div class="f1-metric-card" style="--accent-color: #FF6B6B;">
                <div class="f1-metric-header">
                  <h5 class="f1-metric-title">Température Air</h5>
                  <div class="f1-metric-indicator" style="background: #FF6B6B;"></div>
                </div>
                <div class="f1-metric-value" style="color: #FF6B6B;">
                  {{ latestWeather?.air_temperature || 'N/A' }}°C
                </div>
                <div class="f1-metric-subtitle">Ambiance</div>
              </div>

              <div class="f1-metric-card" style="--accent-color: #FFA500;">
                <div class="f1-metric-header">
                  <h5 class="f1-metric-title">Température Piste</h5>
                  <div class="f1-metric-indicator" style="background: #FFA500;"></div>
                </div>
                <div class="f1-metric-value" style="color: #FFA500;">
                  {{ latestWeather?.track_temperature || 'N/A' }}°C
                </div>
                <div class="f1-metric-subtitle">Asphalte</div>
              </div>

              <div class="f1-metric-card" style="--accent-color: #4ECDC4;">
                <div class="f1-metric-header">
                  <h5 class="f1-metric-title">Humidité</h5>
                  <div class="f1-metric-indicator" style="background: #4ECDC4;"></div>
                </div>
                <div class="f1-metric-value" style="color: #4ECDC4;">
                  {{ latestWeather?.humidity || 'N/A' }}%
                </div>
                <div class="f1-metric-subtitle">Relative</div>
              </div>

              <div class="f1-metric-card" style="--accent-color: #95E1D3;">
                <div class="f1-metric-header">
                  <h5 class="f1-metric-title">Vent</h5>
                  <div class="f1-metric-indicator" style="background: #95E1D3;"></div>
                </div>
                <div class="f1-metric-value" style="color: #95E1D3;">
                  {{ latestWeather?.wind_speed || 'N/A' }} km/h
                </div>
                <div class="f1-metric-subtitle">Vitesse</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Session Results -->
        <div v-if="sessionResults.length >= 3" class="mt-8 mb-8 p-6 bg-gradient-to-r from-mercedes-black/50 to-mercedes-charcoal/50 rounded-xl border border-mercedes-dark-silver/30">
          <h5 class="text-lg font-racing font-semibold text-mercedes-platinum mb-4 flex items-center">
            <div class="w-1 h-5 bg-gradient-to-t from-f1-gold to-mercedes-silver rounded mr-3"></div>
            TOP 3 RÉSULTATS
          </h5>

          <div class="f1-data-grid">
            <div v-for="(result, index) in sessionResults.slice(0, 3)" :key="`result-${result.driver_number}`"
                 class="text-center">
              <div class="text-4xl mb-2">{{ getPositionEmoji(index + 1) }}</div>
              <div class="text-lg font-f1 font-bold">
                P{{ index + 1 }}
              </div>
              <div class="text-sm font-racing text-mercedes-platinum">
                {{ result.full_name }}
              </div>
              <div class="text-xs" :class="getTeamValueClass(result.team_name)">
                {{ result.team_name }}
              </div>
              <div v-if="result.time" class="text-xs text-mercedes-dark-silver mt-1 font-mono">
                {{ formatLapTime(result.time) }}
              </div>
            </div>
          </div>
        </div>

        <!-- Fastest Lap Information -->
        <div v-if="fastestLap" class="f1-card mt-8 mb-8">
          <div class="f1-card-content">
            <h4 class="f1-section-title">
              <div class="w-1 h-6 bg-gradient-to-t from-f1-gold to-mercedes-silver rounded mr-3"></div>
              TOUR LE PLUS RAPIDE
            </h4>

            <div class="f1-data-grid">
              <div class="f1-metric-card championship-gold" style="--accent-color: #FFD700;">
                <div class="f1-metric-header">
                  <h5 class="f1-metric-title">Pilote</h5>
                  <div class="f1-metric-indicator indicator-gold"></div>
                </div>
                <div class="f1-metric-value-2xl value-gold">
                  {{ getDriverName(fastestLap.driver_number) }}
                </div>
                <div class="f1-metric-subtitle">{{ getDriverTeam(fastestLap.driver_number) }}</div>
              </div>

              <div class="f1-metric-card speed-indicator" style="--accent-color: #00D2BE;">
                <div class="f1-metric-header">
                  <h5 class="f1-metric-title">Temps</h5>
                  <div class="f1-metric-indicator indicator-petronas"></div>
                </div>
                <div class="f1-metric-value-2xl value-petronas font-mono">
                  {{ formatLapDuration(fastestLap.lap_duration) }}
                </div>
                <div class="f1-metric-subtitle">Meilleur temps</div>
              </div>

              <div class="f1-metric-card" style="--accent-color: #C0C0C0;">
                <div class="f1-metric-header">
                  <h5 class="f1-metric-title">Tour N°</h5>
                  <div class="f1-metric-indicator indicator-silver"></div>
                </div>
                <div class="f1-metric-value-large value-silver">
                  {{ fastestLap.lap_number }}
                </div>
                <div class="f1-metric-subtitle">Tour de course</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Drivers List -->
        <div v-if="drivers.length > 0" class="f1-card mt-8">
          <div class="f1-card-content">
            <h4 class="f1-section-title">
              <div class="w-1 h-6 bg-gradient-to-t from-mercedes-platinum to-mercedes-dark-silver rounded mr-3"></div>
              PILOTES ({{ drivers.length }})
            </h4>

            <div class="space-y-4">
              <div v-for="(enrichedResult, index) in enrichedSessionResults" :key="enrichedResult.driver_number"
                   class="f1-metric-card flex items-center mb-4 p-4"
                   style="--accent-color: #2C2C2E;"
                   :class="getTeamCardClass(enrichedResult.driver.team_name)">
                <!-- Driver Number -->
                <div class="flex items-center justify-center w-16 h-16 rounded-xl mr-4"
                     :class="getPositionBadgeClass(index + 1)">
                  <span class="text-xl font-f1 font-bold">
                    {{ enrichedResult.driver.driver_number }}
                  </span>
                </div>

                <!-- Driver Info -->
                <div class="flex-1">
                  <div class="f1-metric-header">
                    <div class="flex items-center space-x-3 mb-2">
                      <h5 class="f1-metric-title text-lg">{{ enrichedResult.driver.full_name }}</h5>
                      <span class="px-2 py-1 rounded text-xs font-racing font-semibold"
                            :class="getTeamBadgeClass(enrichedResult.driver.team_name)">
                        {{ enrichedResult.driver.team_name }}
                      </span>
                      <!-- DNF Status Badge -->
                      <span v-if="enrichedResult.dnf"
                            class="px-2 py-1 rounded text-xs font-racing font-semibold bg-red-600/20 text-red-400 border border-red-600/30">
                        DNF
                      </span>
                      <span v-else-if="enrichedResult.dns"
                            class="px-2 py-1 rounded text-xs font-racing font-semibold bg-yellow-600/20 text-yellow-400 border border-yellow-600/30">
                        DNS
                      </span>
                      <span v-else-if="enrichedResult.dsq"
                            class="px-2 py-1 rounded text-xs font-racing font-semibold bg-purple-600/20 text-purple-400 border border-purple-600/30">
                        DSQ
                      </span>
                    </div>
                    <div class="f1-metric-indicator" :class="getTeamIndicatorClass(enrichedResult.driver.team_name)"></div>
                  </div>

                  <div class="flex items-center space-x-4 mt-2">
                    <div class="f1-metric-value-2xl" :class="getTeamValueClass(enrichedResult.driver.team_name)">
                      {{ enrichedResult.driver.name_acronym }}
                    </div>
                    <div class="text-sm text-mercedes-dark-silver font-racing">
                      {{ enrichedResult.driver.broadcast_name }}
                    </div>
                    <!-- Race Status Info -->
                    <div v-if="enrichedResult.dnf || enrichedResult.dns || enrichedResult.dsq"
                         class="text-xs text-red-400 font-racing">
                      {{ getRaceStatusText(enrichedResult) }}
                    </div>
                    <div v-else-if="enrichedResult.time"
                         class="text-xs text-mercedes-dark-silver font-mono">
                      {{ formatLapTime(enrichedResult.time) }}
                    </div>
                  </div>
                </div>

                <!-- Driver Headshot -->
                <div v-if="enrichedResult.driver.headshot_url" class="mx-4">
                  <img :src="enrichedResult.driver.headshot_url"
                       :alt="enrichedResult.driver.full_name"
                       class="w-12 h-12 rounded-full object-cover border-2 border-white/10 shadow-lg"
                       @error="$event.target.style.display='none'">
                </div>

                <!-- Country Flag -->
                <div class="ml-4">
                  <div class="text-2xl">
                    {{ getCountryFlag(enrichedResult.driver.country_code) }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Track Visualization Tab -->
      <div v-if="activeTab === 'track'" class="f1-tab-panel">
        <TelemetryTrackTab
            :year="sessionInfo.year"
            :circuit="sessionInfo.circuit_short_name || sessionInfo.location"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, watch } from 'vue'
import { openf1Api } from '../services/openf1ApiService'
import type {
  Session,
  Driver,
  Weather,
  Lap,
  SessionResult
} from '../services/openf1ApiService'
import TelemetryTrackTab from "@/components/TelemetryTrackTab.vue";

interface Props {
  sessionKey?: number | string
  meetingKey?: number | string
  sessionData?: any
  mode?: 'session' | 'latest'
}

const props = withDefaults(defineProps<Props>(), {
  sessionKey: 'latest',
  meetingKey: 'latest',
  mode: 'latest'
})

// Reactive state
const loading = ref(true)
const error = ref<string | null>(null)
const sessionInfo = ref<Session | null>(null)
const drivers = ref<Driver[]>([])
const weather = ref<Weather[]>([])
const laps = ref<Lap[]>([])
const sessionResults = ref<SessionResult[]>([])

// Active tab state
const activeTab = ref<string>('overview')

// Tab configuration
const tabs = [
  {
    id: 'overview',
    label: 'SESSION OVERVIEW',
    icon: '📊'
  },
  {
    id: 'track',
    label: 'TRACK LAYOUT',
    icon: '🏁'
  }
]

// Computed properties
const latestWeather = computed(() => {
  return weather.value.length > 0 ? weather.value[weather.value.length - 1] : null
})

const fastestLap = computed(() => {
  if (laps.value.length === 0) return null

  // Filtrer les tours avec des durées valides seulement
  const validLaps = laps.value.filter(lap =>
    lap.lap_duration &&
    lap.lap_duration > 0 &&
    lap.lap_duration < 300 && // Exclure les tours aberrants (> 5 minutes)
    lap.driver_number
  )

  if (validLaps.length === 0) return null

  return validLaps.reduce((fastest, current) => {
    if (!fastest || current.lap_duration < fastest.lap_duration) {
      return current
    }
    return fastest
  })
})

const totalLaps = computed(() => {
  if (laps.value.length === 0) return 0
  return Math.max(...laps.value.map(lap => lap.lap_number))
})

// Computed property to merge session results with driver data
const enrichedSessionResults = computed(() => {
  return sessionResults.value.map(result => {
    const driver = drivers.value.find(d => d.driver_number === result.driver_number)
    return {
      ...result,
      driver: driver || {
        driver_number: result.driver_number,
        full_name: result.full_name || `Driver #${result.driver_number}`,
        team_name: result.team_name || 'Unknown Team',
        name_acronym: `#${result.driver_number}`,
        broadcast_name: '',
        country_code: ''
      }
    }
  })
})
console.log(enrichedSessionResults)

// Load session data
const loadSessionData = async () => {
  try {
    loading.value = true
    error.value = null

    let sessionKey: number | string
    let meetingKey: number | string

    // Si des données de session sont passées en props (mode session)
    if (props.sessionData && props.mode === 'session') {
      sessionKey = props.sessionData.sessionKey
      meetingKey = props.sessionData.meetingKey
      sessionInfo.value = props.sessionData.session
    } else {
      // Mode latest ou props directs
      sessionKey = props.sessionKey
      meetingKey = props.meetingKey

      // 1. Get session info si pas déjà fournie
      if (!sessionInfo.value) {
        const sessions = await openf1Api.getSessions({
          session_key: sessionKey,
          meeting_key: meetingKey
        })

        if (sessions.length === 0) {
          throw new Error('Aucune session trouvée')
        }

        sessionInfo.value = sessions[0]
        sessionKey = sessionInfo.value.session_key
      }
    }

    // 2. Load all session data in parallel
    const [driversData, weatherData, lapsData, resultsData] = await Promise.all([
      openf1Api.getDrivers({ session_key: sessionKey }),
      openf1Api.getWeather({ session_key: sessionKey }),
      openf1Api.getLaps({ session_key: sessionKey }),
      openf1Api.getSessionResult({ session_key: sessionKey })
    ])

    drivers.value = driversData
    weather.value = weatherData
    laps.value = lapsData
    console.log(resultsData)

    // Enrichir les résultats avec les informations des pilotes
    const enrichedResults = resultsData.map(result => {
      const driver = driversData.find(d => d.driver_number === result.driver_number)
      return {
        ...result,
        full_name: result.full_name || driver?.full_name || driver?.name_acronym || `Driver #${result.driver_number}`,
        team_name: result.team_name || driver?.team_name || 'Unknown Team'
      }
    })
    console.log(enrichedResults)

    sessionResults.value = enrichedResults

  } catch (err) {
    console.error('Error loading session data:', err)
    error.value = err instanceof Error ? err.message : 'Erreur lors du chargement des données'
  } finally {
    loading.value = false
  }
}

// Helper functions
const formatDate = (dateString: string): string => {
  if (!dateString) return 'N/A'
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return dateString
  }
}

const formatLapTime = (timeString: string): string => {
  if (!timeString) return 'N/A'
  // Handle different time formats
  const match = timeString.match(/(\d{1,2}):(\d{2})\.(\d{3})/)
  if (match) {
    const [, minutes, seconds, milliseconds] = match
    return `${minutes}:${seconds}.${milliseconds}`
  }
  return timeString
}

const formatLapDuration = (duration: number): string => {
  if (!duration || duration <= 0) return 'N/A'

  try {
    const minutes = Math.floor(duration / 60)
    const seconds = duration % 60

    // Format avec 3 décimales pour les millisecondes
    const formattedSeconds = seconds.toFixed(3).padStart(6, '0')

    return `${minutes}:${formattedSeconds}`
  } catch (error) {
    console.error('Erreur lors du formatage de la durée:', error)
    return 'N/A'
  }
}

const getDriverName = (driverNumber: number): string => {
  if (!driverNumber) return 'N/A'
  const driver = drivers.value.find(d => d.driver_number === driverNumber)
  return driver?.name_acronym || driver?.broadcast_name || `#${driverNumber}`
}

const getDriverTeam = (driverNumber: number): string => {
  if (!driverNumber) return 'Unknown'
  const driver = drivers.value.find(d => d.driver_number === driverNumber)
  return driver?.team_name || 'Unknown Team'
}

const getCountryFlag = (countryCode: string): string => {
  const flags: { [key: string]: string } = {
    'NED': '🇳🇱', 'GBR': '🇬🇧', 'MON': '🇲🇨', 'ESP': '🇪🇸', 'MEX': '🇲🇽',
    'CAN': '🇨🇦', 'JPN': '🇯🇵', 'CHN': '🇨🇳', 'DEN': '🇩🇰', 'GER': '🇩🇪',
    'FRA': '🇫🇷', 'FIN': '🇫🇮', 'AUS': '🇦🇺', 'THA': '🇹🇭', 'USA': '🇺🇸',
    'ARG': '🇦🇷', 'ITA': '🇮🇹', 'CHE': '🇨🇭', 'NZL': '🇳🇿'
  }
  return flags[countryCode] || '🏁'
}

// Team color helper functions
const getTeamSlug = (teamName: string): string => {
  const teamMap: { [key: string]: string } = {
    'Ferrari': 'ferrari',
    'McLaren': 'mclaren',
    'Mercedes': 'mercedes',
    'Red Bull Racing': 'red-bull',
    'Williams': 'williams',
    'Alpine': 'alpine',
    'RB': 'rb',
    'Racing Bulls': 'rb',
    'Aston Martin': 'aston-martin',
    'Kick Sauber': 'kick-sauber',
    'Haas F1 Team': 'haas'
  }
  return teamMap[teamName] || 'default'
}

const getTeamCardClass = (teamName: string): string => {
  const teamSlug = getTeamSlug(teamName)
  return `team-card-${teamSlug}`
}

const getTeamIndicatorClass = (teamName: string): string => {
  const teamSlug = getTeamSlug(teamName)
  return `indicator-${teamSlug}`
}

const getTeamValueClass = (teamName: string): string => {
  const teamSlug = getTeamSlug(teamName)
  return `team-${teamSlug}`
}

// Helper functions for race classification styling
const getPositionBadgeClass = (position: number): string => {
  if (position === 1) return 'bg-gradient-to-br from-f1-gold to-yellow-400'
  if (position === 2) return 'bg-gradient-to-br from-mercedes-silver to-gray-300'
  if (position === 3) return 'bg-gradient-to-br from-racing-orange to-orange-400'
  return 'bg-gradient-to-br from-mercedes-charcoal to-mercedes-gunmetal border border-mercedes-dark-silver/50'
}

const getPositionEmoji = (position: number): string => {
  if (position === 1) return '🥇'
  if (position === 2) return '🥈'
  if (position === 3) return '🥉'
  return ''
}

const getTeamBadgeClass = (teamName: string): string => {
  const teamSlug = getTeamSlug(teamName)
  const badgeClasses: { [key: string]: string } = {
    'ferrari': 'bg-red-600/20 text-red-400 border border-red-600/30',
    'mclaren': 'bg-orange-500/20 text-orange-400 border border-orange-500/30',
    'mercedes': 'bg-mercedes-petronas/20 text-mercedes-petronas border border-mercedes-petronas/30',
    'red-bull': 'bg-blue-600/20 text-blue-400 border border-blue-600/30',
    'williams': 'bg-blue-400/20 text-blue-300 border border-blue-400/30',
    'alpine': 'bg-pink-500/20 text-pink-400 border border-pink-500/30',
    'rb': 'bg-blue-700/20 text-blue-300 border border-blue-700/30',
    'aston-martin': 'bg-green-500/20 text-green-400 border border-green-500/30',
    'kick-sauber': 'bg-green-400/20 text-green-300 border border-green-400/30',
    'haas': 'bg-gray-300/20 text-gray-300 border border-gray-300/30',
    'default': 'bg-mercedes-dark-silver/20 text-mercedes-dark-silver border border-mercedes-dark-silver/30'
  }
  return badgeClasses[teamSlug] || badgeClasses['default']
}

// Race status helper function
const getRaceStatusText = (result: any): string => {
  if (result.dnf) return 'Abandon'
  if (result.dns) return 'Non-partant'
  if (result.dsq) return 'Disqualifié'
  return ''
}

// Watch for prop changes
watch(() => [props.sessionKey, props.meetingKey, props.sessionData], loadSessionData, { immediate: false })

// Load data on mount
onMounted(loadSessionData)
</script>

<style scoped>
/* Add any component-specific styles here */
</style>
