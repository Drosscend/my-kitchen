import { useRouter } from '@adonisjs/inertia/react'
import { useHousehold } from '~/households/use_household'
import { type ShoppingItem } from '~/shopping/types'

/**
 * The row answers at once, and the server catches up: ticking several in a
 * row sends several requests side by side.
 */
export function useBasketToggle(item: ShoppingItem) {
  const household = useHousehold()
  const router = useRouter()

  return () =>
    router.visit(
      { route: 'shopping.update', routeParams: { household: household.id, id: item.id } },
      {
        preserveScroll: true,
        preserveState: true,
        data: { isInBasket: !item.isInBasket },
        optimistic: (props) => {
          // SAFETY: Only the shopping page renders rows, and the list is its `items` prop.
          const items = props.items as ShoppingItem[]

          return {
            items: items.map((other) =>
              other.id === item.id ? { ...other, isInBasket: !item.isInBasket } : other
            ),
          }
        },
      }
    )
}
