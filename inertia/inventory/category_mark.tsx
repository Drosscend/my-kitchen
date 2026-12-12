import { cn } from 'cn'
import { type ReactNode } from 'react'
import { type Ingredient } from '~/inventory/catalog'

const CATEGORY_DRAWINGS = {
  vegetables: (
    <g transform="translate(-1.5 1.1)">
      <g transform="rotate(38 16 16)">
        <path d="M16 9.5C12 8 10.4 4.6 11.6 2.2 14.4 2.6 16 5.6 16 9.5Z" fill="#7da35c" />
        <path d="M16 9.5C20 8 21.6 4.6 20.4 2.2 17.6 2.6 16 5.6 16 9.5Z" fill="#7da35c" />
        <path d="M16 9.5C14 6.5 14.2 2.6 16 .6 17.8 2.6 18 6.5 16 9.5Z" fill="#9cc078" />
        <path
          d="M10 13.2C10 10 12.6 8.8 16 8.8S22 10 22 13.2C22 19 18.6 26.6 16 30.4 13.4 26.6 10 19 10 13.2Z"
          fill="#ee8a3c"
        />
        <path d="M10.6 15.4H14M21.2 18.6H18.2M12.4 21.6H15" fill="none" />
      </g>
    </g>
  ),
  fruits: (
    <>
      <path
        d="M16 10.2C13.4 7.8 5.6 8 5.6 16.6 5.6 23.2 9.8 28.8 13 28.8 14.3 28.8 14.8 28 16 28S17.7 28.8 19 28.8C22.2 28.8 26.4 23.2 26.4 16.6 26.4 8 18.6 7.8 16 10.2Z"
        fill="#df5440"
      />
      <path d="M16 10.2C16 7.6 16.3 5.6 17.6 3.8" fill="none" />
      <path d="M18 7C18.8 3.8 21.8 2.6 25 3.2 24.6 6.4 21.6 8.4 18 7Z" fill="#8cb267" />
      <path
        d="M9 17.2C9 14.4 10 12.8 12 12.2"
        fill="none"
        stroke="#fff"
        strokeOpacity=".75"
        strokeWidth="2"
      />
    </>
  ),
  meat: (
    <g transform="translate(-.5 -.3)">
      <path
        d="M4.8 17.6C2.8 10 9 4.4 16.8 4.8 24.6 5.2 29.4 10 28.4 16 27.6 20.4 23.6 20.8 21.4 23 18.8 25.6 17.8 28.4 13.4 27.8 8.6 27.2 5.8 22.2 4.8 17.6Z"
        fill="#fbe1d3"
      />
      <path
        d="M8 17.2C6.6 11.6 11 7.8 16.8 8 22.4 8.2 25.8 11.6 25.2 15.4 24.7 18.2 21.4 18.6 19.2 20.8 17 23 16.2 25 13.4 24.6 10.4 24.2 8.8 20.8 8 17.2Z"
        fill="#e0696a"
        stroke="none"
      />
      <circle cx="19.4" cy="13.2" r="2.7" fill="#fbe1d3" />
      <path
        d="M11.4 14.6C11.8 13 12.6 12.2 13.8 11.8M12.6 20.4C13.6 20.2 14.2 19.6 14.6 18.8"
        fill="none"
        stroke="#fff"
        strokeOpacity=".7"
      />
    </g>
  ),
  fish: (
    <g transform="translate(-.1 1.4)">
      <path d="M9.4 16 2.8 9.8C4.2 13.8 4.2 18.2 2.8 22.2Z" fill="#4f86c6" />
      <path d="M13.2 10C14.2 6.8 17.6 5.4 20.6 6 20 7.6 20 8.8 20.6 10.2Z" fill="#4f86c6" />
      <path
        d="M29.4 16C26.2 10 20.4 7.8 15.4 8.9 11.6 9.8 8.8 12.8 7.4 16 8.8 19.2 11.6 22.2 15.4 23.1 20.4 24.2 26.2 22 29.4 16Z"
        fill="#82b4e4"
      />
      <path
        d="M19.8 11.6C18.2 14.4 18.2 17.6 19.8 20.4M12.6 14.2C13.2 15.4 13.2 16.6 12.6 17.8"
        fill="none"
      />
      <circle cx="24" cy="14.6" r="1.3" fill="currentColor" stroke="none" />
    </g>
  ),
  dairy: (
    <g transform="translate(-.9 -.2)">
      <path
        d="M8 6H15V9.4C15 11.6 18 12.8 18 16.4V25.8A3 3 0 0 1 15 28.8H8A3 3 0 0 1 5 25.8V16.4C5 12.8 8 11.6 8 9.4Z"
        fill="#fffefb"
      />
      <path d="M5 17H18V23H5Z" fill="#a9cbec" />
      <path d="M7.4 3.2H15.6V6.6H7.4Z" fill="#4f86c6" />
      <path
        d="M22.4 14.4C26 14.4 28.8 19.6 28.8 23A6.4 6.2 0 0 1 16 23C16 19.6 18.8 14.4 22.4 14.4Z"
        fill="#f3cda2"
      />
      <path
        d="M19.2 22.4C19.4 20.6 20 19.2 21 18.2"
        fill="none"
        stroke="#fff"
        strokeOpacity=".85"
        strokeWidth="1.9"
      />
    </g>
  ),
  bakery: (
    <>
      <path
        d="M6.8 14.2C2.8 12.6 3.4 5 10.2 5H21.8C28.6 5 29.2 12.6 25.2 14.2V24.6A2.6 2.6 0 0 1 22.6 27.2H9.4A2.6 2.6 0 0 1 6.8 24.6Z"
        fill="#c98744"
      />
      <path
        d="M9.8 12.4C6.6 11.6 7 7.9 10.6 7.9H21.4C25 7.9 25.4 11.6 22.2 12.4V23.4A.9 .9 0 0 1 21.3 24.3H10.7A.9 .9 0 0 1 9.8 23.4Z"
        fill="#fae2b4"
        stroke="none"
      />
      <path d="M13 13.4V15M18.8 12.4V14M15.8 18.6V20.2" fill="none" stroke="#c98744" />
    </>
  ),
  meals: (
    <>
      <path d="M5.4 18.6H2.4M26.6 18.6H29.6" fill="none" strokeWidth="2.6" />
      <path
        d="M5.4 15.2H26.6V22.8A5.4 5.4 0 0 1 21.2 28.2H10.8A5.4 5.4 0 0 1 5.4 22.8Z"
        fill="#3f5fb4"
      />
      <path d="M6.4 15.2C6.4 10.8 10.6 8.8 16 8.8S25.6 10.8 25.6 15.2Z" fill="#8fb4e0" />
      <path d="M4.4 15.2H27.6" fill="none" />
      <circle cx="16" cy="6.4" r="2.3" fill="#efbd45" />
      <path
        d="M8.8 19V22.4C8.8 23.6 9.4 24.4 10.4 24.8"
        fill="none"
        stroke="#fff"
        strokeOpacity=".6"
        strokeWidth="1.9"
      />
    </>
  ),
  starches: (
    <g transform="rotate(24 16 16)">
      <path d="M16 31V10" fill="none" />
      <g fill="#f5c84e">
        <path d="M16 11.4C12.8 8.6 12.8 4.2 16 1 19.2 4.2 19.2 8.6 16 11.4Z" />
        <path d="M16 19.2C11.2 19.2 8.2 16 8.4 11 13 11 16 14.2 16 19.2Z" />
        <path d="M16 19.2C20.8 19.2 23.8 16 23.6 11 19 11 16 14.2 16 19.2Z" />
        <path d="M16 27.2C11.2 27.2 8.2 24 8.4 19 13 19 16 22.2 16 27.2Z" />
        <path d="M16 27.2C20.8 27.2 23.8 24 23.6 19 19 19 16 22.2 16 27.2Z" />
      </g>
    </g>
  ),
  canned: (
    <>
      <path d="M6.4 7.4V25C6.4 27.2 10.6 29 16 29S25.6 27.2 25.6 25V7.4Z" fill="#c6cdd0" />
      <path
        d="M6.4 11.6C6.4 13.8 10.6 15.6 16 15.6S25.6 13.8 25.6 11.6V21.4C25.6 23.6 21.4 25.4 16 25.4S6.4 23.6 6.4 21.4Z"
        fill="#4c9a8f"
      />
      <ellipse cx="16" cy="7.2" rx="9.6" ry="4" fill="#eceff0" />
      <path d="M13.4 7.4A2.6 1.2 0 0 1 18.6 7.4" fill="none" strokeWidth="1.4" />
      <circle cx="16" cy="20.4" r="2.7" fill="#f6dc9a" stroke="none" />
    </>
  ),
  condiments: (
    <>
      <path
        d="M13.2 7V11C13.2 13.4 8.8 14.4 8.8 19.2V26.2A2.8 2.8 0 0 0 11.6 29H20.4A2.8 2.8 0 0 0 23.2 26.2V19.2C23.2 14.4 18.8 13.4 18.8 11V7Z"
        fill="#a3b23f"
      />
      <path d="M8.8 18.6H23.2V24.8H8.8Z" fill="#fffefb" />
      <path d="M13 2.8H19V7.4H13Z" fill="#b9793f" />
      <path
        d="M16 19.4C17.2 20.8 17.7 21.6 17.7 22.4A1.7 1.6 0 0 1 14.3 22.4C14.3 21.6 14.8 20.8 16 19.4Z"
        fill="#a3b23f"
        stroke="none"
      />
    </>
  ),
  spices: (
    <>
      <path d="M11.8 15.6C7.6 13.2 6.6 8.8 8.4 5.2 12.4 6.8 14.4 11 13.6 15.6Z" fill="#8cb267" />
      <path d="M16.4 16.6 23.2 4.4A2.3 2.3 0 0 1 27.2 6.7L20.6 18Z" fill="#f3dfc0" />
      <path
        d="M4 15H28C28 20.8 24.8 24.8 20.4 26.2L21.6 29H10.4L11.6 26.2C7.2 24.8 4 20.8 4 15Z"
        fill="#b8733d"
      />
      <path
        d="M8 18.6C8.6 20.6 9.8 22 11.4 22.8"
        fill="none"
        stroke="#fff"
        strokeOpacity=".6"
        strokeWidth="1.9"
      />
    </>
  ),
  sweets: (
    <g transform="rotate(-32 16 16)">
      <path d="M10 16 2.4 10.4C3.8 13.8 3.8 18.2 2.4 21.6Z" fill="#f4b3cb" />
      <path d="M22 16 29.6 10.4C28.2 13.8 28.2 18.2 29.6 21.6Z" fill="#f4b3cb" />
      <circle cx="16" cy="16" r="7.6" fill="#dc6a97" />
      <path
        d="M13.4 9.6C15.2 13.4 15.2 18.6 13.4 22.4M18.6 9.6C20.4 13.4 20.4 18.6 18.6 22.4"
        fill="none"
        stroke="#fdeaf1"
        strokeWidth="2.1"
      />
      <circle cx="16" cy="16" r="7.6" fill="none" />
    </g>
  ),
  drinks: (
    <g transform="translate(1.3 0)">
      <path d="M18 16 20.6 4.6 25.4 3" fill="none" strokeWidth="2" />
      <path
        d="M8 9.6H25L23 26.6A2.7 2.7 0 0 1 20.3 29H12.7A2.7 2.7 0 0 1 10 26.6Z"
        fill="#fffefb"
        fillOpacity=".75"
      />
      <path
        d="M8.7 15H24.3L23 26.6A2.7 2.7 0 0 1 20.3 29H12.7A2.7 2.7 0 0 1 10 26.6Z"
        fill="#8f7cc8"
      />
      <circle cx="8.6" cy="9.4" r="4.6" fill="#f6d354" />
      <path d="M8.6 6.4V12.4M5.6 9.4H11.6" fill="none" stroke="#fffefb" strokeWidth="1.3" />
      <path d="M13 19.6 13.6 24.4" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1.9" />
    </g>
  ),
  other: (
    <>
      <path d="M11.6 11V7.4A4.4 4.4 0 0 1 20.4 7.4V11" fill="none" />
      <path d="M6.8 9.4H25.2L26.8 29H5.2Z" fill="#d3ab73" />
      <path d="M25.2 9.4 26.8 29H21.6L20.8 9.4Z" fill="#b98e56" />
      <path d="M12 13.4V10.6M17.2 13.4V10.6" fill="none" />
      <path d="M9.6 18.8H16.8M9.4 22.6H14" fill="none" stroke="#fffefb" strokeWidth="1.9" />
    </>
  ),
} satisfies Record<Ingredient['category'], ReactNode>

interface CategoryMarkProps {
  category: Ingredient['category']
  className: string
}

export function CategoryMark({ category, className }: CategoryMarkProps) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 32 32"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('shrink-0', className)}
    >
      {CATEGORY_DRAWINGS[category]}
    </svg>
  )
}
