import { T } from '@start9labs/start-sdk'
import { sdk } from './sdk'
import { pickServerIp } from './utils'

/**
 * Pool apps on this server whose status page the agent can read (agent/poolapps.mjs `PROBES`), by StartOS package.
 * `hostId` and `internalPort` are the binding that serves the page: Public Pool's web UI (nginx on 80) proxies `/api/`
 * to the pool's API, where the agent reads `/api/info`. They follow public-pool-startos (`startos/interfaces.ts`,
 * `startos/utils.ts`); StartOS picks the port other services reach it on, so it is read here, never assumed.
 * They are written here, not imported: public-pool-startos builds against start-sdk 5 and pulls in bitcoin-core-startos,
 * and this package is on start-sdk 4.1. Import `mainHostId` and `uiPort` from it once the SDK versions match.
 */
const poolPackages = [
  {
    packageId: 'public-pool',
    app: 'public-pool',
    hostId: 'main',
    internalPort: 80,
  },
] as const

/**
 * The agent's AGENT_HOME_APPS (agent/homeapps.mjs `parseToldApps`): `type@address:port` for each installed pool app,
 * or `none`. With it set the agent reads only these and doesn't search its own container, where it could never find
 * another service. `.const()` restarts main when a pool app is installed, removed or moved to another port.
 */
export async function homeAppsEnv(effects: T.Effects): Promise<string> {
  const parts: string[] = []
  for (const p of poolPackages) {
    const address = await sdk.host
      .getBridgeAddress(effects, {
        packageId: p.packageId,
        hostId: p.hostId,
        internalPort: p.internalPort,
        ssl: false,
      })
      .const()
    if (address) parts.push(`${p.app}@${address}`)
  }
  return parts.length ? parts.join(',') : 'none'
}

/**
 * The server's address on the home network, for the agent's AGENT_HOME_IP: Monitor lists this server's pool apps under
 * it. The agent itself only sees its container's address. Read once per start; null when it can't be read, and the
 * agent then reports the container's address as before.
 */
export async function serverIp(effects: T.Effects): Promise<string | null> {
  try {
    const [host, outbound] = await Promise.all([
      sdk.host.get(effects, { packageId: 'start-os', hostId: 'admin' }).once(),
      effects.getOutboundGateway({}).catch(() => null),
    ])
    const addresses = Object.values(host?.bindings ?? {}).flatMap((b) =>
      b.addresses.available.flatMap((a) =>
        a.metadata.kind === 'ipv4' && !a.public
          ? [{ ip: a.hostname, gateway: a.metadata.gateway }]
          : [],
      ),
    )
    return pickServerIp(addresses, outbound)
  } catch (e) {
    console.warn("Could not read the server's address:", e)
    return null
  }
}
