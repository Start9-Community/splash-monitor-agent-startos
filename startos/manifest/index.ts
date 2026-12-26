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
          'ghcr.io/splashpool-us/splash-monitor-agent:1.16.0@sha256:58fd1c642f62acbabc946cdc9dc2ee5bebe9b66e7dc92f8303a34652310254b9',
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
