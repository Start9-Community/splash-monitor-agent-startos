# Splash Monitor Agent

## Documentation

- [Splash Monitor agent README](https://github.com/splashpool-us/splash-monitor-agent/blob/main/agent/README.md) — what the agent reads from your miners and what it sends to Monitor.

## What you get on StartOS

The agent runs in the background on your server. It has no web page of its own: you see your miners on your Splash Monitor dashboard at monitor.splashpool.us. Monitor works with your miners whichever pool they mine on.

The service page shows a **Monitor connection** check, which turns green once the agent's reports are reaching your Monitor account.

The agent sends reports to Splash Pool's hosted service, monitor.splashpool.us, using your account's pairing token. It starts scanning before Monitor checks the token.

## What the agent sends to Splash Monitor

- **Scan summaries:** the network ranges scanned, the time of the scan and how many miners it found.
- **Miner readings:** a stable device ID, local IP address, hostname, model, firmware, hashrate, temperatures, fan speeds and errors. For primary and fallback pools, the agent sends the address, port, protocol, username and public key where available. For miners that report a pool list, it also sends the address, port, protocol, username, status and share counts for each reported pool. For LuxOS it includes the pool group names and their shares of the hashrate. On solo pools the username is usually your payout address.
- **Devices the agent can't read:** a local IP address, a brand guess if available, which of ports 80 and 4028 answered, the web page title if available, and whether the device asks for a password. A device that answers on port 4028 can be reported even if the agent can't confirm it's a miner.
- **Samples when Monitor requests one:** replies from a discovered device's mining API and a summary of its web response. The agent filters common identifiers and credentials, but the sample can still contain identifying information.
- **Compatibility check-ins:** model, firmware, how the agent read the device and whether the reading was valid. Splash Pool uses these for its public supported-miner list. Check-ins have no device ID or IP address field, but they go in the same report as your miner readings.
- **Pool app checks:** the hosts checked on your network, detected apps and their ports and versions when available. For Splash Proxy and Splash's LAN relays, the report includes the address of the pool they forward to.
- **Splash Proxy status:** if your miners use a Splash Proxy, whether it is connected to its pool, when the connection last dropped, its uptime and total hashrate, and how many miners are connected. For up to 32 of those miners, the agent sends the worker name, local IP address, hashrate and share counts. The report does not include a separate proxy payout address.
- **Your node:** if your miners use a DATUM gateway, AxeDGB, FracAttack or the BCH solo app on your network, the agent reports whether it could read the app's node status. That status can include whether the node answers, whether it is syncing, its block and header heights, its peer count and whether a block template is ready. For recent blocks the app says it found, the agent sends the hash, height, time and result. It also sends the mining algorithm, worker name, rejection reason, confirmation count and whether the pool forwarded the block when available.
- **Pool apps on this server:** when **Pool app detection** is on, the agent can report Public Pool in Nodes & Pools. It sends your server's private LAN address when available, even if no pool app is installed. If it can't find a LAN address, it uses its own container address when available.
- **Pool apps the agent doesn't know:** if a miner mines to an app on your network that the agent doesn't recognise, it sends the local address and port and a signature: a code made from which status pages the app has, its server software's name and the field names on those pages. When you press **Continue** on the Monitor dashboard, Monitor asks the agent for a report. The agent uploads the report and the pool's local address and port to Monitor for the preview, before you press **Send report**. It filters common credentials and identifiers from the page details, but the preview can still contain identifying information.
- **Miner control:** each report says whether this agent may change a miner's hashrate split. On StartOS it is always off.
- **Pool checks:** the addresses and ports of the fallback pools tested, and of the main pool while a miner is on its fallback, and whether each answered.

## What the agent contacts

- **Hosts in Networks to scan:** the agent looks for miners at startup, checks again about two minutes after the first scan finishes, then scans about every 30 minutes or sooner after failed reads or a request from Monitor. It uses ports 80 and 4028 and can also contact non-miners, such as a router or a NAS.
- **Miners it found:** read-only requests about every minute.
- **Fallback pools, and a miner's main pool while it is on its fallback:** the agent opens a TCP connection at most once every 10 minutes per address and port, then closes it without sending application data. These pools can be on your network or on the internet.
- **Local hosts named in miners' pool settings:** requests to recognise pool apps, normally about every 30 minutes. If it finds a Splash Proxy or a supported pool app that runs on your own node, it reads that app's status pages about every minute. If it doesn't recognise the app, it tries common web ports and the port just above the mining port, checking a fixed list of web pages. It normally does this once a day per pool address and port and again when you ask for a report. All of these pool checks can contact hosts outside Networks to scan.
- **Public Pool on this server, if installed and detection is on:** the agent checks its status page inside the server. It doesn't log in or search this server for other pool apps.

It never logs in to a device or changes a setting, and it opens no ports on your server. (The agent's optional Miner control, which can change a LuxOS miner's hashrate split, is off and can't be turned on in this package.)

## Getting set up

1. Sign in at [monitor.splashpool.us](https://monitor.splashpool.us).
2. Open **Setup**, choose **StartOS**, and copy the agent token it shows you (it starts with `smagent_`).
3. On this service's page in StartOS, run the **Set up agent** action.
4. Paste the token into **Pairing token**.
5. Check **Networks to scan**. The form suggests `/24` ranges based on your server's addresses, or `192.168.1.0/24` if it can't find one. Check that the ranges match your miners' networks and subnet sizes. Enter only the networks you want scanned, up to 8 separated by commas.
6. Review **Pool app detection**. It is on by default and lets the agent send pool app details and your server's private LAN address to Monitor. Turn it off to skip those reports.
7. Save, then start the service.

The first report follows the first scan. **Monitor connection** turns green once Monitor accepts a report, and any miners the agent read appear on the Monitor dashboard.

## Using Splash Monitor Agent

### Set up agent

Run **Set up agent** again to change the token, the networks to scan or **Pool app detection**. If the service is running, it restarts with the new settings.

With **Pool app detection** off, the agent stops reading pool app and node status pages and stops reporting your server's address for Nodes & Pools. Its next accepted report asks Monitor to clear the pool app details. Miner readings and pool connection checks continue.

Networks must be private home ranges (`10.x`, `172.16–31.x` or `192.168.x`), each no larger than `/22` (1,024 addresses). The form tells you if a value doesn't fit.

### If the connection check is red

- **Monitor refused the pairing token**: the token was deleted or mistyped. Create a new one on Monitor's Setup page and run **Set up agent** with it.
- **Cannot reach monitor.splashpool.us**: your server can't reach the internet, or Monitor is briefly unavailable. The agent keeps trying every minute.
- **Connected, but no miners on the dashboard**: check that **Networks to scan** matches the network your miners are on.

## Limitations

The agent keeps a secret on this server to give each miner a stable device ID. Backups include the secret. If you uninstall the service without restoring a backup, the reinstalled agent gets a new secret and your miners appear on Monitor as new devices; remove the old entries from the dashboard.
