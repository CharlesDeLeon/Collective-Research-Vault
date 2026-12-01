import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ModalShell from '../ui/ModalShell'
import Field, { inputCls } from '../upload/Field'
import { DocIcon } from '../dashboard/icons'
import SpringCheck from '../reactbits/SpringCheck'
import useAuth from '../../context/useAuth'
import { submitAccessRequest } from '../../services/accessRequestService'
import PrivacyNotice from '../public/PrivacyNotice'
import WrappedSelect from '../ui/WrappedSelect'

const PURPOSE_MIN = 20
const PURPOSE_MAX = 1000

const PURPOSE_OPTIONS = [
  { value: 'literature_review', label: 'Literature review / related work' },
  { value: 'academic_research', label: 'Academic research' },
  { value: 'teaching', label: 'Teaching / classroom use' },
  { value: 'citation', label: 'Citation / referencing' },
  { value: 'collaboration', label: 'Collaboration with the authors' },
  { value: 'policy', label: 'Policy / decision-making' },
  { value: 'personal_learning', label: 'Personal interest / learning' },
  { value: 'other', label: 'Other (please specify)' },
]
const NAME_MAX = 100
const INSTITUTION_MAX = 150
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(v) {
  const errors = {}
  if (!v.name.trim()) errors.name = 'Enter your full name.'
  if (!EMAIL_RE.test(v.email.trim())) errors.email = 'Enter a valid email address.'
  if (!v.institution.trim()) errors.institution = 'Enter your institution.'
  if (!v.purpose) errors.purpose = 'Please select a purpose.'
  else if (v.purpose === 'other' && v.purposeDetail.trim().length < PURPOSE_MIN) {
    errors.purpose = `Please explain in at least ${PURPOSE_MIN} characters.`
  }
  if (!v.consent) errors.consent = 'Please agree to continue.'
  return errors
}

const border = (error) => (error ? 'border-danger-border' : 'border-form-line-soft')

export default function AccessRequestModal({ paper, onClose }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    institution: '',
    purpose: '',
    purposeDetail: '',
    consent: false,
  })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setValues((v) => ({ ...v, [key]: value }))
    if (errors[key]) setErrors((x) => ({ ...x, [key]: undefined }))
  }

  const setConsent = (checked) => {
    setValues((v) => ({ ...v, consent: checked }))
    if (errors.consent) setErrors((x) => ({ ...x, consent: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) return
    setStatus('sending')
    try {
      const chosen = PURPOSE_OPTIONS.find((o) => o.value === values.purpose)
      const purposeText = values.purpose === 'other'
        ? values.purposeDetail.trim()
        : (chosen?.label ?? values.purpose)
      const { ref } = await submitAccessRequest(paper.slug, {
        name: values.name.trim(),
        email: values.email.trim(),
        institution: values.institution.trim(),
        purpose: purposeText,
        consent: values.consent,
      })
      navigate(`/request/submitted?ref=${encodeURIComponent(ref)}`)
    } catch {
      setStatus('error')
    }
  }

  return (
    <ModalShell title="Request full paper" icon={DocIcon} onClose={onClose}>
      <form onSubmit={submit} noValidate className="px-1 pb-1 pt-4">
        <p className="m-0 mb-5 line-clamp-2 text-sm leading-relaxed text-fg-subtle">
          For: <span className="font-medium text-fg">{paper.title}</span>
        </p>
        <div className="grid gap-5">
          <Field label="Full name" error={errors.name}>
            <input
              type="text"
              maxLength={NAME_MAX}
              autoComplete="name"
              value={values.name}
              onChange={set('name')}
              placeholder="E.g. Juan Dela Cruz"
              className={`${inputCls} ${border(errors.name)}`}
            />
          </Field>
          <Field label="Email" error={errors.email}>
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              value={values.email}
              onChange={set('email')}
              placeholder="E.g. juan.delacruz@email.com"
              className={`${inputCls} ${border(errors.email)}`}
            />
          </Field>
          <Field label="Institution" error={errors.institution}>
            <input
              type="text"
              maxLength={INSTITUTION_MAX}
              autoComplete="organization"
              value={values.institution}
              onChange={set('institution')}
              placeholder="E.g. Name of institution"
              className={`${inputCls} ${border(errors.institution)}`}
            />
          </Field>
          <Field label="Purpose" error={errors.purpose}>
            <WrappedSelect
              value={values.purpose}
              onChange={(v) => setValues((prev) => ({ ...prev, purpose: v }))}
              items={PURPOSE_OPTIONS.map((o) => ({ id: o.value, name: o.label }))}
              placeholder="Select a reason…"
              ariaLabel="Purpose of access request"
              allowClear={false}
            />
            {values.purpose === 'other' && (
              <>
                <textarea
                  rows={4}
                  maxLength={PURPOSE_MAX}
                  value={values.purposeDetail}
                  onChange={set('purposeDetail')}
                  placeholder="Please describe your purpose in at least 20 characters."
                  className={`${inputCls} mt-2 h-auto min-h-24 resize-y py-3 leading-relaxed ${border(errors.purpose)}`}
                />
                <span className="mt-1 block text-right text-xs text-fg-ghost">
                  {values.purposeDetail.length}/{PURPOSE_MAX}
                </span>
              </>
            )}
          </Field>
          <div>
            <SpringCheck
              checked={values.consent}
              onChange={setConsent}
              label="I agree that my details may be shared with the paper’s adviser and authors so they can review this request."
              ariaLabel="I agree that my details may be shared with the paper’s adviser and authors so they can review this request."
              color="var(--color-fg)"
              fillColor="var(--color-link)"
              checkColor="var(--color-surface)"
              boxSize={20}
              boxRadius={6}
              fontSize={14}
              strike="none"
              doneOpacity={1}
              className="consent-check text-sm leading-relaxed text-fg/85"
            />
            {errors.consent && (
              <p role="alert" className="mb-0 mt-1.5 text-xs text-danger-fg">
                {errors.consent}
              </p>
            )}
          </div>
        </div>
        {status === 'error' && (
          <p role="alert" className="mb-0 mt-4 text-sm text-danger-fg">
            We couldn’t send your request. Please try again.
          </p>
        )}
        <PrivacyNotice className="mt-4" />
        <button
          type="submit"
          disabled={status === 'sending'}
          className="mt-6 min-h-12 w-full rounded-xl bg-cta text-base font-semibold text-cta-fg disabled:opacity-60"
        >
          {status === 'sending' ? 'Sending…' : 'Send request'}
        </button>
      </form>
    </ModalShell>
  )
}
