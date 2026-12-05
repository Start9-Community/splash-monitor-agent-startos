# Splash Monitor Agent

## Documentation

- [Splash Monitor agent README](https://github.com/splashpool-us/splash-monitor-agent/blob/main/agent/README.md) — what the agent reads from your miners and what it sends to Monitor.

## What you get on StartOS

The agent runs in the background on your server. It has no web page of its own: you see your miners on your Splash Monitor dashboard at monitor.splashpool.us. Monitor works with your miners whichever pool they mine on.

The service page shows a **Monitor connection** check, which turns green once the agent's reports are reaching your Monitor account.

## Getting set up

1. Sign in at [monitor.splashpool.us](https://monitor.splashpool.us).
2. Open **Setup**, choose **StartOS**, and copy the agent token it shows you (it starts with `smagent_`).
3. On this service's page in StartOS, run the **Set up agent** action.
4. Paste the token into **Pairing token**.
5. Check **Networks to scan**. It is filled in with `192.168.1.0/24`; if your miners are on a different network (for example `192.168.0.x` or `10.0.0.x`), enter that network instead. You can list up to 8 networks, separated by commas.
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
