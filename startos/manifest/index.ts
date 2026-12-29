import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'splash-monitor-agent',
  title: 'Splash Monitor Agent',
  license: 'MIT',
  packageRepo:
    'https://github.com/Start9-Community/splash-monitor-agent-startos',
  upstreamRepo: 'https://github.com/splashpool-us/splash-monitor-agent',
  marketingUrl: 'https://monitor.splashpool.us',
  donationUrl: null,
  description: { short, long },
  volumes: ['main', 'startos'],
  images: {
    agent: {
      source: {
        dockerTag:
          'ghcr.io/splashpool-us/splash-monitor-agent:1.17.1@sha256:71adae56fc04755749807f228e2ec6237d65e90a106060e4f7ca1dcfbb7f4cdd',
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
