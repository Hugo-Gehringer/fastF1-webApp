// Types pour l'API OpenF1
export interface CarData {
  date: string;
  driver_number: number;
  meeting_key: number;
  session_key: number;
  brake: number;
  drs: number;
  n_gear: number;
  rpm: number;
  speed: number;
  throttle: number;
}

export interface Location {
  date: string;
  driver_number: number;
  meeting_key: number;
  session_key: number;
  x: number;
  y: number;
  z: number;
}

export interface Lap {
  date_start: string;
  driver_number: number;
  duration_sector_1: number;
  duration_sector_2: number;
  duration_sector_3: number;
  i1_speed: number;
  i2_speed: number;
  is_pit_out_lap: boolean;
  lap_duration: number;
  lap_number: number;
  meeting_key: number;
  session_key: number;
  st_speed: number;
}

export interface Driver {
  broadcast_name: string;
  country_code: string;
  driver_number: number;
  first_name: string;
  full_name: string;
  headshot_url: string;
  last_name: string;
  meeting_key: number;
  name_acronym: string;
  session_key: number;
  team_colour: string;
  team_name: string;
}

export interface Meeting {
  circuit_key: number;
  circuit_short_name: string;
  country_code: string;
  country_key: number;
  country_name: string;
  date_start: string;
  gmt_offset: string;
  location: string;
  meeting_key: number;
  meeting_name: string;
  meeting_official_name: string;
  year: number;
}

export interface Session {
  circuit_key: number;
  circuit_short_name: string;
  country_code: string;
  country_key: number;
  country_name: string;
  date_end: string;
  date_start: string;
  gmt_offset: string;
  location: string;
  meeting_key: number;
  session_key: number;
  session_name: string;
  session_type: string;
  year: number;
}

export interface Interval {
  date: string;
  driver_number: number;
  gap_to_leader: number;
  interval: number;
  meeting_key: number;
  session_key: number;
}

export interface Pit {
  date: string;
  driver_number: number;
  lap_number: number;
  meeting_key: number;
  pit_duration: number;
  session_key: number;
}

export interface Position {
  date: string;
  driver_number: number;
  meeting_key: number;
  position: number;
  session_key: number;
}

export interface RaceControl {
  category: string;
  date: string;
  driver_number: number;
  flag: string;
  lap_number: number;
  meeting_key: number;
  message: string;
  scope: string;
  sector: number;
  session_key: number;
}

export interface SessionResult {
  driver_number: number;
  full_name: string;
  meeting_key: number;
  position: number;
  points: number;
  session_key: number;
  team_name: string;
  time: string;
  number_of_laps: number,
  dnf: boolean,
  dns: boolean,
  dsq: boolean,
  duration: number,
  gap_to_leader: number,
}

export interface StartingGrid {
  driver_number: number;
  full_name: string;
  meeting_key: number;
  position: number;
  session_key: number;
  team_name: string;
}

export interface Stint {
  compound: string;
  driver_number: number;
  lap_end: number;
  lap_start: number;
  meeting_key: number;
  session_key: number;
  stint_number: number;
  tyre_age_at_start: number;
}

export interface TeamRadio {
  date: string;
  driver_number: number;
  meeting_key: number;
  recording_url: string;
  session_key: number;
}

export interface Weather {
  air_temperature: number;
  date: string;
  humidity: number;
  meeting_key: number;
  pressure: number;
  rainfall: number;
  session_key: number;
  track_temperature: number;
  wind_direction: number;
  wind_speed: number;
}

// Paramètres de requête
export interface ApiParams {
  driver_number?: number;
  session_key?: number | string;
  meeting_key?: number | string;
  year?: number;
  lap_number?: number;
  date_start?: string;
  date_end?: string;
}

class OpenF1ApiService {
  private baseUrl = 'https://api.openf1.org/v1';

  private async makeRequest<T>(endpoint: string, params?: ApiParams): Promise<T[]> {
    const url = new URL(`${this.baseUrl}/${endpoint}`);

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          url.searchParams.append(key, value.toString());
        }
      });
    }

    try {
      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`Error fetching ${endpoint}:`, error);
      throw error;
    }
  }

  // Car Data
  async getCarData(params?: ApiParams): Promise<CarData[]> {
    return this.makeRequest<CarData>('car_data', params);
  }

  // Location
  async getLocation(params?: ApiParams): Promise<Location[]> {
    return this.makeRequest<Location>('location', params);
  }

  // Laps
  async getLaps(params?: ApiParams): Promise<Lap[]> {
    return this.makeRequest<Lap>('laps', params);
  }

  // Drivers
  async getDrivers(params?: ApiParams): Promise<Driver[]> {
    return this.makeRequest<Driver>('drivers', params);
  }

  // Meetings
  async getMeetings(params?: ApiParams): Promise<Meeting[]> {
    return this.makeRequest<Meeting>('meetings', params);
  }

  // Sessions
  async getSessions(params?: ApiParams): Promise<Session[]> {
    return this.makeRequest<Session>('sessions', params);
  }

  // Intervals
  async getIntervals(params?: ApiParams): Promise<Interval[]> {
    return this.makeRequest<Interval>('intervals', params);
  }

  // Pit
  async getPit(params?: ApiParams): Promise<Pit[]> {
    return this.makeRequest<Pit>('pit', params);
  }

  // Position
  async getPosition(params?: ApiParams): Promise<Position[]> {
    return this.makeRequest<Position>('position', params);
  }

  // Race Control
  async getRaceControl(params?: ApiParams): Promise<RaceControl[]> {
    return this.makeRequest<RaceControl>('race_control', params);
  }

  // Session Result
    async getSessionResult(params?: ApiParams): Promise<SessionResult[]> {
        const results = await this.makeRequest<SessionResult>('session_result', params);
        return this.sortResultDriverList(results);
    }

  // Starting Grid
  async getStartingGrid(params?: ApiParams): Promise<StartingGrid[]> {
    return this.makeRequest<StartingGrid>('starting_grid', params);
  }

  // Stints
  async getStints(params?: ApiParams): Promise<Stint[]> {
    return this.makeRequest<Stint>('stints', params);
  }

  // Team Radio
  async getTeamRadio(params?: ApiParams): Promise<TeamRadio[]> {
    return this.makeRequest<TeamRadio>('team_radio', params);
  }

  // Weather
  async getWeather(params?: ApiParams): Promise<Weather[]> {
    return this.makeRequest<Weather>('weather', params);
  }

  // Méthodes utilitaires
  async getLatestSession(): Promise<Session[]> {
    return this.getSessions({ session_key: 'latest' });
  }

  async getLatestMeeting(): Promise<Meeting[]> {
    return this.getMeetings({ meeting_key: 'latest' });
  }

  async getCurrentYearMeetings(): Promise<Meeting[]> {
    return this.getMeetings({ year: new Date().getFullYear() });
  }

  async getDriverByNumber(driverNumber: number, sessionKey?: number | string): Promise<Driver[]> {
    return this.getDrivers({
      driver_number: driverNumber,
      session_key: sessionKey || 'latest'
    });
  }

  async getDriverLaps(driverNumber: number, sessionKey?: number | string): Promise<Lap[]> {
    return this.getLaps({
      driver_number: driverNumber,
      session_key: sessionKey || 'latest'
    });
  }

  async getDriverCarData(driverNumber: number, sessionKey?: number | string): Promise<CarData[]> {
    return this.getCarData({
      driver_number: driverNumber,
      session_key: sessionKey || 'latest'
    });
  }

  async getDriverLocation(driverNumber: number, sessionKey?: number | string): Promise<Location[]> {
    return this.getLocation({
      driver_number: driverNumber,
      session_key: sessionKey || 'latest'
    });
  }

  async getDriverTeamRadio(driverNumber: number, sessionKey?: number | string): Promise<TeamRadio[]> {
    return this.getTeamRadio({
      driver_number: driverNumber,
      session_key: sessionKey || 'latest'
    });
  }

  sortResultDriverList(resultDriverList : SessionResult[]){
      return resultDriverList.sort((a, b) => {
          if (a.position === null && b.position === null) return 0;
          if (a.position === null) return 1;
          if (b.position === null) return -1;
          return a.position - b.position;
      });
  }
}



// Export d'une instance singleton
export const openf1Api = new OpenF1ApiService();
export default openf1Api;
