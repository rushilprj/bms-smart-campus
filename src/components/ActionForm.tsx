import {
  createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState,
  type ComponentPropsWithoutRef, type SubmitEvent,
} from 'react'
import { AlertCircle, CheckCircle2 } from 'lucide-react'

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
type Issue = { field: Field, text: string }
const Validation = createContext<{ issues: Issue[], id: string } | null>(null)

export function useActionFeedback() {
  const [current, setCurrent] = useState<{ area: string, message: string, success: boolean } | null>(null)
  const clear = useCallback(() => setCurrent(null), [])
  const report = useCallback((area: string, message: string, success = false) => {
    setCurrent({ area, message, success })
  }, [])
  function feedback(area: string) {
    return current?.area === area ? { message: current.message, success: current.success } : {}
  }
  return { clear, report, feedback }
}

function cleanLabel(text: string | null | undefined): string {
  return (text ?? '').replace(/^\d+\.\s*/, '').replace(/\s*\*$/, '').trim()
}

function fieldName(field: Field): string {
  const label = field.labels?.[0]
  const spanText = cleanLabel(label?.querySelector('span')?.textContent)
  const labelText = cleanLabel(label?.firstChild?.textContent) || cleanLabel(label?.textContent)
  return (
    cleanLabel(field.getAttribute('aria-label')) ||
    spanText ||
    labelText ||
    cleanLabel(field.getAttribute('placeholder')) ||
    cleanLabel(field.getAttribute('name')) ||
    'This field'
  )
}

function fieldIssue(field: Field): string | null {
  if (!field.willValidate) return null
  const name = fieldName(field)
  const value = field.value
  if (field.validity.badInput) return name + ' — enter a valid value.'
  if (field.validity.valueMissing || (field.required && field.type !== 'password' && !value.trim())) {
    return name + ' is required.'
  }
  if (!value) return null
  if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
    return name + ' — enter a valid email address.'
  }
  if (field.validity.patternMismatch) return field.title || name + ' — check the format.'
  if ('minLength' in field && value.length < field.minLength) {
    return name + ' must be at least ' + field.minLength + ' characters.'
  }
  if (!field.validity.valid) return name + ' — ' + field.validationMessage
  return null
}

function validate(form: HTMLFormElement): Issue[] {
  const issues: Issue[] = []
  for (const control of Array.from(form.elements)) {
    if (!(control instanceof HTMLInputElement || control instanceof HTMLSelectElement ||
          control instanceof HTMLTextAreaElement)) continue
    const text = fieldIssue(control)
    if (text) issues.push({ field: control, text })
  }
  return issues
}

// Keep feedback local to the form even when another form or dialog is open.
export function ActionForm({ children, onSubmit, onClear, ...props }:
  ComponentPropsWithoutRef<'form'> & { onClear?: () => void }) {
  const [issues, setIssues] = useState<Issue[]>([])
  const id = useId()
  const submitted = useRef<HTMLFormElement | null>(null)
  useLayoutEffect(() => {
    const form = submitted.current
    submitted.current = null
    if (!form || !issues.length) return
    form.querySelector('.action-feedback')?.scrollIntoView({ block: 'nearest' })
    form.querySelector('button[type="submit"]')?.scrollIntoView({ block: 'nearest' })
  }, [issues])
  useEffect(() => {
    const previous = issues.map(({ field }) => field.getAttribute('aria-describedby'))
    issues.forEach(({ field }, index) => {
      field.setAttribute('aria-invalid', 'true')
      if (!index) field.setAttribute('aria-describedby', [previous[index], id].filter(Boolean).join(' '))
    })
    return () => issues.forEach(({ field }, index) => {
      field.removeAttribute('aria-invalid')
      if (!index) {
        const old = previous[index]
        if (old) field.setAttribute('aria-describedby', old)
        else field.removeAttribute('aria-describedby')
      }
    })
  }, [issues, id])

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const errors = validate(event.currentTarget)
    submitted.current = event.currentTarget
    setIssues(errors)
    onClear?.()
    if (!errors.length) onSubmit?.(event)
  }

  return (
    <Validation.Provider value={{ issues, id }}>
      <form {...props} noValidate onSubmit={submit} onChangeCapture={event => {
        onClear?.()
        if (issues.length) setIssues(validate(event.currentTarget))
      }}>
        {children}
      </form>
    </Validation.Provider>
  )
}

// Place immediately before the corresponding action, including modal actions.
export function ActionFeedback({ message, success = false }: {
  message?: string | null
  success?: boolean
}) {
  const validation = useContext(Validation)
  const issue = validation?.issues[0]
  const ref = useRef<HTMLDivElement>(null)
  const text = issue?.text || message
  const saved = !issue && success
  useEffect(() => {
    const box = ref.current
    if (!box || !text || issue) return
    // For server errors only. Re-checking a field must not pull the user away from it.
    if (!saved) {
      box.scrollIntoView({ block: 'nearest' })
      box.closest('form')?.querySelector('button[type="submit"]')?.scrollIntoView({ block: 'nearest' })
    }
  }, [text, saved, issue])
  if (!text) return null
  return (
    <div ref={ref} className={'action-feedback' + (saved ? ' saved' : '')}
         role={saved ? 'status' : 'alert'}>
      {saved ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
      <span id={validation?.id}>{text}</span>
      {issue && (
        <button type="button" onClick={() => {
          issue.field.focus({ preventScroll: true })
          issue.field.scrollIntoView({ block: 'center' })
        }}>Go to field</button>
      )}
    </div>
  )
}
