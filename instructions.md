# Splash Monitor Agent

## Documentation

- [Splash Monitor agent README](https://github.com/splashpool-us/splash-monitor-agent/blob/main/agent/README.md) — what the agent reads from your miners and what it sends to Monitor.

## What you get on StartOS

The agent runs in the background on your server. It has no web page of its own: you see your miners on your Splash Monitor dashboard at monitor.splashpool.us. Monitor works with your miners whichever pool they mine on.

The service page shows a **Monitor connection** check, which turns green once the agent's reports are reaching your Monitor account.

The agent sends reports to Splash Pool's hosted service, monitor.splashpool.us, using your account's pairing token. It starts scanning before Monitor checks the token.

## What the agent sends to Splash Monitor

- **Scan summaries:** the network ranges scanned, the time of the scan and how many miners it found.
- **Miner readings:** a stable device ID, local IP address, hostname, model, firmware, hashrate, temperatures, fan speeds and errors. For primary and fallback pools, the agent sends the address, port, protocol, username and public key where available, and on some miners whether each pool is working and when it last got a share. On solo pools the username is usually your payout address.
- **Devices the agent can't read:** a local IP address, a brand guess if available, which of ports 80 and 4028 answered and the web page title if available. A device that answers on port 4028 can be reported even if the agent can't confirm it's a miner.
- **Miners that need a password:** the miner's local IP address and whether its password is missing or wrong. The agent never sends the password back to Monitor.
- **Samples when Monitor requests one:** replies from a discovered device's mining API and a summary of its web response. The agent filters common identifiers and credentials, but the sample can still contain identifying information.
- **Compatibility check-ins:** model, firmware, how the agent read the device and whether the reading was valid. Splash Pool uses these for its public supported-miner list. Check-ins have no device ID or IP address field, but they go in the same report as your miner readings.
- **Pool app checks:** the hosts checked on your network, detected apps and their ports and versions when available. For Splash Proxy and Splash's LAN relays, the report includes the address of the pool they forward to.
- **Splash Proxy status:** if your miners use a Splash Proxy, whether it is connected to its pool, when the connection last dropped, its uptime and total hashrate, and how many miners are connected. For up to 32 of those miners, the agent sends the worker name, local IP address, hashrate and share counts. It leaves out payout addresses.
- **Pool connection checks:** the addresses and ports of the pools tested, and whether each answered.

## What the agent contacts

- **Hosts in Networks to scan:** the agent looks for miners at startup and about every 30 minutes, or sooner after failed reads or when Monitor requests a rescan. It uses ports 80 and 4028 and can also contact non-miners, such as a router or a NAS.
- **Miners it found:** read-only requests about every minute.
- **Fallback pools, and a miner's main pool while it is on its fallback:** about every 10 minutes the agent opens a TCP connection and closes it without sending application data. These pools can be on your network or on the internet.
- **Local hosts named in miners' pool settings:** requests to recognise pool apps, normally about every 30 minutes. If it finds a Splash Proxy, it reads the proxy's status page about every minute. Both kinds of pool checks can contact hosts outside Networks to scan.

It never changes a setting on a device, and it opens no ports on your server. It logs in to a miner only if you enter that miner's password on Monitor (see [Miners that need a password](#miners-that-need-a-password)).

## Getting set up

1. Sign in at [monitor.splashpool.us](https://monitor.splashpool.us).
2. Open **Setup**, choose **StartOS**, and copy the agent token it shows you (it starts with `smagent_`).
3. On this service's page in StartOS, run the **Set up agent** action.
4. Paste the token into **Pairing token**.
5. Check **Networks to scan**. It suggests your server's own network, or `192.168.1.0/24` if the server's network can't be read. If your miners are on a different network (for example `192.168.0.x` or `10.0.0.x`), enter that network instead. List only networks you want the agent to scan, up to 8 separated by commas.
6. Save, then start the service.

The first report follows the first scan. **Monitor connection** turns green once Monitor accepts a report, and any miners the agent read appear on the Monitor dashboard.

## Using Splash Monitor Agent

### Set up agent

Run **Set up agent** again whenever you want to use a new token or change which networks are scanned. The form shows your current values; change either one and save. If the service is running, it restarts with the new settings.

Networks must be private home ranges (`10.x`, `172.16–31.x` or `192.168.x`), each no larger than `/22` (1,024 addresses). The form tells you if a value doesn't fit.

### Miners that need a password

Miners on AxeOS 2.16 or later can be set to need a password before they answer. Monitor shows such a miner as "Password needed". To read it, enter its password on the miner's row on the Monitor dashboard. Monitor passes the password to the agent, which keeps it on this server and uses it only to read that miner. AxeOS doesn't support HTTPS, so the password crosses your home network unencrypted. Backups of this service include saved passwords.

### If the connection check is red

- **Monitor refused the pairing token**: the token was deleted or mistyped. Create a new one on Monitor's Setup page and run **Set up agent** with it.
- **Cannot reach monitor.splashpool.us**: your server can't reach the internet, or Monitor is briefly unavailable. The agent keeps trying every minute.
- **Connected, but no miners on the dashboard**: check that **Networks to scan** matches the network your miners are on.

## Limitations

The agent keeps a secret on this server to give each miner a stable device ID. Backups include the secret. If you uninstall the service without restoring a backup, the reinstalled agent gets a new secret and your miners appear on Monitor as new devices; remove the old entries from the dashboard.
