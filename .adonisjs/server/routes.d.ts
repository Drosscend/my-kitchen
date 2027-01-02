import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'recipes.index': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'recipes.create': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'recipes.store': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'recipes.show': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'recipes.edit': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'recipes.update': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'recipes.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'recipes.plan.update': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'recipes.links.update': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'recipes.take_out': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'oauth.authorization.show': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'oauth.authorization.approve': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'oauth.authorization.deny': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'oauth.error': { paramsTuple?: []; params?: {} }
    'welcome.show': { paramsTuple?: [ParamValue?]; params?: {'step'?: ParamValue} }
    'welcome.finish': { paramsTuple?: []; params?: {} }
    'home': { paramsTuple?: []; params?: {} }
    'features.recipes': { paramsTuple?: []; params?: {} }
    'features.expiry': { paramsTuple?: []; params?: {} }
    'features.shopping': { paramsTuple?: []; params?: {} }
    'features.prices': { paramsTuple?: []; params?: {} }
    'features.sharing': { paramsTuple?: []; params?: {} }
    'features.assistant': { paramsTuple?: []; params?: {} }
    'legal.show': { paramsTuple?: []; params?: {} }
    'localized.home': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.features.recipes': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.features.expiry': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.features.shopping': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.features.prices': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.features.sharing': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.features.assistant': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.legal.show': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'up': { paramsTuple?: []; params?: {} }
    'health': { paramsTuple?: []; params?: {} }
    'robots': { paramsTuple?: []; params?: {} }
    'sitemap': { paramsTuple?: []; params?: {} }
    'new_account.create': { paramsTuple?: []; params?: {} }
    'new_account.store': { paramsTuple?: []; params?: {} }
    'session.create': { paramsTuple?: []; params?: {} }
    'session.store': { paramsTuple?: []; params?: {} }
    'password.forgot': { paramsTuple?: []; params?: {} }
    'password.email': { paramsTuple?: []; params?: {} }
    'password.reset': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'password.update': { paramsTuple?: []; params?: {} }
    'google.redirect': { paramsTuple?: []; params?: {} }
    'google.callback': { paramsTuple?: []; params?: {} }
    'account.email.confirm': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'phone.show': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'phone.sign_in': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'verification.notice': { paramsTuple?: []; params?: {} }
    'verification.enter': { paramsTuple?: []; params?: {} }
    'verification.send': { paramsTuple?: []; params?: {} }
    'session.destroy': { paramsTuple?: []; params?: {} }
    'account.show': { paramsTuple?: []; params?: {} }
    'account.profile.show': { paramsTuple?: []; params?: {} }
    'account.connection.show': { paramsTuple?: []; params?: {} }
    'account.devices.show': { paramsTuple?: []; params?: {} }
    'account.assistants.show': { paramsTuple?: []; params?: {} }
    'account.profile.update': { paramsTuple?: []; params?: {} }
    'account.avatar.update': { paramsTuple?: []; params?: {} }
    'account.email.update': { paramsTuple?: []; params?: {} }
    'account.password.update': { paramsTuple?: []; params?: {} }
    'account.google.store': { paramsTuple?: []; params?: {} }
    'account.google.destroy': { paramsTuple?: []; params?: {} }
    'account.devices.destroy_others': { paramsTuple?: []; params?: {} }
    'account.devices.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'account.phone_code.store': { paramsTuple?: []; params?: {} }
    'account.phone_code.show': { paramsTuple?: []; params?: {} }
    'phone.install': { paramsTuple?: []; params?: {} }
    'account.destroy': { paramsTuple?: []; params?: {} }
    'account.oauth_connections.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'households.section': { paramsTuple: [ParamValue]; params: {'section': ParamValue} }
    'households.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'households.members.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'households.dates.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'households.prices.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'households.notifications.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'households.update': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'households.invitations.store': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'households.invitation_links.store': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'households.invitations.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'households.members.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'households.membership.destroy': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'invitations.show': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'invitations.accept': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'account.invitations.accept': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'account.invitations.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'inventory.index': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'inventory.store': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'inventory.filing': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'inventory.update': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'inventory.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'inventory.batches.store': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'inventory.batches.restore': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'inventory.batches.update': { paramsTuple: [ParamValue,ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue,'batchId': ParamValue} }
    'inventory.batches.adjust': { paramsTuple: [ParamValue,ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue,'batchId': ParamValue} }
    'inventory.batches.destroy': { paramsTuple: [ParamValue,ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue,'batchId': ParamValue} }
    'inventory.settings.update': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'expiry_warnings.update': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'shopping.index': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'shopping.store': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'shopping.purchases.store': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'shopping.restore': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'shopping.update': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'shopping.move': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'shopping.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'prices.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'spending.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'spending.year': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'receipts.read': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'receipts.show': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'receipts.store': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'receipts.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'purchases.products': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'purchases.index': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'purchases.show': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'purchases.payment.update': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'purchases.items.store': { paramsTuple: [ParamValue,ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue,'itemId': ParamValue} }
    'purchases.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'cooking.start': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'cooking.join': { paramsTuple?: []; params?: {} }
    'cooking.demo': { paramsTuple?: []; params?: {} }
    'cooking.demo.store': { paramsTuple?: []; params?: {} }
    'cooking.join.store': { paramsTuple?: []; params?: {} }
    'cooking.show': { paramsTuple: [ParamValue]; params: {'code': ParamValue} }
    'cooking.state': { paramsTuple: [ParamValue]; params: {'code': ParamValue} }
    'cooking.state.update': { paramsTuple: [ParamValue]; params: {'code': ParamValue} }
    'cooking.take_out': { paramsTuple: [ParamValue]; params: {'code': ParamValue} }
    'account.notifications.show': { paramsTuple?: []; params?: {} }
    'account.notifications.update': { paramsTuple?: []; params?: {} }
    'account.notifications.households.update': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'account.notifications.read': { paramsTuple?: []; params?: {} }
    'account.push_devices.store': { paramsTuple?: []; params?: {} }
    'account.push_devices.resume': { paramsTuple?: []; params?: {} }
    'account.push_devices.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'account.push_devices.test': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'notifications.unsubscribe.show': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'notifications.unsubscribe': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'mcp': { paramsTuple?: []; params?: {} }
    'mcp.protected_resource': { paramsTuple?: []; params?: {} }
    'mcp.protected_resource.root': { paramsTuple?: []; params?: {} }
  }
  GET: {
    'recipes.index': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'recipes.create': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'recipes.show': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'recipes.edit': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'oauth.authorization.show': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'oauth.error': { paramsTuple?: []; params?: {} }
    'welcome.show': { paramsTuple?: [ParamValue?]; params?: {'step'?: ParamValue} }
    'home': { paramsTuple?: []; params?: {} }
    'features.recipes': { paramsTuple?: []; params?: {} }
    'features.expiry': { paramsTuple?: []; params?: {} }
    'features.shopping': { paramsTuple?: []; params?: {} }
    'features.prices': { paramsTuple?: []; params?: {} }
    'features.sharing': { paramsTuple?: []; params?: {} }
    'features.assistant': { paramsTuple?: []; params?: {} }
    'legal.show': { paramsTuple?: []; params?: {} }
    'localized.home': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.features.recipes': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.features.expiry': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.features.shopping': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.features.prices': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.features.sharing': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.features.assistant': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.legal.show': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'up': { paramsTuple?: []; params?: {} }
    'health': { paramsTuple?: []; params?: {} }
    'robots': { paramsTuple?: []; params?: {} }
    'sitemap': { paramsTuple?: []; params?: {} }
    'new_account.create': { paramsTuple?: []; params?: {} }
    'session.create': { paramsTuple?: []; params?: {} }
    'password.forgot': { paramsTuple?: []; params?: {} }
    'password.reset': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'google.redirect': { paramsTuple?: []; params?: {} }
    'google.callback': { paramsTuple?: []; params?: {} }
    'account.email.confirm': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'phone.show': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'verification.notice': { paramsTuple?: []; params?: {} }
    'account.show': { paramsTuple?: []; params?: {} }
    'account.profile.show': { paramsTuple?: []; params?: {} }
    'account.connection.show': { paramsTuple?: []; params?: {} }
    'account.devices.show': { paramsTuple?: []; params?: {} }
    'account.assistants.show': { paramsTuple?: []; params?: {} }
    'account.phone_code.show': { paramsTuple?: []; params?: {} }
    'phone.install': { paramsTuple?: []; params?: {} }
    'households.section': { paramsTuple: [ParamValue]; params: {'section': ParamValue} }
    'households.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'households.members.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'households.dates.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'households.prices.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'households.notifications.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'invitations.show': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'inventory.index': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'inventory.filing': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'shopping.index': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'prices.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'spending.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'spending.year': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'receipts.show': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'purchases.products': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'purchases.index': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'purchases.show': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'cooking.join': { paramsTuple?: []; params?: {} }
    'cooking.demo': { paramsTuple?: []; params?: {} }
    'cooking.show': { paramsTuple: [ParamValue]; params: {'code': ParamValue} }
    'cooking.state': { paramsTuple: [ParamValue]; params: {'code': ParamValue} }
    'account.notifications.show': { paramsTuple?: []; params?: {} }
    'notifications.unsubscribe.show': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'mcp': { paramsTuple?: []; params?: {} }
    'mcp.protected_resource': { paramsTuple?: []; params?: {} }
    'mcp.protected_resource.root': { paramsTuple?: []; params?: {} }
  }
  HEAD: {
    'recipes.index': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'recipes.create': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'recipes.show': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'recipes.edit': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'oauth.authorization.show': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'oauth.error': { paramsTuple?: []; params?: {} }
    'welcome.show': { paramsTuple?: [ParamValue?]; params?: {'step'?: ParamValue} }
    'home': { paramsTuple?: []; params?: {} }
    'features.recipes': { paramsTuple?: []; params?: {} }
    'features.expiry': { paramsTuple?: []; params?: {} }
    'features.shopping': { paramsTuple?: []; params?: {} }
    'features.prices': { paramsTuple?: []; params?: {} }
    'features.sharing': { paramsTuple?: []; params?: {} }
    'features.assistant': { paramsTuple?: []; params?: {} }
    'legal.show': { paramsTuple?: []; params?: {} }
    'localized.home': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.features.recipes': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.features.expiry': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.features.shopping': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.features.prices': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.features.sharing': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.features.assistant': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'localized.legal.show': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'up': { paramsTuple?: []; params?: {} }
    'health': { paramsTuple?: []; params?: {} }
    'robots': { paramsTuple?: []; params?: {} }
    'sitemap': { paramsTuple?: []; params?: {} }
    'new_account.create': { paramsTuple?: []; params?: {} }
    'session.create': { paramsTuple?: []; params?: {} }
    'password.forgot': { paramsTuple?: []; params?: {} }
    'password.reset': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'google.redirect': { paramsTuple?: []; params?: {} }
    'google.callback': { paramsTuple?: []; params?: {} }
    'account.email.confirm': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'phone.show': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'verification.notice': { paramsTuple?: []; params?: {} }
    'account.show': { paramsTuple?: []; params?: {} }
    'account.profile.show': { paramsTuple?: []; params?: {} }
    'account.connection.show': { paramsTuple?: []; params?: {} }
    'account.devices.show': { paramsTuple?: []; params?: {} }
    'account.assistants.show': { paramsTuple?: []; params?: {} }
    'account.phone_code.show': { paramsTuple?: []; params?: {} }
    'phone.install': { paramsTuple?: []; params?: {} }
    'households.section': { paramsTuple: [ParamValue]; params: {'section': ParamValue} }
    'households.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'households.members.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'households.dates.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'households.prices.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'households.notifications.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'invitations.show': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'inventory.index': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'inventory.filing': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'shopping.index': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'prices.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'spending.show': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'spending.year': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'receipts.show': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'purchases.products': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'purchases.index': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'purchases.show': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'cooking.join': { paramsTuple?: []; params?: {} }
    'cooking.demo': { paramsTuple?: []; params?: {} }
    'cooking.show': { paramsTuple: [ParamValue]; params: {'code': ParamValue} }
    'cooking.state': { paramsTuple: [ParamValue]; params: {'code': ParamValue} }
    'account.notifications.show': { paramsTuple?: []; params?: {} }
    'notifications.unsubscribe.show': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'mcp.protected_resource': { paramsTuple?: []; params?: {} }
    'mcp.protected_resource.root': { paramsTuple?: []; params?: {} }
  }
  POST: {
    'recipes.store': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'recipes.take_out': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'oauth.authorization.approve': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'oauth.authorization.deny': { paramsTuple: [ParamValue]; params: {'uid': ParamValue} }
    'welcome.finish': { paramsTuple?: []; params?: {} }
    'new_account.store': { paramsTuple?: []; params?: {} }
    'session.store': { paramsTuple?: []; params?: {} }
    'password.email': { paramsTuple?: []; params?: {} }
    'password.update': { paramsTuple?: []; params?: {} }
    'phone.sign_in': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'verification.enter': { paramsTuple?: []; params?: {} }
    'verification.send': { paramsTuple?: []; params?: {} }
    'session.destroy': { paramsTuple?: []; params?: {} }
    'account.profile.update': { paramsTuple?: []; params?: {} }
    'account.email.update': { paramsTuple?: []; params?: {} }
    'account.password.update': { paramsTuple?: []; params?: {} }
    'account.google.store': { paramsTuple?: []; params?: {} }
    'account.phone_code.store': { paramsTuple?: []; params?: {} }
    'households.invitations.store': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'households.invitation_links.store': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'invitations.accept': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'account.invitations.accept': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'inventory.store': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'inventory.batches.store': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'inventory.batches.restore': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'inventory.batches.adjust': { paramsTuple: [ParamValue,ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue,'batchId': ParamValue} }
    'shopping.store': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'shopping.purchases.store': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'shopping.restore': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'receipts.read': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'receipts.store': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'purchases.items.store': { paramsTuple: [ParamValue,ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue,'itemId': ParamValue} }
    'cooking.start': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'cooking.demo.store': { paramsTuple?: []; params?: {} }
    'cooking.join.store': { paramsTuple?: []; params?: {} }
    'cooking.take_out': { paramsTuple: [ParamValue]; params: {'code': ParamValue} }
    'account.push_devices.store': { paramsTuple?: []; params?: {} }
    'account.push_devices.test': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'notifications.unsubscribe': { paramsTuple: [ParamValue]; params: {'token': ParamValue} }
    'mcp': { paramsTuple?: []; params?: {} }
  }
  PUT: {
    'recipes.update': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'recipes.plan.update': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'recipes.links.update': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'account.avatar.update': { paramsTuple?: []; params?: {} }
    'households.update': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'inventory.settings.update': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'expiry_warnings.update': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'shopping.move': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'purchases.payment.update': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'account.notifications.update': { paramsTuple?: []; params?: {} }
    'account.notifications.households.update': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'account.notifications.read': { paramsTuple?: []; params?: {} }
    'account.push_devices.resume': { paramsTuple?: []; params?: {} }
  }
  DELETE: {
    'recipes.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'account.google.destroy': { paramsTuple?: []; params?: {} }
    'account.devices.destroy_others': { paramsTuple?: []; params?: {} }
    'account.devices.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'account.destroy': { paramsTuple?: []; params?: {} }
    'account.oauth_connections.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'households.invitations.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'households.members.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'households.membership.destroy': { paramsTuple: [ParamValue]; params: {'household': ParamValue} }
    'account.invitations.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'inventory.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'inventory.batches.destroy': { paramsTuple: [ParamValue,ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue,'batchId': ParamValue} }
    'shopping.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'receipts.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'purchases.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'account.push_devices.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'mcp': { paramsTuple?: []; params?: {} }
  }
  PATCH: {
    'inventory.update': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'inventory.batches.update': { paramsTuple: [ParamValue,ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue,'batchId': ParamValue} }
    'shopping.update': { paramsTuple: [ParamValue,ParamValue]; params: {'household': ParamValue,'id': ParamValue} }
    'cooking.state.update': { paramsTuple: [ParamValue]; params: {'code': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}