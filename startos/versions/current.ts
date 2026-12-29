import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.17.0:1',
  releaseNotes: {
    en_US:
      'Updates the agent from 1.16.0 to 1.17.0. Public Pool on this server can now appear under Nodes & Pools in Monitor. The agent uses the address StartOS supplies and no longer searches its own container. With Pool app detection on (the default), the agent sends your server’s private LAN address when available, even if no pool app is installed. Turn the switch off in Set up agent to stop pool app and node reports. Miner control is always off. See Instructions for the full list of data sent.',
    es_ES:
      'Actualiza el agente de la versión 1.16.0 a la 1.17.0. Public Pool en este servidor puede aparecer en Nodos y pools en Monitor. El agente usa la dirección que le proporciona StartOS y ya no busca en su propio contenedor. Con Detección de apps de pool activada (por defecto), el agente envía la dirección privada de tu servidor en la red local cuando está disponible, aunque no haya ninguna app de pool instalada. Desactiva el interruptor en Configurar agente para dejar de enviar informes sobre las apps de pool y los nodos. El control de mineros siempre está desactivado. Consulta las instrucciones para ver la lista completa de datos enviados.',
    de_DE:
      'Aktualisiert den Agenten von 1.16.0 auf 1.17.0. Public Pool auf diesem Server kann jetzt in Monitor unter Nodes & Pools erscheinen. Der Agent verwendet die von StartOS gelieferte Adresse und durchsucht seinen eigenen Container nicht mehr. Bei eingeschalteter Pool-App-Erkennung (Standardeinstellung) sendet der Agent die private LAN-Adresse deines Servers, falls verfügbar, auch wenn keine Pool-App installiert ist. Schalte die Erkennung unter „Agent einrichten“ aus, um keine Berichte über Pool-Apps und Nodes mehr zu senden. Die Miner-Steuerung ist immer aus. Die vollständige Liste der gesendeten Daten steht in den Anweisungen.',
    pl_PL:
      'Aktualizuje agenta z wersji 1.16.0 do 1.17.0. Public Pool na tym serwerze może teraz pojawić się w sekcji Węzły i pule w Monitorze. Agent używa adresu podanego przez StartOS i nie przeszukuje już własnego kontenera. Gdy wykrywanie aplikacji puli jest włączone (domyślnie), agent wysyła prywatny adres LAN Twojego serwera, jeśli jest dostępny, nawet gdy nie ma zainstalowanej aplikacji puli. Wyłącz tę funkcję w akcji „Skonfiguruj agenta”, aby przestać wysyłać raporty o aplikacjach puli i węzłach. Sterowanie koparkami jest zawsze wyłączone. Pełna lista wysyłanych danych znajduje się w instrukcjach.',
    fr_FR:
      'Met à jour l’agent de la version 1.16.0 à la version 1.17.0. Public Pool sur ce serveur peut désormais apparaître sous Nœuds et pools dans Monitor. L’agent utilise l’adresse fournie par StartOS et ne recherche plus d’applications dans son propre conteneur. Lorsque la détection des applications de pool est activée (par défaut), l’agent envoie l’adresse privée de votre serveur sur le réseau local si elle est disponible, même si aucune application de pool n’est installée. Désactivez la détection dans « Configurer l’agent » pour ne plus envoyer de rapports sur les applications de pool et les nœuds. Le contrôle des mineurs est toujours désactivé. Consultez les instructions pour connaître toutes les données envoyées.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
