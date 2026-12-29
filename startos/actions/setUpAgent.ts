import { T } from '@start9labs/start-sdk'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import {
  MAX_SCAN_HOSTS,
  MAX_SCAN_SUBNETS,
  ScanSubnetsError,
  defaultScanSubnets,
  parseScanSubnets,
  suggestScanSubnets,
  tokenPattern,
} from '../utils'

const { InputSpec, Value } = sdk

const inputSpec = InputSpec.of({
  agentToken: Value.text({
    name: i18n('Pairing token'),
    description: i18n(
      'The agent token from the Setup page at monitor.splashpool.us (choose StartOS). It starts with smagent_. It links the agent to your Splash Monitor account: everything the agent reports goes to that account.',
    ),
    required: true,
    default: null,
    masked: true,
    placeholder: 'smagent_…',
    patterns: [
      {
        regex: `\\s*${tokenPattern}\\s*`,
        description: i18n(
          'Paste the whole token from Monitor. It starts with smagent_.',
        ),
      },
    ],
  }),
  scanSubnets: Value.text({
    name: i18n('Networks to scan'),
    description: i18n(
      'Private networks your miners are on, comma-separated, for example 192.168.1.0/24. The agent probes every host address except its own, including non-miners. It uses port 80 and, if needed, port 4028. It scans at startup and about every 30 minutes, or sooner if Monitor requests a rescan. At most 8 networks, each no larger than /22.',
    ),
    required: true,
    default: defaultScanSubnets,
    placeholder: defaultScanSubnets,
  }),
  detectPools: Value.toggle({
    name: i18n('Pool app detection'),
    description: i18n(
      'On: the agent reads the status pages of pool apps and nodes on your network (the ones your miners point to, and Public Pool on this server) and sends their status to Monitor. Off: it never reads them, and Monitor deletes what it had. Miners are read either way.',
    ),
    default: true,
  }),
})

/** The server's own network, read from the addresses of the StartOS admin host. Any failure: the fixed default. */
async function suggestedScanSubnets(effects: T.Effects): Promise<string> {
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
    return suggestScanSubnets(addresses, outbound) ?? defaultScanSubnets
  } catch (e) {
    console.warn("Could not read the server's network, using the default:", e)
    return defaultScanSubnets
  }
}

function scanSubnetsMessage(e: ScanSubnetsError): string {
  switch (e.kind) {
    case 'too-many':
      return i18n('Enter at most ${max} networks (you entered ${count}).', {
        max: MAX_SCAN_SUBNETS,
        count: e.count,
      })
    case 'not-a-network':
      return i18n('"${part}" is not a network like 192.168.1.0/24.', {
        part: e.part,
      })
    case 'larger-than-16':
      return i18n('"${part}" is larger than /16.', { part: e.part })
    case 'too-large':
      return i18n(
        '"${part}" has ${addresses} addresses; one network can have at most ${max} (/22). Split it, for example 192.168.0.0/22,192.168.4.0/22.',
        { part: e.part, addresses: e.addresses, max: MAX_SCAN_HOSTS },
      )
    case 'not-private':
      return i18n(
        '"${part}" is not a private network (10.x, 172.16-31.x or 192.168.x).',
        { part: e.part },
      )
  }
}

export const setUpAgent = sdk.Action.withInput(
  'set-up-agent',
  async () => ({
    name: i18n('Set up agent'),
    description: i18n(
      "Pair the agent with your Splash Monitor account. It sends the networks it scans, details of possible miners it cannot read, and miner readings to monitor.splashpool.us. Readings include local IP addresses and pool usernames, which on solo pools are usually your payout address. If you use Splash Proxy, it also sends the proxy's status and data on the miners connected to it. It also sends the status of pool apps and nodes your miners use on your network. See Instructions for the full list.",
    ),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),
  inputSpec,
  async ({ effects }) => {
    const store = await storeJson.read().once()
    return {
      agentToken: store?.agentToken,
      scanSubnets: store?.scanSubnets ?? (await suggestedScanSubnets(effects)),
      detectPools: store?.detectPools ?? true,
    }
  },
  async ({ effects, input }) => {
    const parsed = parseScanSubnets(input.scanSubnets)
    if ('error' in parsed) throw new Error(scanSubnetsMessage(parsed.error))
    if (!parsed.subnets.length)
      throw new Error(i18n('Enter at least one network to scan.'))
    await storeJson.merge(effects, {
      agentToken: input.agentToken.trim(),
      scanSubnets: parsed.subnets.join(','),
      detectPools: input.detectPools,
    })
  },
)
