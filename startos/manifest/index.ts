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
          'ghcr.io/splashpool-us/splash-monitor-agent:1.13.0@sha256:a1b3d57afb9d63df2d24bbd0ab0367b3787ca3033e1b40a36e4f95ad11665e7f',
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
