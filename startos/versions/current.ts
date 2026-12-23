import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.13.0:0',
  releaseNotes: {
    en_US:
      'Updates the agent to 1.13.0. Monitor can now show Splash Proxy health, and the agent recognizes Splash LAN relays. On a fresh install, “Set up agent” suggests /24 scan ranges based on the server’s addresses. Check the ranges before saving.',
    es_ES:
      'Actualiza el agente a la versión 1.13.0. Monitor ya puede mostrar el estado de Splash Proxy y el agente reconoce los relés LAN de Splash. En una instalación nueva, «Configurar agente» sugiere rangos /24 a partir de las direcciones del servidor. Comprueba los rangos antes de guardar.',
    de_DE:
      'Aktualisiert den Agenten auf 1.13.0. Monitor kann jetzt den Zustand von Splash Proxy anzeigen, und der Agent erkennt Splash-LAN-Relays. Bei einer Neuinstallation schlägt „Agent einrichten“ anhand der Serveradressen /24-Netze vor. Prüfe die Netze vor dem Speichern.',
    pl_PL:
      'Aktualizuje agenta do wersji 1.13.0. Monitor może teraz wyświetlać stan Splash Proxy, a agent rozpoznaje przekaźniki LAN Splash. Przy nowej instalacji „Skonfiguruj agenta” proponuje zakresy /24 na podstawie adresów serwera. Sprawdź zakresy przed zapisaniem.',
    fr_FR:
      'Met à jour l’agent vers la version 1.13.0. Monitor peut désormais afficher l’état de Splash Proxy, et l’agent reconnaît les relais LAN de Splash. Lors d’une nouvelle installation, « Configurer l’agent » propose des plages /24 d’après les adresses du serveur. Vérifiez les plages avant d’enregistrer.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
