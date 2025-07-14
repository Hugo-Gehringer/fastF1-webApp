import { ref, readonly } from 'vue'
import { openf1Api } from '../services/openf1ApiService'

// État global partagé
const availableYears = ref<number[]>([])
const yearsLoading = ref<boolean>(false)
const yearsError = ref<string | null>(null)
const isInitialized = ref<boolean>(false)

/**
 * Composable pour gérer les années disponibles de manière centralisée
 * Les données sont chargées une seule fois et partagées entre tous les composants
 */
export const useAvailableYears = () => {
  const loadAvailableYears = async (): Promise<void> => {
    // Si déjà initialisé, ne pas recharger
    if (isInitialized.value) {
      return
    }

    yearsLoading.value = true
    yearsError.value = null

    try {
      // Récupérer tous les meetings disponibles
      const meetings = await openf1Api.getMeetings()

      // Extraire les années uniques et les trier par ordre décroissant
      const years = [...new Set(meetings.map(meeting => meeting.year))]
      availableYears.value = years.sort((a, b) => b - a)

      isInitialized.value = true
    } catch (err) {
      console.error('Erreur lors du chargement des années:', err)
      yearsError.value = err instanceof Error ? err.message : 'Erreur lors du chargement des années'

      // Fallback sur les années par défaut en cas d'erreur
      availableYears.value = [2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018]
      isInitialized.value = true
    } finally {
      yearsLoading.value = false
    }
  }

  /**
   * Obtient l'année la plus récente disponible
   */
  const getLatestYear = (): number => {
    return availableYears.value.length > 0 ? availableYears.value[0] : new Date().getFullYear()
  }

  /**
   * Force le rechargement des années (utile pour les mises à jour)
   */
  const refreshYears = async (): Promise<void> => {
    isInitialized.value = false
    await loadAvailableYears()
  }

  return {
    // État en lecture seule
    availableYears: readonly(availableYears),
    yearsLoading: readonly(yearsLoading),
    yearsError: readonly(yearsError),
    isInitialized: readonly(isInitialized),

    // Méthodes
    loadAvailableYears,
    getLatestYear,
    refreshYears
  }
}
