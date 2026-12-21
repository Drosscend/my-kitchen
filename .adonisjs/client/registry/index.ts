/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

export type { Route, Path } from './schema.d.ts'

const placeholder: any = {}

const routes = {
  'home': {
    methods: ["GET","HEAD"],
    pattern: '/',
    tokens: [[0,"/"]],
    types: placeholder as Registry['home']['types'],
  },
  'features.recipes': {
    methods: ["GET","HEAD"],
    pattern: '/recipe-app',
    tokens: [[0,"recipe-app"]],
    types: placeholder as Registry['features.recipes']['types'],
  },
  'features.expiry': {
    methods: ["GET","HEAD"],
    pattern: '/expiry-dates',
    tokens: [[0,"expiry-dates"]],
    types: placeholder as Registry['features.expiry']['types'],
  },
  'features.shopping': {
    methods: ["GET","HEAD"],
    pattern: '/shopping-list',
    tokens: [[0,"shopping-list"]],
    types: placeholder as Registry['features.shopping']['types'],
  },
  'features.sharing': {
    methods: ["GET","HEAD"],
    pattern: '/household-sharing',
    tokens: [[0,"household-sharing"]],
    types: placeholder as Registry['features.sharing']['types'],
  },
  'features.assistant': {
    methods: ["GET","HEAD"],
    pattern: '/ai-assistant',
    tokens: [[0,"ai-assistant"]],
    types: placeholder as Registry['features.assistant']['types'],
  },
  'up': {
    methods: ["GET","HEAD"],
    pattern: '/up',
    tokens: [[0,"up"]],
    types: placeholder as Registry['up']['types'],
  },
  'health': {
    methods: ["GET","HEAD"],
    pattern: '/health',
    tokens: [[0,"health"]],
    types: placeholder as Registry['health']['types'],
  },
  'legal.show': {
    methods: ["GET","HEAD"],
    pattern: '/legal',
    tokens: [[0,"legal"]],
    types: placeholder as Registry['legal.show']['types'],
  },
  'robots': {
    methods: ["GET","HEAD"],
    pattern: '/robots.txt',
    tokens: [[0,"robots.txt"]],
    types: placeholder as Registry['robots']['types'],
  },
  'sitemap': {
    methods: ["GET","HEAD"],
    pattern: '/sitemap.xml',
    tokens: [[0,"sitemap.xml"]],
    types: placeholder as Registry['sitemap']['types'],
  },
  'inventory.index': {
    methods: ["GET","HEAD"],
    pattern: '/households/:household/inventory',
    tokens: [[0,"households"],[1,"household"],[0,"inventory"]],
    types: placeholder as Registry['inventory.index']['types'],
  },
  'inventory.store': {
    methods: ["POST"],
    pattern: '/households/:household/inventory',
    tokens: [[0,"households"],[1,"household"],[0,"inventory"]],
    types: placeholder as Registry['inventory.store']['types'],
  },
  'inventory.markdown': {
    methods: ["GET","HEAD"],
    pattern: '/households/:household/inventory/markdown',
    tokens: [[0,"households"],[1,"household"],[0,"inventory"],[0,"markdown"]],
    types: placeholder as Registry['inventory.markdown']['types'],
  },
  'inventory.update': {
    methods: ["PATCH"],
    pattern: '/households/:household/inventory/:id',
    tokens: [[0,"households"],[1,"household"],[0,"inventory"],[1,"id"]],
    types: placeholder as Registry['inventory.update']['types'],
  },
  'inventory.adjust': {
    methods: ["POST"],
    pattern: '/households/:household/inventory/:id/adjust',
    tokens: [[0,"households"],[1,"household"],[0,"inventory"],[1,"id"],[0,"adjust"]],
    types: placeholder as Registry['inventory.adjust']['types'],
  },
  'inventory.destroy': {
    methods: ["DELETE"],
    pattern: '/households/:household/inventory/:id',
    tokens: [[0,"households"],[1,"household"],[0,"inventory"],[1,"id"]],
    types: placeholder as Registry['inventory.destroy']['types'],
  },
  'inventory.batches.store': {
    methods: ["POST"],
    pattern: '/households/:household/inventory/:id/batches',
    tokens: [[0,"households"],[1,"household"],[0,"inventory"],[1,"id"],[0,"batches"]],
    types: placeholder as Registry['inventory.batches.store']['types'],
  },
  'inventory.batches.update': {
    methods: ["PATCH"],
    pattern: '/households/:household/inventory/:id/batches/:batchId',
    tokens: [[0,"households"],[1,"household"],[0,"inventory"],[1,"id"],[0,"batches"],[1,"batchId"]],
    types: placeholder as Registry['inventory.batches.update']['types'],
  },
  'inventory.batches.destroy': {
    methods: ["DELETE"],
    pattern: '/households/:household/inventory/:id/batches/:batchId',
    tokens: [[0,"households"],[1,"household"],[0,"inventory"],[1,"id"],[0,"batches"],[1,"batchId"]],
    types: placeholder as Registry['inventory.batches.destroy']['types'],
  },
  'expiry_warnings.update': {
    methods: ["PUT"],
    pattern: '/households/:household/expiry-warnings',
    tokens: [[0,"households"],[1,"household"],[0,"expiry-warnings"]],
    types: placeholder as Registry['expiry_warnings.update']['types'],
  },
  'shopping.index': {
    methods: ["GET","HEAD"],
    pattern: '/households/:household/shopping',
    tokens: [[0,"households"],[1,"household"],[0,"shopping"]],
    types: placeholder as Registry['shopping.index']['types'],
  },
  'shopping.store': {
    methods: ["POST"],
    pattern: '/households/:household/shopping',
    tokens: [[0,"households"],[1,"household"],[0,"shopping"]],
    types: placeholder as Registry['shopping.store']['types'],
  },
  'shopping.purchases.store': {
    methods: ["POST"],
    pattern: '/households/:household/shopping/purchases',
    tokens: [[0,"households"],[1,"household"],[0,"shopping"],[0,"purchases"]],
    types: placeholder as Registry['shopping.purchases.store']['types'],
  },
  'shopping.restore': {
    methods: ["POST"],
    pattern: '/households/:household/shopping/restore',
    tokens: [[0,"households"],[1,"household"],[0,"shopping"],[0,"restore"]],
    types: placeholder as Registry['shopping.restore']['types'],
  },
  'shopping.update': {
    methods: ["PATCH"],
    pattern: '/households/:household/shopping/:id',
    tokens: [[0,"households"],[1,"household"],[0,"shopping"],[1,"id"]],
    types: placeholder as Registry['shopping.update']['types'],
  },
  'shopping.destroy': {
    methods: ["DELETE"],
    pattern: '/households/:household/shopping/:id',
    tokens: [[0,"households"],[1,"household"],[0,"shopping"],[1,"id"]],
    types: placeholder as Registry['shopping.destroy']['types'],
  },
  'recipes.index': {
    methods: ["GET","HEAD"],
    pattern: '/households/:household/recipes',
    tokens: [[0,"households"],[1,"household"],[0,"recipes"]],
    types: placeholder as Registry['recipes.index']['types'],
  },
  'recipes.create': {
    methods: ["GET","HEAD"],
    pattern: '/households/:household/recipes/new',
    tokens: [[0,"households"],[1,"household"],[0,"recipes"],[0,"new"]],
    types: placeholder as Registry['recipes.create']['types'],
  },
  'recipes.store': {
    methods: ["POST"],
    pattern: '/households/:household/recipes',
    tokens: [[0,"households"],[1,"household"],[0,"recipes"]],
    types: placeholder as Registry['recipes.store']['types'],
  },
  'recipes.show': {
    methods: ["GET","HEAD"],
    pattern: '/households/:household/recipes/:id',
    tokens: [[0,"households"],[1,"household"],[0,"recipes"],[1,"id"]],
    types: placeholder as Registry['recipes.show']['types'],
  },
  'recipes.edit': {
    methods: ["GET","HEAD"],
    pattern: '/households/:household/recipes/:id/edit',
    tokens: [[0,"households"],[1,"household"],[0,"recipes"],[1,"id"],[0,"edit"]],
    types: placeholder as Registry['recipes.edit']['types'],
  },
  'recipes.update': {
    methods: ["PUT"],
    pattern: '/households/:household/recipes/:id',
    tokens: [[0,"households"],[1,"household"],[0,"recipes"],[1,"id"]],
    types: placeholder as Registry['recipes.update']['types'],
  },
  'recipes.destroy': {
    methods: ["DELETE"],
    pattern: '/households/:household/recipes/:id',
    tokens: [[0,"households"],[1,"household"],[0,"recipes"],[1,"id"]],
    types: placeholder as Registry['recipes.destroy']['types'],
  },
  'recipes.shopping.store': {
    methods: ["POST"],
    pattern: '/households/:household/recipes/:id/shopping',
    tokens: [[0,"households"],[1,"household"],[0,"recipes"],[1,"id"],[0,"shopping"]],
    types: placeholder as Registry['recipes.shopping.store']['types'],
  },
  'oauth.authorization.show': {
    methods: ["GET","HEAD"],
    pattern: '/oauth/interaction/:uid',
    tokens: [[0,"oauth"],[0,"interaction"],[1,"uid"]],
    types: placeholder as Registry['oauth.authorization.show']['types'],
  },
  'oauth.authorization.approve': {
    methods: ["POST"],
    pattern: '/oauth/interaction/:uid',
    tokens: [[0,"oauth"],[0,"interaction"],[1,"uid"]],
    types: placeholder as Registry['oauth.authorization.approve']['types'],
  },
  'oauth.authorization.deny': {
    methods: ["POST"],
    pattern: '/oauth/interaction/:uid/deny',
    tokens: [[0,"oauth"],[0,"interaction"],[1,"uid"],[0,"deny"]],
    types: placeholder as Registry['oauth.authorization.deny']['types'],
  },
  'oauth.error': {
    methods: ["GET","HEAD"],
    pattern: '/connection-error',
    tokens: [[0,"connection-error"]],
    types: placeholder as Registry['oauth.error']['types'],
  },
  'new_account.create': {
    methods: ["GET","HEAD"],
    pattern: '/signup',
    tokens: [[0,"signup"]],
    types: placeholder as Registry['new_account.create']['types'],
  },
  'new_account.store': {
    methods: ["POST"],
    pattern: '/signup',
    tokens: [[0,"signup"]],
    types: placeholder as Registry['new_account.store']['types'],
  },
  'session.create': {
    methods: ["GET","HEAD"],
    pattern: '/login',
    tokens: [[0,"login"]],
    types: placeholder as Registry['session.create']['types'],
  },
  'session.store': {
    methods: ["POST"],
    pattern: '/login',
    tokens: [[0,"login"]],
    types: placeholder as Registry['session.store']['types'],
  },
  'password.forgot': {
    methods: ["GET","HEAD"],
    pattern: '/forgot-password',
    tokens: [[0,"forgot-password"]],
    types: placeholder as Registry['password.forgot']['types'],
  },
  'password.email': {
    methods: ["POST"],
    pattern: '/forgot-password',
    tokens: [[0,"forgot-password"]],
    types: placeholder as Registry['password.email']['types'],
  },
  'password.reset': {
    methods: ["GET","HEAD"],
    pattern: '/reset-password/:token',
    tokens: [[0,"reset-password"],[1,"token"]],
    types: placeholder as Registry['password.reset']['types'],
  },
  'password.update': {
    methods: ["POST"],
    pattern: '/reset-password',
    tokens: [[0,"reset-password"]],
    types: placeholder as Registry['password.update']['types'],
  },
  'google.redirect': {
    methods: ["GET","HEAD"],
    pattern: '/auth/google/redirect',
    tokens: [[0,"auth"],[0,"google"],[0,"redirect"]],
    types: placeholder as Registry['google.redirect']['types'],
  },
  'google.callback': {
    methods: ["GET","HEAD"],
    pattern: '/auth/google/callback',
    tokens: [[0,"auth"],[0,"google"],[0,"callback"]],
    types: placeholder as Registry['google.callback']['types'],
  },
  'verification.verify': {
    methods: ["GET","HEAD"],
    pattern: '/verify-email/:token',
    tokens: [[0,"verify-email"],[1,"token"]],
    types: placeholder as Registry['verification.verify']['types'],
  },
  'verification.notice': {
    methods: ["GET","HEAD"],
    pattern: '/verify-email',
    tokens: [[0,"verify-email"]],
    types: placeholder as Registry['verification.notice']['types'],
  },
  'verification.resend': {
    methods: ["POST"],
    pattern: '/verify-email/resend',
    tokens: [[0,"verify-email"],[0,"resend"]],
    types: placeholder as Registry['verification.resend']['types'],
  },
  'session.destroy': {
    methods: ["POST"],
    pattern: '/logout',
    tokens: [[0,"logout"]],
    types: placeholder as Registry['session.destroy']['types'],
  },
  'account.show': {
    methods: ["GET","HEAD"],
    pattern: '/account',
    tokens: [[0,"account"]],
    types: placeholder as Registry['account.show']['types'],
  },
  'account.profile.update': {
    methods: ["POST"],
    pattern: '/account/profile',
    tokens: [[0,"account"],[0,"profile"]],
    types: placeholder as Registry['account.profile.update']['types'],
  },
  'account.email.update': {
    methods: ["POST"],
    pattern: '/account/email',
    tokens: [[0,"account"],[0,"email"]],
    types: placeholder as Registry['account.email.update']['types'],
  },
  'account.password.update': {
    methods: ["POST"],
    pattern: '/account/password',
    tokens: [[0,"account"],[0,"password"]],
    types: placeholder as Registry['account.password.update']['types'],
  },
  'account.google.store': {
    methods: ["POST"],
    pattern: '/account/google',
    tokens: [[0,"account"],[0,"google"]],
    types: placeholder as Registry['account.google.store']['types'],
  },
  'account.google.destroy': {
    methods: ["DELETE"],
    pattern: '/account/google',
    tokens: [[0,"account"],[0,"google"]],
    types: placeholder as Registry['account.google.destroy']['types'],
  },
  'account.destroy': {
    methods: ["DELETE"],
    pattern: '/account',
    tokens: [[0,"account"]],
    types: placeholder as Registry['account.destroy']['types'],
  },
  'account.oauth_connections.destroy': {
    methods: ["DELETE"],
    pattern: '/account/oauth-connections/:id',
    tokens: [[0,"account"],[0,"oauth-connections"],[1,"id"]],
    types: placeholder as Registry['account.oauth_connections.destroy']['types'],
  },
  'households.section': {
    methods: ["GET","HEAD"],
    pattern: '/:section',
    tokens: [[1,"section"]],
    types: placeholder as Registry['households.section']['types'],
  },
  'households.show': {
    methods: ["GET","HEAD"],
    pattern: '/households/:household',
    tokens: [[0,"households"],[1,"household"]],
    types: placeholder as Registry['households.show']['types'],
  },
  'households.update': {
    methods: ["PUT"],
    pattern: '/households/:household',
    tokens: [[0,"households"],[1,"household"]],
    types: placeholder as Registry['households.update']['types'],
  },
  'households.invitations.store': {
    methods: ["POST"],
    pattern: '/households/:household/invitations',
    tokens: [[0,"households"],[1,"household"],[0,"invitations"]],
    types: placeholder as Registry['households.invitations.store']['types'],
  },
  'households.invitation_links.store': {
    methods: ["POST"],
    pattern: '/households/:household/invitation-links',
    tokens: [[0,"households"],[1,"household"],[0,"invitation-links"]],
    types: placeholder as Registry['households.invitation_links.store']['types'],
  },
  'households.invitations.destroy': {
    methods: ["DELETE"],
    pattern: '/households/:household/invitations/:id',
    tokens: [[0,"households"],[1,"household"],[0,"invitations"],[1,"id"]],
    types: placeholder as Registry['households.invitations.destroy']['types'],
  },
  'households.members.destroy': {
    methods: ["DELETE"],
    pattern: '/households/:household/members/:id',
    tokens: [[0,"households"],[1,"household"],[0,"members"],[1,"id"]],
    types: placeholder as Registry['households.members.destroy']['types'],
  },
  'households.membership.destroy': {
    methods: ["DELETE"],
    pattern: '/households/:household/membership',
    tokens: [[0,"households"],[1,"household"],[0,"membership"]],
    types: placeholder as Registry['households.membership.destroy']['types'],
  },
  'invitations.show': {
    methods: ["GET","HEAD"],
    pattern: '/invitations/:token',
    tokens: [[0,"invitations"],[1,"token"]],
    types: placeholder as Registry['invitations.show']['types'],
  },
  'invitations.accept': {
    methods: ["POST"],
    pattern: '/invitations/:token',
    tokens: [[0,"invitations"],[1,"token"]],
    types: placeholder as Registry['invitations.accept']['types'],
  },
  'account.invitations.accept': {
    methods: ["POST"],
    pattern: '/account/invitations/:id',
    tokens: [[0,"account"],[0,"invitations"],[1,"id"]],
    types: placeholder as Registry['account.invitations.accept']['types'],
  },
  'account.invitations.destroy': {
    methods: ["DELETE"],
    pattern: '/account/invitations/:id',
    tokens: [[0,"account"],[0,"invitations"],[1,"id"]],
    types: placeholder as Registry['account.invitations.destroy']['types'],
  },
  'cooking.start': {
    methods: ["POST"],
    pattern: '/households/:household/recipes/:id/cook',
    tokens: [[0,"households"],[1,"household"],[0,"recipes"],[1,"id"],[0,"cook"]],
    types: placeholder as Registry['cooking.start']['types'],
  },
  'cooking.join': {
    methods: ["GET","HEAD"],
    pattern: '/cook/join',
    tokens: [[0,"cook"],[0,"join"]],
    types: placeholder as Registry['cooking.join']['types'],
  },
  'cooking.demo': {
    methods: ["GET","HEAD"],
    pattern: '/cook/demo',
    tokens: [[0,"cook"],[0,"demo"]],
    types: placeholder as Registry['cooking.demo']['types'],
  },
  'cooking.demo.store': {
    methods: ["POST"],
    pattern: '/cook/demo',
    tokens: [[0,"cook"],[0,"demo"]],
    types: placeholder as Registry['cooking.demo.store']['types'],
  },
  'cooking.join.store': {
    methods: ["POST"],
    pattern: '/cook/join',
    tokens: [[0,"cook"],[0,"join"]],
    types: placeholder as Registry['cooking.join.store']['types'],
  },
  'cooking.show': {
    methods: ["GET","HEAD"],
    pattern: '/cook/:code',
    tokens: [[0,"cook"],[1,"code"]],
    types: placeholder as Registry['cooking.show']['types'],
  },
  'cooking.state': {
    methods: ["GET","HEAD"],
    pattern: '/cook/:code/state',
    tokens: [[0,"cook"],[1,"code"],[0,"state"]],
    types: placeholder as Registry['cooking.state']['types'],
  },
  'cooking.state.update': {
    methods: ["PATCH"],
    pattern: '/cook/:code/state',
    tokens: [[0,"cook"],[1,"code"],[0,"state"]],
    types: placeholder as Registry['cooking.state.update']['types'],
  },
  'account.notifications.update': {
    methods: ["PUT"],
    pattern: '/account/notifications',
    tokens: [[0,"account"],[0,"notifications"]],
    types: placeholder as Registry['account.notifications.update']['types'],
  },
  'account.notifications.households.update': {
    methods: ["PUT"],
    pattern: '/account/notifications/households/:household',
    tokens: [[0,"account"],[0,"notifications"],[0,"households"],[1,"household"]],
    types: placeholder as Registry['account.notifications.households.update']['types'],
  },
  'account.push_devices.store': {
    methods: ["POST"],
    pattern: '/account/push-devices',
    tokens: [[0,"account"],[0,"push-devices"]],
    types: placeholder as Registry['account.push_devices.store']['types'],
  },
  'account.push_devices.destroy': {
    methods: ["DELETE"],
    pattern: '/account/push-devices/:id',
    tokens: [[0,"account"],[0,"push-devices"],[1,"id"]],
    types: placeholder as Registry['account.push_devices.destroy']['types'],
  },
  'account.push_devices.test': {
    methods: ["POST"],
    pattern: '/account/push-devices/:id/test',
    tokens: [[0,"account"],[0,"push-devices"],[1,"id"],[0,"test"]],
    types: placeholder as Registry['account.push_devices.test']['types'],
  },
  'notifications.unsubscribe.show': {
    methods: ["GET","HEAD"],
    pattern: '/notifications/unsubscribe/:token',
    tokens: [[0,"notifications"],[0,"unsubscribe"],[1,"token"]],
    types: placeholder as Registry['notifications.unsubscribe.show']['types'],
  },
  'notifications.unsubscribe': {
    methods: ["POST"],
    pattern: '/notifications/unsubscribe/:token',
    tokens: [[0,"notifications"],[0,"unsubscribe"],[1,"token"]],
    types: placeholder as Registry['notifications.unsubscribe']['types'],
  },
  'mcp': {
    methods: ["POST","GET","DELETE"],
    pattern: '/mcp',
    tokens: [[0,"mcp"]],
    types: placeholder as Registry['mcp']['types'],
  },
  'mcp.protected_resource': {
    methods: ["GET","HEAD"],
    pattern: '/.well-known/oauth-protected-resource/mcp',
    tokens: [[0,".well-known"],[0,"oauth-protected-resource"],[0,"mcp"]],
    types: placeholder as Registry['mcp.protected_resource']['types'],
  },
  'mcp.protected_resource.root': {
    methods: ["GET","HEAD"],
    pattern: '/.well-known/oauth-protected-resource',
    tokens: [[0,".well-known"],[0,"oauth-protected-resource"]],
    types: placeholder as Registry['mcp.protected_resource.root']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
