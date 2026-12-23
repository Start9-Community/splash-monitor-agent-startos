# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

## This repo

- `parseScanSubnets` and `tokenId` in `startos/utils.ts` are ports of the agent's own code
  (`agent/net.mjs`, `agent/statefile.mjs`); change them only to follow upstream, or the action
  accepts values the agent exits on (code 3), or the health check never matches the agent's status.
- Keep the `chown` oneshot for `/data` ownership; don't replace it with an `idmap` on the volume
  mount. StartOS applies a volume-mount idmap from inside the service container, where the kernel
  refuses it (`open_tree_attr IDMAP: Operation not permitted`), and the daemon never starts.
