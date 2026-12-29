import { agentHeartbeat, agentStatus } from './fileModels/agentStatus'
import { storeJson } from './fileModels/store.json'
import { homeAppsEnv, serverIp } from './homeApps'
import { i18n } from './i18n'
import { sdk } from './sdk'
import {
  agentStateDir,
  agentUid,
  heartbeatMaxAgeMs,
  monitorUrl,
  tokenId,
} from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  const agentToken = await storeJson.read((s) => s.agentToken).const(effects)
  const scanSubnets = await storeJson.read((s) => s.scanSubnets).const(effects)
  if (!agentToken || !scanSubnets)
    throw new Error(i18n('Agent is not set up: run the "Set up agent" action'))

  const currentTokenId = tokenId(agentToken)
  const detectPools =
    (await storeJson.read((s) => s.detectPools).const(effects)) ?? true
  // Off: StartOS is not asked where the pool apps are, and the agent is told there are none.
  const homeApps = detectPools ? await homeAppsEnv(effects) : 'none'
  const homeIp = await serverIp(effects)

  const agentSub = sdk.SubContainer.of(
    effects,
    { imageId: 'agent' },
    sdk.Mounts.of().mountVolume({
      volumeId: 'main',
      subpath: null,
      mountpoint: agentStateDir,
      readonly: false,
    }),
    'agent-sub',
  )

  return sdk.Daemons.of(effects)
    .addOneshot('chown', {
      subcontainer: agentSub,
      exec: {
        command: ['chown', '-R', `${agentUid}:${agentUid}`, agentStateDir],
        user: 'root',
      },
      requires: [],
    })
    .addDaemon('agent', {
      subcontainer: agentSub,
      exec: {
        command: sdk.useEntrypoint(),
        env: {
          AGENT_TOKEN: agentToken,
          SCAN_SUBNETS: scanSubnets,
          AGENT_URL: monitorUrl,
          AGENT_STATE_DIR: agentStateDir,
          AGENT_HOME_APPS: homeApps,
          AGENT_DETECT_POOLS: detectPools ? 'on' : 'off',
          // This package is read-only: never let a settings file in the volume turn miner control on.
          AGENT_MINER_CONTROL: 'off',
          ...(homeIp ? { AGENT_HOME_IP: homeIp } : {}),
        },
      },
      ready: {
        display: i18n('Monitor connection'),
        trigger: sdk.trigger.statusTrigger(30_000, { starting: 5_000 }),
        fn: () => checkConnection(currentTokenId),
      },
      requires: ['chown'],
    })
})

async function checkConnection(currentTokenId: string) {
  const status = await agentStatus.read().once()
  if (!status || status.tokenId !== currentTokenId) {
    return {
      result: 'starting' as const,
      message: i18n('Waiting for the first report to Monitor'),
    }
  }
  const beat = Number(await agentHeartbeat.read().once())
  const fresh =
    status.connectedAt !== null &&
    Number.isFinite(beat) &&
    Date.now() - beat < heartbeatMaxAgeMs
  if (fresh) {
    return {
      result: 'success' as const,
      message: i18n('Connected to monitor.splashpool.us'),
    }
  }
  const last = status.lastPost
  if (!last) {
    return {
      result: 'starting' as const,
      message: i18n('Waiting for the first report to Monitor'),
    }
  }
  if (last.status === 401 || last.status === 403) {
    return {
      result: 'failure' as const,
      message: i18n(
        'Monitor refused the pairing token. Create a new token on the Setup page at monitor.splashpool.us and run "Set up agent".',
      ),
    }
  }
  if (last.ok) {
    return {
      result: 'failure' as const,
      message: i18n('No report has reached Monitor in the last 10 minutes'),
    }
  }
  return {
    result: 'failure' as const,
    message: i18n('Cannot reach monitor.splashpool.us: ${reason}', {
      reason:
        last.status !== null ? `HTTP ${last.status}` : (last.error ?? '?'),
    }),
  }
}
