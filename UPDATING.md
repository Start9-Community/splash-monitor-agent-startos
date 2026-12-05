# Updating the upstream version

Upstream is the published image `ghcr.io/splashpool-us/splash-monitor-agent`, pinned by tag and
manifest-list digest in `images.agent.source.dockerTag` in `startos/manifest/index.ts`.

## Determining the upstream version

The release version is the `version` field in the upstream repository's `package.json`
(`splashpool-us/splash-monitor-agent`), and the image is tagged with it. List published tags:

```bash
curl -s https://ghcr.io/token?scope=repository:splashpool-us/splash-monitor-agent:pull \
  | jq -r .token \
  | xargs -I{} curl -s -H 'Authorization: Bearer {}' \
      https://ghcr.io/v2/splashpool-us/splash-monitor-agent/tags/list | jq -r '.tags[]'
```

## Applying the bump

1. Get the tag's manifest-list digest and confirm the architectures:
   `docker buildx imagetools inspect ghcr.io/splashpool-us/splash-monitor-agent:<version>`.
2. Set `dockerTag` to `ghcr.io/splashpool-us/splash-monitor-agent:<version>@sha256:<digest>`.
   The package builds `x86_64` and `aarch64` (`arch` in the manifest, `ARCHES := x86 arm` in the
   `Makefile`); if a release drops either platform, remove it from both.
3. If upstream changed `parseScanSubnets` in `agent/net.mjs`, the token format in
   `agent/statefile.mjs`, or the fields of `status.json`, update `startos/utils.ts` and
   `startos/fileModels/agentStatus.ts` to match.
