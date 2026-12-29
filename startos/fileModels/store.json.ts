import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const shape = z.looseObject({
  agentToken: z.string().optional().catch(undefined),
  scanSubnets: z.string().optional().catch(undefined),
  /** Pool app detection; on unless turned off. */
  detectPools: z.boolean().optional().catch(undefined),
})

export const storeJson = FileHelper.json(
  { base: sdk.volumes.startos, subpath: 'store.json' },
  shape,
)
