/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  recipes: {
    index: typeof routes['recipes.index']
    create: typeof routes['recipes.create']
    store: typeof routes['recipes.store']
    show: typeof routes['recipes.show']
    edit: typeof routes['recipes.edit']
    update: typeof routes['recipes.update']
    destroy: typeof routes['recipes.destroy']
    plan: {
      update: typeof routes['recipes.plan.update']
    }
    links: {
      update: typeof routes['recipes.links.update']
    }
    takeOut: typeof routes['recipes.take_out']
  }
  oauth: {
    authorization: {
      show: typeof routes['oauth.authorization.show']
      approve: typeof routes['oauth.authorization.approve']
      deny: typeof routes['oauth.authorization.deny']
    }
    error: typeof routes['oauth.error']
  }
  welcome: {
    show: typeof routes['welcome.show']
    finish: typeof routes['welcome.finish']
  }
  home: typeof routes['home']
  features: {
    recipes: typeof routes['features.recipes']
    expiry: typeof routes['features.expiry']
    shopping: typeof routes['features.shopping']
    prices: typeof routes['features.prices']
    sharing: typeof routes['features.sharing']
    assistant: typeof routes['features.assistant']
  }
  legal: {
    show: typeof routes['legal.show']
  }
  localized: {
    home: typeof routes['localized.home']
    features: {
      recipes: typeof routes['localized.features.recipes']
      expiry: typeof routes['localized.features.expiry']
      shopping: typeof routes['localized.features.shopping']
      prices: typeof routes['localized.features.prices']
      sharing: typeof routes['localized.features.sharing']
      assistant: typeof routes['localized.features.assistant']
    }
    legal: {
      show: typeof routes['localized.legal.show']
    }
  }
  up: typeof routes['up']
  health: typeof routes['health']
  robots: typeof routes['robots']
  sitemap: typeof routes['sitemap']
  newAccount: {
    create: typeof routes['new_account.create']
    store: typeof routes['new_account.store']
  }
  session: {
    create: typeof routes['session.create']
    store: typeof routes['session.store']
    destroy: typeof routes['session.destroy']
  }
  password: {
    forgot: typeof routes['password.forgot']
    email: typeof routes['password.email']
    reset: typeof routes['password.reset']
    update: typeof routes['password.update']
  }
  google: {
    redirect: typeof routes['google.redirect']
    callback: typeof routes['google.callback']
  }
  account: {
    email: {
      confirm: typeof routes['account.email.confirm']
      update: typeof routes['account.email.update']
    }
    show: typeof routes['account.show']
    profile: {
      show: typeof routes['account.profile.show']
      update: typeof routes['account.profile.update']
    }
    connection: {
      show: typeof routes['account.connection.show']
    }
    devices: {
      show: typeof routes['account.devices.show']
      destroyOthers: typeof routes['account.devices.destroy_others']
      destroy: typeof routes['account.devices.destroy']
    }
    assistants: {
      show: typeof routes['account.assistants.show']
    }
    avatar: {
      update: typeof routes['account.avatar.update']
    }
    password: {
      update: typeof routes['account.password.update']
    }
    google: {
      store: typeof routes['account.google.store']
      destroy: typeof routes['account.google.destroy']
    }
    phoneCode: {
      store: typeof routes['account.phone_code.store']
      show: typeof routes['account.phone_code.show']
    }
    destroy: typeof routes['account.destroy']
    oauthConnections: {
      destroy: typeof routes['account.oauth_connections.destroy']
    }
    invitations: {
      accept: typeof routes['account.invitations.accept']
      destroy: typeof routes['account.invitations.destroy']
    }
    notifications: {
      show: typeof routes['account.notifications.show']
      update: typeof routes['account.notifications.update']
      households: {
        update: typeof routes['account.notifications.households.update']
      }
      read: typeof routes['account.notifications.read']
    }
    pushDevices: {
      store: typeof routes['account.push_devices.store']
      resume: typeof routes['account.push_devices.resume']
      destroy: typeof routes['account.push_devices.destroy']
      test: typeof routes['account.push_devices.test']
    }
  }
  phone: {
    show: typeof routes['phone.show']
    signIn: typeof routes['phone.sign_in']
    install: typeof routes['phone.install']
  }
  verification: {
    notice: typeof routes['verification.notice']
    enter: typeof routes['verification.enter']
    send: typeof routes['verification.send']
  }
  households: {
    section: typeof routes['households.section']
    show: typeof routes['households.show']
    members: {
      show: typeof routes['households.members.show']
      destroy: typeof routes['households.members.destroy']
    }
    dates: {
      show: typeof routes['households.dates.show']
    }
    prices: {
      show: typeof routes['households.prices.show']
    }
    notifications: {
      show: typeof routes['households.notifications.show']
    }
    update: typeof routes['households.update']
    invitations: {
      store: typeof routes['households.invitations.store']
      destroy: typeof routes['households.invitations.destroy']
    }
    invitationLinks: {
      store: typeof routes['households.invitation_links.store']
    }
    membership: {
      destroy: typeof routes['households.membership.destroy']
    }
  }
  invitations: {
    show: typeof routes['invitations.show']
    accept: typeof routes['invitations.accept']
  }
  inventory: {
    index: typeof routes['inventory.index']
    store: typeof routes['inventory.store']
    filing: typeof routes['inventory.filing']
    update: typeof routes['inventory.update']
    destroy: typeof routes['inventory.destroy']
    batches: {
      store: typeof routes['inventory.batches.store']
      restore: typeof routes['inventory.batches.restore']
      update: typeof routes['inventory.batches.update']
      adjust: typeof routes['inventory.batches.adjust']
      destroy: typeof routes['inventory.batches.destroy']
    }
    settings: {
      update: typeof routes['inventory.settings.update']
    }
  }
  expiryWarnings: {
    update: typeof routes['expiry_warnings.update']
  }
  shopping: {
    index: typeof routes['shopping.index']
    store: typeof routes['shopping.store']
    purchases: {
      store: typeof routes['shopping.purchases.store']
    }
    restore: typeof routes['shopping.restore']
    update: typeof routes['shopping.update']
    move: typeof routes['shopping.move']
    destroy: typeof routes['shopping.destroy']
  }
  prices: {
    show: typeof routes['prices.show']
  }
  spending: {
    show: typeof routes['spending.show']
    year: typeof routes['spending.year']
  }
  receipts: {
    read: typeof routes['receipts.read']
    show: typeof routes['receipts.show']
    store: typeof routes['receipts.store']
    destroy: typeof routes['receipts.destroy']
  }
  purchases: {
    products: typeof routes['purchases.products']
    index: typeof routes['purchases.index']
    show: typeof routes['purchases.show']
    payment: {
      update: typeof routes['purchases.payment.update']
    }
    items: {
      store: typeof routes['purchases.items.store']
    }
    destroy: typeof routes['purchases.destroy']
  }
  cooking: {
    start: typeof routes['cooking.start']
    join: typeof routes['cooking.join'] & {
      store: typeof routes['cooking.join.store']
    }
    demo: typeof routes['cooking.demo'] & {
      store: typeof routes['cooking.demo.store']
    }
    show: typeof routes['cooking.show']
    state: typeof routes['cooking.state'] & {
      update: typeof routes['cooking.state.update']
    }
    takeOut: typeof routes['cooking.take_out']
  }
  notifications: {
    unsubscribe: typeof routes['notifications.unsubscribe'] & {
      show: typeof routes['notifications.unsubscribe.show']
    }
  }
  mcp: typeof routes['mcp'] & {
    protectedResource: typeof routes['mcp.protected_resource'] & {
      root: typeof routes['mcp.protected_resource.root']
    }
  }
}
