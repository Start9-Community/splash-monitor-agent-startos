<p align="center">
  <img src="icon.svg" alt="Splash Monitor Agent Logo" width="21%">
</p>

# Splash Monitor Agent on StartOS

> Everything not listed in this document should behave the same as upstream Splash Monitor Agent.
> If a feature, setting, or behavior is not mentioned here, the upstream
> documentation is accurate and fully applicable — see the Documentation section of
> `instructions.md` for links.

The local agent for [Splash Monitor](https://monitor.splashpool.us), a hosted service run by Splash Pool: it scans the networks the user chooses for miners, reads them once a minute (read-only) and reports to the user's Monitor account at monitor.splashpool.us. It does nothing without that account; there is no local dashboard. What it sends and what it contacts is listed in [Network Access and Interfaces](#network-access-and-interfaces). Upstream: [splashpool-us/splash-monitor-agent](https://github.com/splashpool-us/splash-monitor-agent).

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
| Arch         | x86_64, aarch64 (the aarch64 build is untested on hardware)                       |
| Entrypoint   | The image's own (`node agent/index.mjs`), run as the image user `node` (uid 1000) |
| Subcontainer | `agent-sub`: the oneshot `chown` (as root), then the daemon `agent`               |

The image's Docker `HEALTHCHECK` is not used; the package's own check reads the same files (see [Health Checks](#health-checks)).

## Volume and Data Layout

Two volumes: the agent's state, and the package's own settings.

| Volume    | Mounted at  | Contents                                                                                                              |
| --------- | ----------- | --------------------------------------------------------------------------------------------------------------------- |
| `main`    | `/data`     | Agent state (`AGENT_STATE_DIR`): `secret` (turns MAC addresses into anonymous device IDs), `status.json`, `heartbeat` |
| `startos` | not mounted | `store.json`: the pairing token and the networks to scan                                                              |

StartOS mounts volumes root-owned, so on every start the `chown` oneshot runs `chown -R 1000:1000 /data` as root before the agent, which runs as uid 1000, starts. If `chown` fails the agent does not start; the oneshot's error is in the service log.

## File Models

The package owns one file and reads two the agent writes. The agent has no config file; its settings arrive as environment variables.

- **`store.json`** (`startos` volume, JSON): `agentToken` and `scanSubnets`. Written only by the **Set up agent** action, which stores the token trimmed and the networks normalized (host bits cleared, duplicates dropped, comma-joined). Never rewritten otherwise; a hand edit survives but is not validated, and an invalid `scanSubnets` makes the agent exit with code 3 on start.
- **`status.json`** and **`heartbeat`** (`main` volume): written by the agent after each report; the package only reads them for the health check.

Environment variables set by the package on every start (from `store.json`, read reactively, so changing it restarts the daemon): `AGENT_TOKEN`, `SCAN_SUBNETS`, plus the fixed `AGENT_URL=https://monitor.splashpool.us` and `AGENT_STATE_DIR=/data`. All other upstream variables (`AGENT_POLL_SECONDS`, `AGENT_SCAN_MINUTES`, `AGENT_DETECT_POOLS`, the `NETDIFF_*` and `RELAY_*` options) are left at upstream defaults and cannot be set from StartOS.

## Dependencies

None.

## Network Access and Interfaces

The package exposes no interfaces and opens no ports. The agent only connects out, read-only, never logging in to a device or sending a command that changes one.

**What it contacts** (upstream defaults; none of the intervals can be changed from StartOS):

| Target                                                | When                                                                                                 | What                                                                                                                                                                                                                 |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Every address in `SCAN_SUBNETS`                       | every 30 min (`AGENT_SCAN_MINUTES`), or when Monitor's reply asks for a rescan (at most every 5 min) | HTTP GET to port 80 (AxeOS info path, then `/`: the first 64 KB is matched in memory against known miner web UIs and dropped) and a CGMiner `version` command on TCP 4028. Non-miners are contacted but not reported |
| Each miner found                                      | every 60 s (`AGENT_POLL_SECONDS`)                                                                    | HTTP GETs of a fixed path list and the nine read-only CGMiner commands (`version`, `summary`, `stats`, `estats`, `pools`, `devs`, `devdetails`, `temps`, `fans`)                                                     |
| Each miner's fallback pool (LAN or internet)          | every 10 min per host:port                                                                           | A TCP connect, closed at once; nothing is sent (`agent/poolcheck.mjs`)                                                                                                                                               |
| Pool apps on private addresses that a miner points at | every 30 min per host (`AGENT_DETECT_POOLS`, on)                                                     | HTTP GETs of a fixed port/path list identifying Public Pool, DATUM Gateway, Splash Pool, Splash Proxy and AxeDGB (`agent/poolapps.mjs`). Public pool hosts are never probed                                          |
| monitor.splashpool.us                                 | every 60 s                                                                                           | HTTPS POST of the report below, `Authorization: Bearer <token>`                                                                                                                                                      |

**What it sends to Monitor** (`POST /api/agent/ingest`, `agent/agent.mjs`), all linked to the account the token belongs to:

- **Readings, per miner read:** local IP, hostname, model, ASIC, algorithm, firmware, hashrate, temperatures, fans, errors, and both pool slots' host, port, protocol, username and SV2 authority key. On solo pools the pool username is usually the user's payout address.
- **Found devices, per device seen but not read** (a recognised miner web UI with the API off or behind a login, or an unrecognised device answering on 4028): local IP, brand guess, state, which of ports 80 and 4028 answered, and the web page title (at most 80 characters).
- **Samples, on request:** when Monitor's reply asks for one (one device per post, only a device already reported), the replies to the nine CGMiner commands and the web status, scrubbed first by `agent/scrub.mjs` (MACs, serials, IPv4/IPv6 addresses, hostnames, Wi-Fi names, pool hosts and users, passwords and wallet addresses).
- **Check-ins, per miner read:** model, firmware, protocol, and whether the reading parsed and looked sane, for Splash Pool's public list of supported miners. No IP, device key or address.
- **Pool apps:** per pool address on a private network, the app type, version, role, host and port; for Splash Proxy also the pool it forwards to.
- **Fallback pool results:** whether each fallback host:port answered.

Device keys are an HMAC of the miner's MAC (or IP when no MAC is readable) with the `secret` on the `main` volume, so Monitor never receives MACs. Off in this package because their variables are not set: network difficulty from the user's own nodes (`NETDIFF_*`) and relaying LAN pool data to Monitor (`RELAY_*`).

The service container sits behind StartOS's NAT bridge and sees only its own `10.0.3.x` network, so interface detection would find no miners; the package therefore always sets `SCAN_SUBNETS`, which makes the agent scan exactly those networks by unicast through the NAT.

## Installation and First-Run Flow

Upstream asks for an `agent.env` file; on StartOS the user enters the token and networks in the **Set up agent** action instead. A critical task created at install blocks the service from starting until that action has been run. On first start the agent creates its `secret` in `/data`, scans the configured networks, and posts its first report; the health check turns green once Monitor accepts it.

## Actions

One user-facing action.

**Set up agent** (`set-up-agent`): pairs the agent and sets the networks to scan.

- **When to run it:** at install (the critical task), when Monitor reports the token as refused, after creating a new token, or when miners are on a network not yet listed.
- **What it changes:** `agentToken` and `scanSubnets` in `store.json`. If the service is running, the daemon restarts within seconds with the new environment.
- **Validation:** the token must match the agent's token format (`smagent_` + 20–200 base64url characters). The networks are checked with a port of the agent's own `parseScanSubnets`: private RFC 1918 ranges only, nothing larger than `/22`, at most 8 networks, at least one. A rejected value never reaches the agent.
- **Cost:** instant. If the service is running, the agent restarts and rescans; the health check reads _starting_ until its next report reaches Monitor, normally within a minute.
- **Repeat safety:** safe to repeat; saving the same values changes nothing.
- **Outputs:** none.

## Tasks

One task.

- **Raised when:** `store.json` has no pairing token: at install, and again on any init (including after a restore) if the token is missing.
- **Severity:** critical; the service cannot start until it is cleared.
- **Cleared by:** running **Set up agent** successfully. It returns only if the token is removed from `store.json`.

## Health Checks

One check, **Monitor connection** (the `agent` daemon's readiness), read from the agent's `status.json` and `heartbeat` in `/data`. It polls every 5 s while starting and every 30 s otherwise. There is no fixed grace period: it stays _starting_ until the first report with the current token is accepted, so a slow first scan never shows as a failure.

| Result   | Message                                              | Meaning / what to do                                                                                                           |
| -------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| starting | Waiting for the first report to Monitor              | No report with the current token yet. The first one follows the first scan; normally under a minute.                           |
| success  | Connected to monitor.splashpool.us                   | Monitor accepted a report with the current token within the last 10 minutes (the upstream image's own healthy rule).           |
| failure  | Monitor refused the pairing token…                   | Monitor answered 401/403: the token was deleted or is wrong. Create a new one and run **Set up agent**.                        |
| failure  | Cannot reach monitor.splashpool.us: …                | The last post failed: `fetch failed` for no route or DNS, or the HTTP status Monitor returned. The agent retries every minute. |
| failure  | No report has reached Monitor in the last 10 minutes | The agent was connected but its loop has stalled. Restart the service; check the logs.                                         |

The check compares the token fingerprint in `status.json` (the agent's `tokenId`, a SHA-256 prefix) with the current token's, so a status left over from an earlier token is never shown as connected. Successful reports are not logged by the agent; failures are (`post failed: …`, `post: HTTP …`). Each scan logs `scan <networks>: N addresses, M miners, …`.

## Backups and Restore

Both volumes are copied wholesale (`ofVolumes('main', 'startos')`). A restore brings back the token, the networks, and the agent's `secret`, so miners keep their device IDs on Monitor. Nothing needs re-entering after a restore.

## Limitations and Differences

What differs from running the upstream agent with Docker, and what has not been verified.

1. The aarch64 build has not been tested on ARM hardware; only x86_64 has been installed and run on a StartOS server.
2. Interface detection is never used: the agent scans only the networks listed in **Set up agent**.
3. Upstream's optional settings (poll and scan intervals, pool app detection switch, `NETDIFF_*`, `RELAY_*`) cannot be set; upstream defaults apply.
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
