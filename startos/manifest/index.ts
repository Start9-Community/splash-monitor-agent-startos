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
          'ghcr.io/splashpool-us/splash-monitor-agent:1.14.0@sha256:b8e8f4110d8faf1b5ccd81958d1489548bd7acc019067b75a39ce7d14390623d',
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
