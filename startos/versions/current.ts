import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.14.0:0',
  releaseNotes: {
    en_US:
      'Updates the agent to 1.14.0. Miners on AxeOS 2.16 that need a password now show as "Password needed" instead of offline; enter the password on Monitor to read them. Monitor can now show the health of a Splash Proxy, and which pool a Goldshell is really mining on. "Set up agent" now suggests your server\'s own network on a new install; check it before you save.',
    es_ES:
      'Actualiza el agente a la versión 1.14.0. Los mineros con AxeOS 2.16 que piden contraseña ahora aparecen como "Password needed" en lugar de sin conexión; introduce la contraseña en Monitor para leerlos. Monitor ahora puede mostrar el estado de un Splash Proxy y en qué pool mina realmente un Goldshell. En una instalación nueva, "Configurar agente" sugiere la red de tu servidor; compruébala antes de guardar.',
    de_DE:
      'Aktualisiert den Agent auf 1.14.0. Miner mit AxeOS 2.16, die ein Passwort verlangen, erscheinen jetzt als „Password needed“ statt als offline; gib das Passwort auf Monitor ein, um sie auszulesen. Monitor kann jetzt den Zustand eines Splash Proxy anzeigen und in welchem Pool ein Goldshell wirklich mint. Bei einer Neuinstallation schlägt „Agent einrichten“ das Netz deines Servers vor; prüfe es vor dem Speichern.',
    pl_PL:
      'Aktualizuje agenta do wersji 1.14.0. Koparki z AxeOS 2.16, które wymagają hasła, są teraz pokazywane jako „Password needed”, a nie jako offline; aby je odczytać, podaj hasło w Monitor. Monitor może teraz pokazywać stan Splash Proxy oraz pulę, w której Goldshell naprawdę kopie. Przy nowej instalacji „Skonfiguruj agenta” proponuje sieć Twojego serwera; sprawdź ją przed zapisaniem.',
    fr_FR:
      'Met à jour l’agent vers la version 1.14.0. Les mineurs sous AxeOS 2.16 qui exigent un mot de passe apparaissent désormais comme « Password needed » au lieu de hors ligne ; saisissez le mot de passe sur Monitor pour les lire. Monitor peut maintenant afficher l’état d’un Splash Proxy et le pool sur lequel un Goldshell mine réellement. Lors d’une nouvelle installation, « Configurer l’agent » propose le réseau de votre serveur ; vérifiez-le avant d’enregistrer.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
