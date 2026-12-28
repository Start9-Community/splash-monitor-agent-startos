import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.16.0:0',
  releaseNotes: {
    en_US:
      'Updates the agent from 1.13.0 to 1.16.0. It now checks the node behind your own pool app (DATUM, AxeDGB, FracAttack or the BCH solo app) every minute, so Monitor can warn you when the node stops. It follows LuxOS miners that split their work over several pools, reads the Antminer L11 as a Scrypt miner, and scans again about two minutes after the first scan finishes. It sends more data than before: see Instructions.',
    es_ES:
      'Actualiza el agente de la versión 1.13.0 a la 1.16.0. Ahora comprueba cada minuto el nodo de tu propia app de pool (DATUM, AxeDGB, FracAttack o la app solo de BCH), para que Monitor pueda avisarte si el nodo se detiene. Reconoce los mineros LuxOS que reparten su trabajo entre varios pools, lee el Antminer L11 como minero Scrypt y vuelve a escanear unos dos minutos después de que termine el primer escaneo. Envía más datos que antes: consulta las instrucciones.',
    de_DE:
      'Aktualisiert den Agenten von 1.13.0 auf 1.16.0. Er prüft jetzt jede Minute den Node hinter deiner eigenen Pool-App (DATUM, AxeDGB, FracAttack oder die BCH-Solo-App), damit Monitor dich warnen kann, wenn der Node ausfällt. Er erkennt LuxOS-Miner, die ihre Arbeit auf mehrere Pools aufteilen, liest den Antminer L11 als Scrypt-Miner und scannt etwa zwei Minuten nach dem Ende des ersten Scans erneut. Er sendet mehr Daten als bisher: siehe Anleitung.',
    pl_PL:
      'Aktualizuje agenta z wersji 1.13.0 do 1.16.0. Agent co minutę sprawdza teraz węzeł Twojej własnej aplikacji puli (DATUM, AxeDGB, FracAttack lub aplikacja solo BCH), dzięki czemu Monitor może ostrzec Cię, gdy węzeł przestanie działać. Obsługuje koparki LuxOS dzielące pracę między kilka pul, odczytuje Antminera L11 jako koparkę Scrypt i skanuje ponownie około dwóch minut po zakończeniu pierwszego skanowania. Wysyła więcej danych niż wcześniej: szczegóły w instrukcji.',
    fr_FR:
      'Met à jour l’agent de la version 1.13.0 à la version 1.16.0. Il vérifie désormais chaque minute le nœud de votre propre application de pool (DATUM, AxeDGB, FracAttack ou l’application solo BCH), afin que Monitor puisse vous avertir si le nœud s’arrête. Il prend en charge les mineurs LuxOS qui répartissent leur travail entre plusieurs pools, lit l’Antminer L11 comme un mineur Scrypt et relance une analyse environ deux minutes après la fin de la première analyse. Il envoie plus de données qu’avant : consultez les instructions.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
