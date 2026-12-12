import { isCategory } from '~/inventory/catalog'
import { CategoryMark } from '~/inventory/category_mark'
import { StateMark } from '~/inventory/state_mark'

export function categoryIcon(value: string) {
  return isCategory(value) ? <CategoryMark category={value} className="size-6" /> : null
}

export function stateIcon(value: string) {
  return value === 'fresh' || value === 'frozen' || value === 'dry' ? (
    <StateMark state={value} className="size-4" />
  ) : null
}
