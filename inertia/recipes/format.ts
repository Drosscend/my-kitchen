import { differenceInCalendarDays, intlFormatDistance } from '#utils/dates'
import { type Recipe, type RecipeIngredient, type RecipeStep } from '~/recipes/types'

const FRACTIONS: [number, string][] = [
  [1 / 8, '⅛'],
  [1 / 4, '¼'],
  [1 / 3, '⅓'],
  [3 / 8, '⅜'],
  [1 / 2, '½'],
  [5 / 8, '⅝'],
  [2 / 3, '⅔'],
  [3 / 4, '¾'],
  [7 / 8, '⅞'],
]

export function formatAmount(value: number) {
  if (Number.isInteger(value)) {
    return String(value)
  }

  const whole = Math.floor(value)
  const fraction = FRACTIONS.find(([ratio]) => Math.abs(value - whole - ratio) < 0.01)

  if (fraction) {
    return `${whole || ''}${fraction[1]}`
  }

  return value.toLocaleString('fr-FR', {
    maximumFractionDigits: value < 10 ? 1 : 0,
    useGrouping: false,
  })
}

export function formatDuration(seconds: number) {
  if (seconds < 60) {
    return `${seconds}s`
  }

  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return rest > 0 ? `${minutes}min ${rest}s` : `${minutes}min`
}

export function formatTimer(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
}

export function formatIngredient(ingredient: RecipeIngredient) {
  return [
    ingredient.amount === null ? '' : formatAmount(ingredient.amount),
    ingredient.unit ?? '',
    ingredient.name,
  ]
    .filter(Boolean)
    .join(' ')
}

export function ingredientsByRef(ingredients: RecipeIngredient[]) {
  return new Map(ingredients.map((ingredient) => [ingredient.ref, ingredient]))
}

type StepPart =
  | { kind: 'text'; text: string }
  | { kind: 'timer'; seconds: number }
  | { kind: 'ingredient'; ingredient: RecipeIngredient }

/**
 * Steps mention ingredients as "{ref}" and their own timer as "{timer}".
 * The text is split around the mentions so each can be rendered.
 */
export function splitStep(
  step: RecipeStep,
  ingredients: Map<string, RecipeIngredient>,
  options: { appendTimer: boolean }
): StepPart[] {
  const timerSeconds = step.timerSeconds || null
  const text =
    options.appendTimer && timerSeconds && !step.content.includes('{timer}')
      ? `${step.content} {timer}`
      : step.content

  return text
    .split(/\{([^}]+)\}/)
    .map((part, index): StepPart => {
      if (index % 2 === 0) {
        return { kind: 'text', text: part }
      }

      if (part === 'timer' && timerSeconds) {
        return { kind: 'timer', seconds: timerSeconds }
      }

      const ingredient = ingredients.get(part)
      return ingredient ? { kind: 'ingredient', ingredient } : { kind: 'text', text: `{${part}}` }
    })
    .filter((part) => part.kind !== 'text' || part.text)
}

/**
 * A line of notes split around its **bold** markers.
 */
export function splitBold(line: string) {
  return line
    .split(/\*\*(.+?)\*\*/)
    .map((text, index) => ({ text, bold: index % 2 === 1 }))
    .filter(({ text }) => text)
}

export function resolveStep(step: RecipeStep, ingredients: Map<string, RecipeIngredient>) {
  return splitStep(step, ingredients, { appendTimer: false })
    .map((part) => {
      switch (part.kind) {
        case 'text':
          return part.text
        case 'timer':
          return formatDuration(part.seconds)
        case 'ingredient':
          return formatIngredient(part.ingredient)
      }
    })
    .join('')
}

export function formatRecipeText(recipe: Recipe) {
  const ingredients = ingredientsByRef(recipe.ingredients)
  const lines = [recipe.title]

  if (recipe.description) {
    lines.push(recipe.description)
  }

  if (recipe.ingredients.length > 0) {
    lines.push('', 'INGRÉDIENTS')
    lines.push(...recipe.ingredients.map((ingredient) => `• ${formatIngredient(ingredient)}`))
  }

  if (recipe.steps.length > 0) {
    lines.push('', 'ÉTAPES')
    lines.push(
      ...recipe.steps.map(
        (step, index) =>
          `${index + 1}. ${step.title ? `${step.title} : ` : ''}${resolveStep(step, ingredients)}`
      )
    )
  }

  if (recipe.notes) {
    lines.push('', 'NOTES', recipe.notes)
  }

  return lines.join('\n').trim()
}

/**
 * "aujourd’hui", "hier", "il y a 3 jours", then weeks, months and years.
 * Left to choose the unit, date-fns would also count hours and quarters.
 */
export function formatSince(date: string, now = new Date()) {
  const days = differenceInCalendarDays(now, date)
  const unit = days < 7 ? 'day' : days < 31 ? 'week' : days < 366 ? 'month' : 'year'

  return intlFormatDistance(date, now, { locale: 'fr', unit })
}
