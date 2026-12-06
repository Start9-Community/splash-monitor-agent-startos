export const short = {
  en_US:
    'Reads the miners on your home network and reports them to Splash Monitor',
  es_ES: 'Lee los mineros de tu red doméstica y los reporta a Splash Monitor',
  de_DE:
    'Liest die Miner in deinem Heimnetz aus und meldet sie an Splash Monitor',
  pl_PL:
    'Odczytuje koparki w Twojej sieci domowej i raportuje je do Splash Monitor',
  fr_FR:
    'Lit les mineurs de votre réseau domestique et les transmet à Splash Monitor',
}

export const long = {
  en_US:
    "The local agent for Splash Monitor, a hosted dashboard run by Splash Pool; it needs a Splash Monitor account. It scans the networks you choose for miners, reads them once a minute and sends the readings to your account at monitor.splashpool.us, whichever pool they mine on: each miner's local IP address, hostname, model, hashrate, temperatures and pool settings, including the pool username, which on solo pools is usually your payout address. To find miners it contacts every address on those networks; devices that are not miners are not reported. It is read-only: it never logs in to a miner, never asks for miner passwords and never changes a setting. It opens no ports.",
  es_ES:
    'El agente local de Splash Monitor, un panel alojado por Splash Pool; necesita una cuenta de Splash Monitor. Escanea las redes que elijas en busca de mineros, los lee una vez por minuto y envía las lecturas a tu cuenta en monitor.splashpool.us, sea cual sea el pool en el que minen: la dirección IP local, el nombre de host, el modelo, el hashrate, las temperaturas y los ajustes de pool de cada minero, incluido el usuario del pool, que en los pools en solitario suele ser tu dirección de cobro. Para encontrar mineros contacta con todas las direcciones de esas redes; los dispositivos que no son mineros no se reportan. Es de solo lectura: nunca inicia sesión en un minero, nunca pide contraseñas de mineros y nunca cambia ningún ajuste. No abre puertos.',
  de_DE:
    'Der lokale Agent für Splash Monitor, ein von Splash Pool gehostetes Dashboard; er braucht ein Splash-Monitor-Konto. Er durchsucht die von dir gewählten Netze nach Minern, liest sie einmal pro Minute aus und sendet die Werte an dein Konto auf monitor.splashpool.us, egal in welchem Pool sie minen: lokale IP-Adresse, Hostname, Modell, Hashrate, Temperaturen und Pool-Einstellungen jedes Miners, einschließlich des Pool-Benutzernamens, der bei Solo-Pools meist deine Auszahlungsadresse ist. Um Miner zu finden, kontaktiert er jede Adresse in diesen Netzen; Geräte, die keine Miner sind, werden nicht gemeldet. Er greift nur lesend zu: Er meldet sich nie an einem Miner an, fragt nie nach Miner-Passwörtern und ändert keine Einstellungen. Er öffnet keine Ports.',
  pl_PL:
    'Lokalny agent Splash Monitor, hostowanego panelu prowadzonego przez Splash Pool; wymaga konta Splash Monitor. Skanuje wybrane przez Ciebie sieci w poszukiwaniu koparek, odczytuje je raz na minutę i wysyła odczyty na Twoje konto w monitor.splashpool.us, niezależnie od puli, w której kopią: lokalny adres IP, nazwę hosta, model, hashrate, temperatury i ustawienia puli każdej koparki, w tym nazwę użytkownika puli, która w pulach solo jest zwykle Twoim adresem wypłat. Aby znaleźć koparki, łączy się z każdym adresem w tych sieciach; urządzenia, które nie są koparkami, nie są raportowane. Działa tylko do odczytu: nigdy nie loguje się do koparki, nie pyta o hasła koparek i nie zmienia żadnych ustawień. Nie otwiera portów.',
  fr_FR:
    "L'agent local de Splash Monitor, un tableau de bord hébergé par Splash Pool ; il nécessite un compte Splash Monitor. Il recherche les mineurs sur les réseaux que vous choisissez, les lit une fois par minute et envoie les relevés à votre compte sur monitor.splashpool.us, quel que soit le pool sur lequel ils minent : l'adresse IP locale, le nom d'hôte, le modèle, le hashrate, les températures et les réglages de pool de chaque mineur, y compris le nom d'utilisateur du pool, qui sur les pools solo est généralement votre adresse de paiement. Pour trouver les mineurs, il contacte chaque adresse de ces réseaux ; les appareils qui ne sont pas des mineurs ne sont pas signalés. Il est en lecture seule : il ne se connecte jamais à un mineur, ne demande jamais de mot de passe de mineur et ne modifie aucun réglage. Il n'ouvre aucun port.",
}
