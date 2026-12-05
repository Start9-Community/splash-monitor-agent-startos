import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

/** Written by the agent (agent/statefile.mjs `writeStatus`); the package only reads it. */
const shape = z.looseObject({
  tokenId: z.string().nullable().catch(null),
  connectedAt: z.number().nullable().catch(null),
  lastPost: z
    .looseObject({
      at: z.number(),
      ok: z.boolean(),
      status: z.number().nullable(),
      error: z.string().nullable(),
    })
    .nullable()
    .catch(null),
})

export const agentStatus = FileHelper.json(
  { base: sdk.volumes.main, subpath: 'status.json' },
  shape,
)

/** Epoch ms of the agent's last accepted report (agent/index.mjs `beat`). */
export const agentHeartbeat = FileHelper.string({
  base: sdk.volumes.main,
  subpath: 'heartbeat',
})
