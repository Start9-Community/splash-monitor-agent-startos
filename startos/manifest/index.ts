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
          'ghcr.io/splashpool-us/splash-monitor-agent:1.17.0@sha256:cd935a5a0aecf1c7775d5c684411f574cfce281ccda1ebb679229a16edd842c3',
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
