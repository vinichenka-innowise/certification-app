import { useRef, useState, type FormEvent } from 'react'
import { createSession, type Session } from './api.ts'

type FieldErrors = { title?: string; startsAt?: string }

function validate(title: string, startsAt: string): FieldErrors {
  const errors: FieldErrors = {}
  if (title.length < 3 || title.length > 80) {
    errors.title = 'Title must be 3 to 80 characters long.'
  }
  // A missing or incomplete value parses to NaN, which is never in the future.
  if (!(new Date(startsAt).getTime() > Date.now())) {
    errors.startsAt = 'Start must be a date and time in the future.'
  }
  return errors
}

type CreateSessionFormProps = {
  onCreated: (session: Session) => void
  onCancel: () => void
}

export function CreateSessionForm({
  onCreated,
  onCancel,
}: CreateSessionFormProps) {
  const [title, setTitle] = useState('')
  const [startsAt, setStartsAt] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [isPending, setIsPending] = useState(false)
  const [hasSubmitError, setHasSubmitError] = useState(false)
  // Blocks a second submit that arrives before the pending state is rendered.
  const isSubmitting = useRef(false)

  const titleRef = useRef<HTMLInputElement>(null)
  const startsAtRef = useRef<HTMLInputElement>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting.current) return

    const trimmedTitle = title.trim()
    const nextErrors = validate(trimmedTitle, startsAt)
    setErrors(nextErrors)
    setHasSubmitError(false)
    if (nextErrors.title || nextErrors.startsAt) {
      const firstInvalid = nextErrors.title ? titleRef : startsAtRef
      firstInvalid.current?.focus()
      return
    }

    isSubmitting.current = true
    setIsPending(true)
    let session: Session
    try {
      session = await createSession({
        title: trimmedTitle,
        startsAt: new Date(startsAt).toISOString(),
      })
    } catch {
      setHasSubmitError(true)
      return
    } finally {
      isSubmitting.current = false
      setIsPending(false)
    }
    onCreated(session)
  }

  return (
    <form
      className="session-form"
      aria-labelledby="session-form-heading"
      noValidate
      onSubmit={handleSubmit}
    >
      <h2 id="session-form-heading">New session</h2>

      <div className="field">
        <label htmlFor="session-title">Title</label>
        <input
          ref={titleRef}
          id="session-title"
          name="title"
          autoComplete="off"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          aria-invalid={errors.title !== undefined}
          aria-describedby={errors.title ? 'session-title-error' : undefined}
        />
        {errors.title ? (
          <p id="session-title-error" className="error" role="alert">
            {errors.title}
          </p>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor="session-start">Start date and time</label>
        <input
          ref={startsAtRef}
          id="session-start"
          name="startsAt"
          type="datetime-local"
          value={startsAt}
          onChange={(event) => setStartsAt(event.target.value)}
          aria-invalid={errors.startsAt !== undefined}
          aria-describedby={errors.startsAt ? 'session-start-error' : undefined}
        />
        {errors.startsAt ? (
          <p id="session-start-error" className="error" role="alert">
            {errors.startsAt}
          </p>
        ) : null}
      </div>

      {hasSubmitError ? (
        <p className="error" role="alert">
          The session could not be created. Please try again.
        </p>
      ) : null}

      <div className="form-actions">
        <button type="submit" disabled={isPending}>
          {isPending ? 'Creating…' : 'Create session'}
        </button>
        <button type="button" disabled={isPending} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
