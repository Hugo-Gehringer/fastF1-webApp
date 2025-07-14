import { ref, readonly } from 'vue'
import { openf1Api } from '../services/openf1ApiService'

// Interface pour un circuit simplifié
interface Circuit {
  location: string
  eventName: string
  country: string
  roundNumber: string
  meeting_key: number
  circuit_short_name: string
}

// État global partagé pour les circuits
const availableCircuits = ref<Circuit[]>([])
const circuitsLoading = ref<boolean>(false)
const circuitsError = ref<string | null>(null)
const currentSeasonYear = ref<number | null>(null)

/**
 * Composable pour gérer les circuits disponibles pour une saison donnée
 * Les circuits sont rechargés automatiquement quand l'année change
 */
export const useAvailableCircuits = () => {
  const loadAvailableCircuits = async (year: number): Promise<void> => {
    // Si c'est la même année, ne pas recharger
    if (currentSeasonYear.value === year && availableCircuits.value.length > 0) {
      return
    }

    circuitsLoading.value = true
    circuitsError.value = null

    try {
      // Récupérer tous les meetings pour l'année donnée
      const meetings = await openf1Api.getMeetings({ year })

      // Filtrer les meetings qui ont déjà eu lieu
      const currentDate = new Date()

      const filteredMeetings = meetings.filter(meeting => {
        // Vérifier si l'événement a déjà eu lieu
        if (meeting.date_start) {
          const eventDate = new Date(meeting.date_start)
          // Ajouter un jour de buffer pour s'assurer que l'événement est complètement terminé
          const eventEndDate = new Date(eventDate.getTime() + (24 * 60 * 60 * 1000))
          return eventEndDate <= currentDate
        }

        // Si pas de date, on l'exclut par sécurité
        return false
      })

      // Transformer les meetings en circuits simplifiés
      availableCircuits.value = filteredMeetings
        .map(meeting => ({
          location: meeting.location.toLowerCase(),
          eventName: meeting.meeting_name,
          country: meeting.country_name,
          roundNumber: meeting.meeting_key.toString(),
          meeting_key: meeting.meeting_key,
          circuit_short_name: meeting.circuit_short_name
        }))
        .sort((a: Circuit, b: Circuit) => parseInt(a.roundNumber) - parseInt(b.roundNumber))

      currentSeasonYear.value = year
    } catch (err) {
      console.error('Erreur lors du chargement des circuits:', err)
      circuitsError.value = err instanceof Error ? err.message : 'Erreur lors du chargement des circuits'

      // Pas de fallback pour les circuits car ils dépendent de l'année
      availableCircuits.value = []
    } finally {
      circuitsLoading.value = false
    }
  }

  /**
   * Obtient la liste des circuits formatés pour un dropdown
   */
  const getCircuitOptions = () => {
    return availableCircuits.value.map(circuit => ({
      value: circuit.location,
      label: `${circuit.eventName} (${circuit.country})`,
      roundNumber: circuit.roundNumber,
      meeting_key: circuit.meeting_key,
      circuit_short_name: circuit.circuit_short_name
    }))
  }

  /**
   * Trouve un circuit par sa localisation
   */
  const getCircuitByLocation = (location: string): Circuit | undefined => {
    return availableCircuits.value.find(circuit => circuit.location === location)
  }

  /**
   * Trouve un circuit par sa clé de meeting
   */
  const getCircuitByMeetingKey = (meetingKey: number): Circuit | undefined => {
    return availableCircuits.value.find(circuit => circuit.meeting_key === meetingKey)
  }

  /**
   * Réinitialise les circuits (utile quand on change d'année)
   */
  const clearCircuits = (): void => {
    availableCircuits.value = []
    currentSeasonYear.value = null
    circuitsError.value = null
  }

  return {
    // État en lecture seule
    availableCircuits: readonly(availableCircuits),
    circuitsLoading: readonly(circuitsLoading),
    circuitsError: readonly(circuitsError),
    currentSeasonYear: readonly(currentSeasonYear),

    // Méthodes
    loadAvailableCircuits,
    getCircuitOptions,
    getCircuitByLocation,
    getCircuitByMeetingKey,
    clearCircuits
  }
}
