import { createHash } from 'node:crypto'

export const monitorUrl = 'https://monitor.splashpool.us'
export const agentStateDir = '/data'
/** The image's `node` user, which the agent runs as. */
export const agentUid = 1000
/** Used when the server's own network can't be read (see `suggestScanSubnets`). */
export const defaultScanSubnets = '192.168.1.0/24'

/** Matches the agent's TOKEN_RE (agent/statefile.mjs). */
export const tokenPattern = 'smagent_[A-Za-z0-9_-]{20,200}'

/** The agent's own fingerprint of a token (agent/statefile.mjs `tokenId`), as written to status.json. */
export const tokenId = (token: string) =>
  createHash('sha256').update(token).digest('hex').slice(0, 16)

/** Age after which the agent's container HEALTHCHECK (agent/healthcheck.mjs) reports unhealthy. */
export const heartbeatMaxAgeMs = 10 * 60 * 1000

const MAX_SCAN_SUBNETS = 8
const MAX_SCAN_HOSTS = 1024

function ipToInt(ip: string): number | null {
  const p = ip.split('.')
  if (p.length !== 4) return null
  let n = 0
  for (const x of p) {
    if (!/^\d{1,3}$/.test(x) || Number(x) > 255) return null
    n = n * 256 + Number(x)
  }
  return n
}

const intToIp = (n: number) =>
  [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.')

function isPrivateIPv4(ip: string): boolean {
  const n = ipToInt(ip)
  if (n == null) return false
  return (
    n >>> 24 === 10 ||
    n >>> 20 === ((172 << 4) | 1) ||
    n >>> 16 === ((192 << 8) | 168)
  )
}

export type ScanSubnetsError =
  | { kind: 'too-many'; count: number }
  | { kind: 'not-a-network'; part: string }
  | { kind: 'larger-than-16'; part: string }
  | { kind: 'too-large'; part: string; addresses: number }
  | { kind: 'not-private'; part: string }

/**
 * Port of the agent's `parseScanSubnets` (agent/net.mjs): the agent exits with code 3 on any value this rejects.
 * Returns the normalized networks, host bits cleared and duplicates dropped.
 */
export function parseScanSubnets(
  text: string,
): { subnets: string[] } | { error: ScanSubnetsError } {
  const parts = text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  if (parts.length > MAX_SCAN_SUBNETS)
    return { error: { kind: 'too-many', count: parts.length } }
  const subnets: string[] = []
  for (const part of parts) {
    const m = /^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/.exec(part)
    const base = m ? ipToInt(m[1]) : null
    const bits = m ? Number(m[2]) : NaN
    if (!m || base == null || bits > 32)
      return { error: { kind: 'not-a-network', part } }
    if (bits < 16) return { error: { kind: 'larger-than-16', part } }
    if (bits < 22)
      return { error: { kind: 'too-large', part, addresses: 2 ** (32 - bits) } }
    const size = 2 ** (32 - bits)
    const net = Math.floor(base / size) * size
    if (!isPrivateIPv4(intToIp(net)) || !isPrivateIPv4(intToIp(net + size - 1)))
      return { error: { kind: 'not-private', part } }
    const cidr = `${intToIp(net)}/${bits}`
    if (!subnets.includes(cidr)) subnets.push(cidr)
  }
  return { subnets }
}

/**
 * The networks to suggest in "Set up agent": the /24 around each of the server's own private IPv4 addresses, on the
 * gateway the agent's traffic leaves through if it has one, otherwise on any. StartOS gives a service the address but
 * not the prefix length, so /24 is an assumption the user can correct. VPN gateways (`wg*`) and the container bridge
 * are never suggested: miners aren't there. Null when nothing fits.
 */
export function suggestScanSubnets(
  addresses: { ip: string; gateway: string }[],
  outbound: string | null,
): string | null {
  const lan = addresses.filter(
    (a) =>
      isPrivateIPv4(a.ip) && a.gateway !== 'lxcbr0' && !/^wg/.test(a.gateway),
  )
  const preferred = lan.filter((a) => a.gateway === outbound)
  const cidrs = (preferred.length ? preferred : lan).map(
    (a) => `${intToIp(Math.floor(ipToInt(a.ip)! / 256) * 256)}/24`,
  )
  const unique = [...new Set(cidrs)].slice(0, MAX_SCAN_SUBNETS)
  return unique.length ? unique.join(',') : null
}

/**
 * The server's own address on the home network: a private IPv4 address on the gateway the agent's traffic leaves
 * through if it has one, otherwise the first. Never a VPN gateway (`wg*`) or the container bridge. Null when none fits.
 */
export function pickServerIp(
  addresses: { ip: string; gateway: string }[],
  outbound: string | null,
): string | null {
  const lan = addresses.filter(
    (a) =>
      isPrivateIPv4(a.ip) && a.gateway !== 'lxcbr0' && !/^wg/.test(a.gateway),
  )
  return (lan.find((a) => a.gateway === outbound) ?? lan[0])?.ip ?? null
}

export { MAX_SCAN_HOSTS, MAX_SCAN_SUBNETS }
