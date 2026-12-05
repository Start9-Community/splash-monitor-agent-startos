import { setUpAgent } from '../actions/setUpAgent'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'

export const requireSetup = sdk.setupOnInit(async (effects) => {
  const token = await storeJson.read((s) => s.agentToken).const(effects)
  if (!token) {
    await sdk.action.createOwnTask(effects, setUpAgent, 'critical', {
      reason: i18n(
        'Paste your pairing token from monitor.splashpool.us before starting the agent',
      ),
    })
  }
})
