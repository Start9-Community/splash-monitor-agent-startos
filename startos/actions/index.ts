import { sdk } from '../sdk'
import { setUpAgent } from './setUpAgent'

export const actions = sdk.Actions.of().addAction(setUpAgent)
