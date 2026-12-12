import { type ComponentProps } from 'react'
import { IconMark } from '~/components/icon_mark'
import { CATEGORY_ICONS, CATEGORY_SWATCHES, type Ingredient } from '~/inventory/catalog'

interface CategoryMarkProps extends Omit<ComponentProps<typeof IconMark>, 'icon' | 'swatch'> {
  category: Ingredient['category']
}

export function CategoryMark({ category, ...props }: CategoryMarkProps) {
  return (
    <IconMark icon={CATEGORY_ICONS[category]} swatch={CATEGORY_SWATCHES[category]} {...props} />
  )
}
