import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.12.0:3',
  releaseNotes: {
    en_US:
      'Initial release for StartOS. Pair the agent with the "Set up agent" action, choose the networks it scans, and see its connection to Monitor on the service dashboard. Tested on x86_64 hardware; the ARM (aarch64) build has not yet been tested on hardware.',
    es_ES:
      'Primera versión para StartOS. Empareja el agente con la acción "Configurar agente", elige las redes que escanea y consulta su conexión con Monitor en el panel del servicio. Probado en hardware x86_64; la versión ARM (aarch64) aún no se ha probado en hardware.',
    de_DE:
      'Erste Version für StartOS. Verbinde den Agent mit der Aktion „Agent einrichten“, wähle die zu scannenden Netze und sieh seine Verbindung zu Monitor im Dashboard des Dienstes. Auf x86_64-Hardware getestet; die ARM-Version (aarch64) wurde noch nicht auf Hardware getestet.',
    pl_PL:
      'Pierwsze wydanie dla StartOS. Sparuj agenta akcją „Skonfiguruj agenta”, wybierz skanowane sieci i sprawdzaj jego połączenie z Monitor na pulpicie usługi. Przetestowano na sprzęcie x86_64; wersja ARM (aarch64) nie została jeszcze przetestowana na sprzęcie.',
    fr_FR:
      'Première version pour StartOS. Associez l’agent avec l’action « Configurer l’agent », choisissez les réseaux qu’il analyse et suivez sa connexion à Monitor sur le tableau de bord du service. Testé sur du matériel x86_64 ; la version ARM (aarch64) n’a pas encore été testée sur du matériel.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
