import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.12.0:3',
  releaseNotes: {
    en_US:
      'Initial release for StartOS. Pair the agent with the "Set up agent" action, choose the networks it scans, and see its connection to Monitor on the service dashboard.',
    es_ES:
      'Primera versión para StartOS. Empareja el agente con la acción "Configurar agente", elige las redes que escanea y consulta su conexión con Monitor en el panel del servicio.',
    de_DE:
      'Erste Version für StartOS. Verbinde den Agent mit der Aktion „Agent einrichten“, wähle die zu scannenden Netze und sieh seine Verbindung zu Monitor im Dashboard des Dienstes.',
    pl_PL:
      'Pierwsze wydanie dla StartOS. Sparuj agenta akcją „Skonfiguruj agenta”, wybierz skanowane sieci i sprawdzaj jego połączenie z Monitor na pulpicie usługi.',
    fr_FR:
      'Première version pour StartOS. Associez l’agent avec l’action « Configurer l’agent », choisissez les réseaux qu’il analyse et suivez sa connexion à Monitor sur le tableau de bord du service.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
