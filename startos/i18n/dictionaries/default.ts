export const DEFAULT_LANG = 'en_US'

const dict = {
  // main.ts
  'Monitor connection': 0,
  'Waiting for the first report to Monitor': 1,
  'Connected to monitor.splashpool.us': 2,
  'Monitor refused the pairing token. Create a new token on the Setup page at monitor.splashpool.us and run "Set up agent".': 3,
  'No report has reached Monitor in the last 10 minutes': 4,
  'Cannot reach monitor.splashpool.us: ${reason}': 5,

  // init/requireSetup.ts
  'Paste your pairing token from monitor.splashpool.us before starting the agent': 6,

  // actions/setUpAgent.ts
  'Pairing token': 7,
  'The agent token from the Setup page at monitor.splashpool.us (choose StartOS). It starts with smagent_. It links the agent to your Splash Monitor account: everything the agent reports goes to that account.': 8,
  'Paste the whole token from Monitor. It starts with smagent_.': 9,
  'Networks to scan': 10,
  'Private networks your miners are on, comma-separated, for example 192.168.1.0/24. The agent probes every host address except its own, including non-miners. It uses port 80 and, if needed, port 4028. It scans at startup and about every 30 minutes, or sooner if Monitor requests a rescan. At most 8 networks, each no larger than /22.': 11,
  'Enter at most ${max} networks (you entered ${count}).': 12,
  '"${part}" is not a network like 192.168.1.0/24.': 13,
  '"${part}" is larger than /16.': 14,
  '"${part}" has ${addresses} addresses; one network can have at most ${max} (/22). Split it, for example 192.168.0.0/22,192.168.4.0/22.': 15,
  '"${part}" is not a private network (10.x, 172.16-31.x or 192.168.x).': 16,
  'Set up agent': 17,
  "Pair the agent with your Splash Monitor account. It sends the networks it scans, details of possible miners it cannot read, and miner readings to monitor.splashpool.us. Readings include local IP addresses and pool usernames, which on solo pools are usually your payout address. If you use Splash Proxy, it also sends the proxy's status and data on the miners connected to it. It also sends the status of pool apps and nodes your miners use on your network. See Instructions for the full list.": 18,
  'Enter at least one network to scan.': 19,
  'Pool app detection': 21,
  'On: the agent sends pool app and node status to Monitor, plus this server’s private LAN address when available, even without Public Pool. Off: the agent stops reading and reporting that status and asks Monitor to clear it. Miner readings and pool connection checks continue either way.': 22,

  // main.ts
  'Agent is not set up: run the "Set up agent" action': 20,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
