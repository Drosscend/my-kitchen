import { defineRule } from '@oxlint/plugins'
import { isImportPath } from '../import_source.ts'

/**
 * The rank of each capability: one may use the Actions, Queries and domain
 * of a capability of a lower rank, never one of its own rank or above, so
 * no two capabilities ever depend on each other (ADR 0015).
 */
const RANKS = new Map([
  ['identity', 0],
  ['households', 1],
  ['inventory', 2],
  ['recipes', 3],
  ['notifications', 3],
  ['cooking', 4],
])

function capabilityOf(path: string) {
  return path.match(/(?:^|\/)src\/([a-z_]+)\//)?.[1]
}

export const capabilityDependencyOrderRule = defineRule({
  meta: {
    type: 'problem',
    docs: { description: 'Keep the dependencies between capabilities one way.' },
    messages: {
      upwardImport:
        '{{from}} cannot import "{{source}}": capabilities depend one way, cooking, recipes or notifications, inventory, households, identity.',
      repositoryImport:
        '{{from}} cannot import "{{source}}": use an Action or a Query of another capability, never its repository.',
    },
  },
  createOnce(context) {
    return {
      ImportDeclaration(node) {
        const source = node.source.value
        const from = capabilityOf(context.filename)
        const to = isImportPath(source) ? source.match(/^#([a-z_]+)\//)?.[1] : undefined
        const fromRank = from === undefined ? undefined : RANKS.get(from)
        const toRank = to === undefined ? undefined : RANKS.get(to)

        if (fromRank === undefined || toRank === undefined || from === to) {
          return
        }

        if (toRank >= fromRank) {
          context.report({ node: node.source, messageId: 'upwardImport', data: { from, source } })
          return
        }

        if (String(source).startsWith(`#${to}/repositories/`)) {
          context.report({
            node: node.source,
            messageId: 'repositoryImport',
            data: { from, source },
          })
        }
      },
    }
  },
})
