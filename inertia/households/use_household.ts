import { usePage } from '@inertiajs/react'

/**
 * The household a page works on, which every link and form of its
 * kitchen carries.
 */
export function useHousehold() {
  const { household } = usePage().props

  if (!household) {
    throw new Error('This page did not go through the household middleware')
  }

  return household
}
