import '@adonisjs/inertia/types'

import type React from 'react'
import type { Prettify } from '@adonisjs/core/types/common'

type ExtractProps<T> =
  T extends React.FC<infer Props>
    ? Prettify<Omit<Props, 'children'>>
    : T extends React.Component<infer Props>
      ? Prettify<Omit<Props, 'children'>>
      : never

declare module '@adonisjs/inertia/types' {
  export interface InertiaPages {
    'account/assistants': ExtractProps<(typeof import('../../inertia/pages/account/assistants.tsx'))['default']>
    'account/connection': ExtractProps<(typeof import('../../inertia/pages/account/connection.tsx'))['default']>
    'account/devices': ExtractProps<(typeof import('../../inertia/pages/account/devices.tsx'))['default']>
    'account/notifications': ExtractProps<(typeof import('../../inertia/pages/account/notifications.tsx'))['default']>
    'account/profile': ExtractProps<(typeof import('../../inertia/pages/account/profile.tsx'))['default']>
    'account/show': ExtractProps<(typeof import('../../inertia/pages/account/show.tsx'))['default']>
    'auth/forgot_password': ExtractProps<(typeof import('../../inertia/pages/auth/forgot_password.tsx'))['default']>
    'auth/login': ExtractProps<(typeof import('../../inertia/pages/auth/login.tsx'))['default']>
    'auth/reset_password': ExtractProps<(typeof import('../../inertia/pages/auth/reset_password.tsx'))['default']>
    'auth/signup': ExtractProps<(typeof import('../../inertia/pages/auth/signup.tsx'))['default']>
    'auth/verify_email': ExtractProps<(typeof import('../../inertia/pages/auth/verify_email.tsx'))['default']>
    'cook/demo': ExtractProps<(typeof import('../../inertia/pages/cook/demo.tsx'))['default']>
    'cook/join': ExtractProps<(typeof import('../../inertia/pages/cook/join.tsx'))['default']>
    'cook/show': ExtractProps<(typeof import('../../inertia/pages/cook/show.tsx'))['default']>
    'errors/not_found': ExtractProps<(typeof import('../../inertia/pages/errors/not_found.tsx'))['default']>
    'errors/server_error': ExtractProps<(typeof import('../../inertia/pages/errors/server_error.tsx'))['default']>
    'features/assistant': ExtractProps<(typeof import('../../inertia/pages/features/assistant.tsx'))['default']>
    'features/expiry': ExtractProps<(typeof import('../../inertia/pages/features/expiry.tsx'))['default']>
    'features/prices': ExtractProps<(typeof import('../../inertia/pages/features/prices.tsx'))['default']>
    'features/recipes': ExtractProps<(typeof import('../../inertia/pages/features/recipes.tsx'))['default']>
    'features/sharing': ExtractProps<(typeof import('../../inertia/pages/features/sharing.tsx'))['default']>
    'features/shopping': ExtractProps<(typeof import('../../inertia/pages/features/shopping.tsx'))['default']>
    'home': ExtractProps<(typeof import('../../inertia/pages/home.tsx'))['default']>
    'households/dates': ExtractProps<(typeof import('../../inertia/pages/households/dates.tsx'))['default']>
    'households/members': ExtractProps<(typeof import('../../inertia/pages/households/members.tsx'))['default']>
    'households/notifications': ExtractProps<(typeof import('../../inertia/pages/households/notifications.tsx'))['default']>
    'households/prices': ExtractProps<(typeof import('../../inertia/pages/households/prices.tsx'))['default']>
    'households/show': ExtractProps<(typeof import('../../inertia/pages/households/show.tsx'))['default']>
    'inventory/index': ExtractProps<(typeof import('../../inertia/pages/inventory/index.tsx'))['default']>
    'invitations/show': ExtractProps<(typeof import('../../inertia/pages/invitations/show.tsx'))['default']>
    'legal/show': ExtractProps<(typeof import('../../inertia/pages/legal/show.tsx'))['default']>
    'notifications/unsubscribe': ExtractProps<(typeof import('../../inertia/pages/notifications/unsubscribe.tsx'))['default']>
    'oauth/authorize': ExtractProps<(typeof import('../../inertia/pages/oauth/authorize.tsx'))['default']>
    'oauth/error': ExtractProps<(typeof import('../../inertia/pages/oauth/error.tsx'))['default']>
    'phone/install': ExtractProps<(typeof import('../../inertia/pages/phone/install.tsx'))['default']>
    'phone/show': ExtractProps<(typeof import('../../inertia/pages/phone/show.tsx'))['default']>
    'purchases/index': ExtractProps<(typeof import('../../inertia/pages/purchases/index.tsx'))['default']>
    'purchases/month': ExtractProps<(typeof import('../../inertia/pages/purchases/month.tsx'))['default']>
    'purchases/products': ExtractProps<(typeof import('../../inertia/pages/purchases/products.tsx'))['default']>
    'purchases/receipt': ExtractProps<(typeof import('../../inertia/pages/purchases/receipt.tsx'))['default']>
    'purchases/show': ExtractProps<(typeof import('../../inertia/pages/purchases/show.tsx'))['default']>
    'purchases/year': ExtractProps<(typeof import('../../inertia/pages/purchases/year.tsx'))['default']>
    'recipes/create': ExtractProps<(typeof import('../../inertia/pages/recipes/create.tsx'))['default']>
    'recipes/edit': ExtractProps<(typeof import('../../inertia/pages/recipes/edit.tsx'))['default']>
    'recipes/index': ExtractProps<(typeof import('../../inertia/pages/recipes/index.tsx'))['default']>
    'recipes/show': ExtractProps<(typeof import('../../inertia/pages/recipes/show.tsx'))['default']>
    'shopping/index': ExtractProps<(typeof import('../../inertia/pages/shopping/index.tsx'))['default']>
    'welcome/show': ExtractProps<(typeof import('../../inertia/pages/welcome/show.tsx'))['default']>
  }
}
