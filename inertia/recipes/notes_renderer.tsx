import { splitBold } from '~/recipes/format'

/**
 * Notes are plain lines with **bold** markers, nothing more.
 */
export function NotesRenderer({ notes }: { notes: string }) {
  return (
    <>
      {notes.split('\n').map((line, index) => (
        <p key={`${index}-${line}`} className="my-1 first:mt-0 last:mb-0">
          {splitBold(line).map((part, partIndex) =>
            part.bold ? <strong key={partIndex}>{part.text}</strong> : part.text
          )}
        </p>
      ))}
    </>
  )
}
