# Splash Monitor Agent

## Documentation

- [Splash Monitor agent README](https://github.com/splashpool-us/splash-monitor-agent/blob/main/agent/README.md) — what the agent reads from your miners and what it sends to Monitor.

## What you get on StartOS

The agent runs in the background on your server. It has no web page of its own: you see your miners on your Splash Monitor dashboard at monitor.splashpool.us. Monitor works with your miners whichever pool they mine on.

The service page shows a **Monitor connection** check, which turns green once the agent's reports are reaching your Monitor account.

Splash Monitor is a hosted service run by Splash Pool. The agent does nothing without a Monitor account, and everything it reports goes to monitor.splashpool.us, linked to that account.

## What the agent sends to Splash Monitor

- **Every minute, for each miner it can read:** the miner's local IP address, hostname, model, firmware, hashrate, temperatures, fans and errors, and both of its pool settings: pool address, port and username. On solo pools such as Public Pool, the pool username is usually your Bitcoin payout address.
- **For devices that look like miners but can't be read** (API turned off, a login required, or an unrecognised device answering on the miner port 4028): the local IP address, which of ports 80 and 4028 answered, a brand guess, and the title of its web page.
- **When Monitor asks for one,** to add support for a miner it doesn't recognise: a raw readout of that device, with MAC addresses, serial numbers, IP addresses, hostnames, Wi-Fi names, pool usernames and wallet addresses removed first.
- **An anonymous check-in for each miner** (model, firmware, how it was read), which Splash Pool uses for its public list of supported miners.
- **Pool apps your miners use on your network** (Public Pool, DATUM Gateway, Splash Pool or Splash Proxy, including ones on this server): the app and its version, and for Splash Proxy the pool it forwards to.

## What the agent contacts on your network

- **Every 30 minutes, or sooner when Monitor asks for a rescan, every address in Networks to scan:** a web request to port 80, reading the front page of anything that answers to recognise miners, and a connection to port 4028. Devices that are not miners, such as your router or a NAS, are contacted but not reported.
- **Every minute, each miner it found,** with read-only requests.
- **Every 10 minutes, each miner's fallback pool,** which may be on the internet: it opens a connection and closes it without sending anything, so Monitor can warn you if the fallback stops answering.
- **Every 30 minutes, the status page of any pool app on your network that your miners point at.**

It never logs in to a device or changes a setting, and it opens no ports on your server.

## Getting set up

1. Sign in at [monitor.splashpool.us](https://monitor.splashpool.us).
2. Open **Setup**, choose **StartOS**, and copy the agent token it shows you (it starts with `smagent_`).
3. On this service's page in StartOS, run the **Set up agent** action.
4. Paste the token into **Pairing token**.
5. Check **Networks to scan**. It is filled in with `192.168.1.0/24`; if your miners are on a different network (for example `192.168.0.x` or `10.0.0.x`), enter that network instead. You can list up to 8 networks, separated by commas. The agent contacts every address in them, so list only the networks your miners are on.
6. Save, then start the service.

Within a few minutes **Monitor connection** shows _Connected to monitor.splashpool.us_, and your miners appear on the Monitor dashboard.

## Using Splash Monitor Agent

### Set up agent

Run **Set up agent** again whenever you want to use a new token or change which networks are scanned. The form shows your current values; change either one and save. If the service is running, it restarts with the new settings.

Networks must be private home ranges (`10.x`, `172.16–31.x` or `192.168.x`), each no larger than `/22` (1,024 addresses). The form tells you if a value doesn't fit.

### If the connection check is red

- **Monitor refused the pairing token**: the token was deleted or mistyped. Create a new one on Monitor's Setup page and run **Set up agent** with it.
- **Cannot reach monitor.splashpool.us**: your server can't reach the internet, or Monitor is briefly unavailable. The agent keeps trying every minute.
- **Connected, but no miners on the dashboard**: check that **Networks to scan** matches the network your miners are on.

## Limitations

The agent keeps a small private key on this server that turns each miner into a stable, anonymous device ID. Backups include it. If you uninstall the service without restoring a backup, the reinstalled agent gets a new key and your miners appear on Monitor as new devices; remove the old entries from the dashboard.
