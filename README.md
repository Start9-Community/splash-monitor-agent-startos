<p align="center">
  <img src="icon.svg" alt="Splash Monitor Agent Logo" width="21%">
</p>

# Splash Monitor Agent on StartOS

> Everything not listed in this document should behave the same as upstream Splash Monitor Agent.
> If a feature, setting, or behavior is not mentioned here, the upstream
> documentation is accurate and fully applicable — see the Documentation section of
> `instructions.md` for links.

The local agent for [Splash Monitor](https://monitor.splashpool.us) discovers miners and sends readings to the hosted dashboard. Viewing reports requires a Splash Monitor account; the agent has no local dashboard. See [Network Access and Interfaces](#network-access-and-interfaces) for its outbound traffic. Upstream: [splashpool-us/splash-monitor-agent](https://github.com/splashpool-us/splash-monitor-agent).

---

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

---

## Image and Container Runtime

The package runs the upstream image unmodified, pinned by tag and digest in `startos/manifest/index.ts`.

| What         | Value                                                                             |
| ------------ | --------------------------------------------------------------------------------- |
| Image        | `ghcr.io/splashpool-us/splash-monitor-agent`, upstream, unmodified                |
| Arch         | x86_64, aarch64                                                                   |
| Entrypoint   | The image's own (`node agent/index.mjs`), run as the image user `node` (uid 1000) |
| Subcontainer | `agent-sub`: the oneshot `chown` (as root), then the daemon `agent`               |

The image's Docker `HEALTHCHECK` is not used; the package's own check reads the same files (see [Health Checks](#health-checks)).

## Volume and Data Layout

Two volumes: the agent's state, and the package's own settings.

| Volume    | Mounted at  | Contents                                                                                                 |
| --------- | ----------- | -------------------------------------------------------------------------------------------------------- |
| `main`    | `/data`     | Agent state (`AGENT_STATE_DIR`): `secret` (used to derive stable device IDs), `status.json`, `heartbeat` |
| `startos` | not mounted | `store.json`: the pairing token and the networks to scan                                                 |

StartOS mounts volumes root-owned, so on every start the `chown` oneshot runs `chown -R 1000:1000 /data` as root before the agent, which runs as uid 1000, starts. If `chown` fails the agent does not start; the oneshot's error is in the service log.

## File Models

The package owns one file and reads two the agent writes. The agent has no config file; its settings arrive as environment variables.

- **`store.json`** (`startos` volume, JSON): `agentToken` and `scanSubnets`. Written only by the **Set up agent** action, which stores the token trimmed and the networks normalized (host bits cleared, duplicates dropped, comma-joined). Never rewritten otherwise; a hand edit survives but is not validated, and an invalid `scanSubnets` makes the agent exit with code 3 on start.
- **`status.json`** and **`heartbeat`** (`main` volume): written by the agent after each report; the package only reads them for the health check.

Environment variables set by the package on every start (from `store.json`, read reactively, so changing it restarts the daemon): `AGENT_TOKEN`, `SCAN_SUBNETS`, `AGENT_DETECT_POOLS` (the **Pool app detection** switch in **Set up agent**, on by default), `AGENT_HOME_APPS` and `AGENT_HOME_IP` (read from StartOS, see below), plus the fixed `AGENT_MINER_CONTROL=off`, `AGENT_URL=https://monitor.splashpool.us` and `AGENT_STATE_DIR=/data`. All other upstream variables (`AGENT_POLL_SECONDS`, `AGENT_SCAN_MINUTES`, the `NETDIFF_*` and `RELAY_*` options) are left at upstream defaults and cannot be set from StartOS.

## Dependencies

None.

## Network Access and Interfaces

The package exposes no interfaces and opens no ports. The service container sees its own `10.0.3.x` network behind StartOS's NAT bridge, so the package uses `SCAN_SUBNETS` instead of interface detection. This limits discovery, not the pool checks. See [the data disclosure in `instructions.md`](instructions.md#what-the-agent-sends-to-splash-monitor) for what Monitor receives.

| Target                                                                                         | When                                                                                          | Outbound traffic                                                                                                                                                                                                                           |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Hosts in `SCAN_SUBNETS`                                                                        | At startup, about 2 min after the first scan ends, then about every 30 min or on early rescan | HTTP GETs on port 80 and, if needed, CGMiner `version` on TCP 4028. The agent skips its own addresses.                                                                                                                                     |
| Known miners                                                                                   | About every 60 s                                                                              | Fixed HTTP GETs or read-only CGMiner commands, depending on the device.                                                                                                                                                                    |
| Distinct fallback pools, and a miner's main pool while it is on its fallback (LAN or internet) | At most every 10 min per host and port                                                        | A TCP connection without application data (`agent/poolcheck.mjs`).                                                                                                                                                                         |
| Local pool hosts named in miner settings                                                       | About every 30 min per host by default                                                        | HTTP GETs of fixed status paths on private, loopback or link-local IPv4 addresses (`agent/poolapps.mjs`), including Splash's LAN relays on ports 34346 and 34347.                                                                          |
| Supported apps on miners' local pool hosts                                                     | Each read cycle                                                                               | HTTP GETs of node and block status pages (`agent/poolapps.mjs`): DATUM gateway, AxeDGB, FracAttack and the ckpool-type BCH app.                                                                                                            |
| Local pool hosts with an unknown app                                                           | Normally daily per host and pool port, and on a report request                                | TCP connects to common web ports and the pool port plus one, then up to 40 HTTP GETs of fixed paths (`agent/appreport.mjs`). Never the pool port itself.                                                                                   |
| Public Pool on this server, if installed                                                       | Each read cycle; the address is looked up again about every 5 min while it does not answer    | HTTP GET of `/api/info` at the address StartOS gives for Public Pool on the internal bridge (`startos/homeApps.ts`, `agent/homeapps.mjs`). The package sets `AGENT_HOME_APPS`, so the agent does not search its own container or loopback. |
| Splash Proxies on miners' local pool hosts                                                     | Each read cycle                                                                               | HTTP GET of `/status` on port 34256 (`agent/poolapps.mjs`).                                                                                                                                                                                |
| `monitor.splashpool.us`                                                                        | After each read cycle                                                                         | HTTPS `POST /api/agent/ingest` with the account's pairing token.                                                                                                                                                                           |

The agent derives device IDs with an HMAC of the miner's MAC address if available, otherwise its IP address. The HMAC key is `secret` on the `main` volume. Miner control (`AGENT_MINER_CONTROL`, LuxOS `groupquota`: the agent's only command that changes a miner) is off: the package sets `AGENT_MINER_CONTROL=off`, which overrides any settings file, and does not run the settings page that could turn it on. Optional network difficulty (`NETDIFF_*`) and LAN relay (`RELAY_*`) are off because the package sets neither.

## Installation and First-Run Flow

Upstream asks for an `agent.env` file; on StartOS the user enters the token and networks in the **Set up agent** action instead. A critical task created at install blocks the service from starting until that action has been run. On first start the agent creates its `secret` in `/data`, scans the configured networks, and posts its first report; the health check turns green once Monitor accepts it.

## Actions

One user-facing action.

**Set up agent** (`set-up-agent`): pairs the agent and sets the networks to scan.

- **When to run it:** at install (the critical task), when Monitor reports the token as refused, after creating a new token, or when miners are on a network not yet listed.
- **What it changes:** `agentToken` and `scanSubnets` in `store.json`.
- **Validation:** the token must match the agent's token format (`smagent_` + 20–200 base64url characters). The networks are checked with a port of the agent's own `parseScanSubnets`: private RFC 1918 ranges only, nothing larger than `/22`, at most 8 networks, at least one. A rejected value never reaches the agent.
- **Suggested networks:** until networks are saved, the form offers up to eight distinct `/24` ranges based on the StartOS `admin` host's private IPv4 addresses. It uses the service's outbound gateway if that gateway has a candidate, otherwise it considers other gateways. WireGuard and the container bridge are skipped. The admin host exposes addresses, not prefix lengths. If there are no candidates, the form shows `192.168.1.0/24`. Saved networks are never replaced.
- **Cost:** changed settings restart a running agent. The next report follows a full scan, which can take several minutes.
- **Repeat safety:** safe to repeat; saving the same values changes nothing.
- **Outputs:** none.

## Tasks

One task.

- **Raised when:** `store.json` has no pairing token: at install, and again on any init (including after a restore) if the token is missing.
- **Severity:** critical; the service cannot start until it is cleared.
- **Cleared by:** running **Set up agent** successfully. It returns only if the token is removed from `store.json`.

## Health Checks

**Monitor connection** is the `agent` daemon's readiness check. It reads `status.json` and `heartbeat` every 5 s while starting and every 30 s otherwise. There is no fixed grace period: the check waits while there is no report result for the current token, but a failed first report can turn it red. After a restart with the same token, it can still show the previous result until the agent writes status again.

| Result   | Message                                              | Meaning / what to do                                                                                                           |
| -------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| starting | Waiting for the first report to Monitor              | No saved report result for the current token. The first attempt follows the first scan.                                        |
| success  | Connected to monitor.splashpool.us                   | Monitor accepted a report with the current token within the last 10 minutes, even if a more recent attempt failed.             |
| failure  | Monitor refused the pairing token…                   | Monitor answered 401/403. Create a new token and run **Set up agent**.                                                         |
| failure  | Cannot reach monitor.splashpool.us: …                | The last attempt failed. Check the service log for the network error or HTTP status. The agent retries on the next read cycle. |
| failure  | No report has reached Monitor in the last 10 minutes | No fresh heartbeat after a successful report. Check the logs, and restart the service if the agent has stopped reporting.      |

The check compares the token fingerprint in `status.json` (the agent's `tokenId`, a SHA-256 prefix) with the current token's, so a status left over from an earlier token is never shown as connected. Successful reports are not logged by the agent; failures are (`post failed: …`, `post: HTTP …`). Each scan logs `scan <networks>: N addresses, M miners, …`.

## Backups and Restore

Both volumes are copied wholesale (`ofVolumes('main', 'startos')`). A restore brings back the token, the networks, and the agent's `secret`, so miners keep their device IDs on Monitor. Nothing needs re-entering after a restore.

## Limitations and Differences

What differs from running the upstream agent with Docker, and what has not been verified.

1. The 1.13.0 package was tested on a Raspberry Pi 4. This version has not been tested on StartOS on ARM hardware.
2. Interface detection is never used: the agent scans only the networks listed in **Set up agent**.
3. Upstream's optional settings (poll and scan intervals, Miner control, `NETDIFF_*`, `RELAY_*`) cannot be set; upstream defaults apply.
4. The upstream settings page (`agent/ui.mjs`) is not run; the token is entered in the **Set up agent** action.
5. Uninstalling deletes the `secret`. A reinstall without a restore gives the agent a new one, and miners appear on Monitor as new devices.

---

## Quick Reference for AI Consumers

```yaml
package_id: 'splash-monitor-agent'
image: ghcr.io/splashpool-us/splash-monitor-agent
architectures: [x86_64, aarch64]
subcontainers: [agent-sub]
volumes:
  main: /data
  startos: (not mounted)
file_models:
  - startos/store.json
  - main/status.json (read-only, written by the agent)
startos_managed_env_vars:
  - AGENT_TOKEN
  - SCAN_SUBNETS
  - AGENT_URL
  - AGENT_STATE_DIR
dependencies: none
interfaces: {}
actions:
  - set-up-agent
tasks:
  - { action: set-up-agent, severity: critical }
health_checks:
  - agent
```
