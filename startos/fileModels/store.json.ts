import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

export const defaultDetectPools = true

const shape = z.looseObject({
  agentToken: z.string().optional().catch(undefined),
  scanSubnets: z.string().optional().catch(undefined),
  detectPools: z
    .boolean()
    .catch(defaultDetectPools)
    .default(defaultDetectPools),
})

export const storeJson = FileHelper.json(
  { base: sdk.volumes.startos, subpath: 'store.json' },
  shape,
)
