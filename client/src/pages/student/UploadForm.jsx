import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import useAuth from '../../context/useAuth'
import { glass, ROUTES } from '../../components/dashboard/constants'
import Field, { inputCls } from '../../components/upload/Field'
import FileDropzone, { validateFile } from '../../components/upload/FileDropzone'
import GroupSelect from '../../components/group/GroupSelect'
import WrappedSelect from '../../components/ui/WrappedSelect'
import { getMyGroups as fetchMyGroups, uploadPaper, replacePaperFile } from '../../services/uploadService'
import { getPaperDetail, updatePaper } from '../../services/paperService'
import { fetchGalleryPapers } from '../../services/galleryService'
import api from '../../services/api'
import PrivacyNotice from '../../components/public/PrivacyNotice'
import { canEdit } from '../../utils/paperRules'

const TITLE_MAX = 300
const ABSTRACT_MIN = 50
const ABSTRACT_MAX = 2000
const KEYWORDS_MAX = 8
const URL_PATTERN = /^https?:\/\/\S+$/i

const border = (error) => (error ? 'border-danger' : 'border-white/15')

function GroupSummary({ group }) {
  return (
    <div className="min-w-0 rounded-xl border border-white/15 bg-white/5 p-4">
      <p className="m-0 wrap-break-word text-base font-semibold">{group.name}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {[group.strand, group.section, group.schoolYear].filter(Boolean).map((v) => (
          <span key={v} className="max-w-full min-w-0 rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-gold wrap-break-word">
            {v}
          </span>
        ))}
      </div>
      {group.adviser && <p className="mb-0 mt-2 wrap-break-word text-xs text-white/60">Adviser: {group.adviser}</p>}
    </div>
  )
}

function PaperFormBody({ groups, paper }) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const editing = Boolean(paper)
  const [groupId, setGroupId] = useState(() => {
    if (paper?._groupName) {
      const g = groups.find((x) => x.name === paper._groupName)
      if (g) return g.id
    }
    if (paper?.groupId) return paper.groupId
    return groups.length === 1 ? groups[0].id : ''
  })
  const [title, setTitle] = useState(paper?.title ?? '')
  const [authors, setAuthors] = useState(paper ? (paper.authors ?? []) : (user?.name ? [user.name] : []))
  const [authorInput, setAuthorInput] = useState('')
  const [authorPick, setAuthorPick] = useState('')
  const [abstract, setAbstract] = useState(paper?.abstract ?? '')
  const [keywords, setKeywords] = useState(paper ? (paper.keywords ?? []) : [])
  const [keywordInput, setKeywordInput] = useState('')
  const [keywordPick, setKeywordPick] = useState('')
  const [groupMembers, setGroupMembers] = useState([])
  const [existingKeywords, setExistingKeywords] = useState([])
  const [videoUrl, setVideoUrl] = useState(paper?.videoUrl ?? '')

  const [file, setFile] = useState(null)
  const [fileError, setFileError] = useState('')
  const [showErrors, setShowErrors] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const group = groups.find((g) => String(g.id) === String(groupId))
  const keywordList = keywords
  const authorList = authors

  // Fetch group members for author suggestions
  useEffect(() => {
    if (!groupId) { setGroupMembers([]); return }
    let live = true
    api.get(`/groups/${groupId}`).then((res) => {
      if (!live) return
      const members = res.data?.data?.members ?? []
      setGroupMembers(members.map((m) => m.name).filter(Boolean))
    }).catch(() => { if (live) setGroupMembers([]) })
    return () => { live = false }
  }, [groupId])

  // Fetch existing keywords from the gallery for suggestions
  useEffect(() => {
    let live = true
    fetchGalleryPapers().then((rows) => {
      if (!live) return
      const set = new Set()
      for (const r of rows || []) {
        for (const k of (r.keywords || [])) {
          if (k) set.add(String(k).trim())
        }
      }
      setExistingKeywords([...set].sort())
    }).catch(() => { if (live) setExistingKeywords([]) })
    return () => { live = false }
  }, [])

  const addAuthor = () => {
    const v = authorInput.trim()
    if (!v) return
    if (!authors.includes(v)) setAuthors((a) => [...a, v])
    setAuthorInput('')
  }
  const removeAuthor = (a) => setAuthors((list) => list.filter((x) => x !== a))
  const addKeyword = () => {
    const v = keywordInput.trim().replace(/,+$/, '').trim()
    if (!v) return
    if (!keywords.includes(v)) setKeywords((k) => [...k, v])
    setKeywordInput('')
  }
  const removeKeyword = (k) => setKeywords((list) => list.filter((x) => x !== k))

  const errors = {
    group: groupId ? '' : 'Select your research group.',
    title: title.trim() ? '' : 'Research title is required.',
    authors: authorList.length ? '' : 'List at least one author.',
    abstract: abstract.trim().length >= ABSTRACT_MIN ? '' : `Write at least ${ABSTRACT_MIN} characters.`,
    keywords:
      keywordList.length === 0
        ? 'Add at least one keyword.'
        : keywordList.length > KEYWORDS_MAX
          ? `Use up to ${KEYWORDS_MAX} keywords.`
          : '',
    file: !editing && !file ? 'A file is required for new submissions.' : fileError,
    videoUrl:
      videoUrl.trim() && !URL_PATTERN.test(videoUrl.trim())
        ? 'Enter a full URL starting with http:// or https://.'
        : '',
  }
  const hasErrors = Object.values(errors).some(Boolean)
  const show = (key) => (showErrors ? errors[key] : '')

  const handleFileChange = (next) => {
    setFile(next)
    setFileError(next ? validateFile(next) : (editing ? '' : 'A file is required for new submissions.'))
  }

  const submit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    if (hasErrors) {
      setShowErrors(true)
      return
    }
    if (!editing && !file) {
      setSubmitError('A file (PDF/DOC/DOCX) is required for a new submission.')
      setShowErrors(true)
      return
    }
    setSubmitting(true)
    const group = groups.find((g) => String(g.id) === String(groupId))
    const year = group?.schoolYear ? group.schoolYear.split('-')[0] : ''
    try {
      if (editing) {
        await updatePaper(paper.id, {
          title: title.trim(),
          authors: authorList,
          abstract: abstract.trim(),
          keywords: keywordList,
          program: group?.strand || group?.program,
          schoolYear: group?.schoolYear,
          videoUrl: videoUrl.trim(),
        })
        if (file) await replacePaperFile(paper.id, file)
      } else {
        await uploadPaper({
          title: title.trim(),
          authors: authorList.join(', '),
          program: group?.strand || group?.program || '',
          year,
          schoolYear: group?.schoolYear || '',
          abstract: abstract.trim(),
          keywords: keywordList.join(', '),
          videoUrl: videoUrl.trim(),
          groupId,
          file,
        })
      }
      navigate(ROUTES.myPapers, { state: { notice: editing ? 'Changes saved.' : 'Proposal submitted.' } })
    } catch (err) {
      setSubmitError(err?.response?.data?.message || 'Could not save your paper. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className={`${glass} mx-auto mt-6 max-w-4xl p-5 sm:p-8`}>
      <div className="grid min-w-0 gap-6">
        {groups.length === 0 ? (
          <p className="m-0 rounded-xl border border-warn/40 bg-warn/10 p-4 text-sm text-warn-ink">
            You are not part of a research group yet. Ask your adviser to add you before submitting a paper.
          </p>
        ) : groups.length === 1 ? (
          <GroupSummary group={groups[0]} />
        ) : (
          <>
            <GroupSelect
              groups={groups}
              value={groupId}
              onChange={setGroupId}
              label="Research Group"
              placeholder="Select group"
              ariaLabel="Research Group"
              wrapperClassName=""
              variant="student"
              disabled={editing && Boolean(group)}
              error={show('group')}
              className={`border bg-form-bg px-4 py-3 text-form-fg ${border(show('group'))}`}
            />
            {group && <GroupSummary group={group} />}
          </>
        )}

        <Field label="Research Title" error={show('title')}>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={TITLE_MAX}
            placeholder="E.g. Impact of AI on Education"
            className={`${inputCls} ${border(show('title'))}`}
          />
        </Field>

        <Field label="Author(s)" error={show('authors')}>
          {groupMembers.length > 0 && (
            <WrappedSelect
              value={authorPick}
              onChange={(v) => {
                if (v && !authors.includes(v)) setAuthors((a) => [...a, v])
                setAuthorPick('')
              }}
              items={groupMembers.filter((m) => !authors.includes(m)).map((m) => ({ id: m, name: m }))}
              placeholder="Add from group members…"
              ariaLabel="Add author from group members"
              wrapperClassName="mb-2"
              variant="student"
            />
          )}
          <div className="flex gap-2">
            <input
              value={authorInput}
              onChange={(e) => setAuthorInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addAuthor() } }}
              maxLength={TITLE_MAX}
              placeholder="Or type a name and press Add"
              className={`${inputCls} ${border(show('authors'))}`}
            />
            <button
              type="button"
              onClick={addAuthor}
              className="shrink-0 rounded-xl bg-gold/20 px-4 text-sm font-semibold text-gold transition hover:bg-gold/30"
            >
              Add
            </button>
          </div>
          {authors.length > 0 && (
            <ul className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0">
              {authors.map((a) => (
                <li key={a} className="flex items-center gap-1 rounded-full border border-gold/60 px-3 py-1 text-xs text-[#FFD27F]">
                  <span className="max-w-[12rem] truncate">{a}</span>
                  <button type="button" onClick={() => removeAuthor(a)} aria-label={`Remove ${a}`} className="text-[#FFD27F]/70 hover:text-danger-ink">×</button>
                </li>
              ))}
            </ul>
          )}
        </Field>

        <Field label="Research Overview" error={show('abstract')}>
          <textarea
            value={abstract}
            onChange={(e) => setAbstract(e.target.value)}
            maxLength={ABSTRACT_MAX}
            rows={7}
            placeholder="Summarize what you studied, how, and what you found or expect to find."
            className={`${inputCls} h-auto min-h-40 resize-y py-3 leading-relaxed ${border(show('abstract'))}`}
          />
          <span className="mt-1 block text-right text-xs text-white/50">
            {abstract.length}/{ABSTRACT_MAX}
          </span>
        </Field>

        <div className="min-w-0">
          <Field label="Keywords" error={show('keywords')}>
            {existingKeywords.length > 0 && (
              <WrappedSelect
                value={keywordPick}
                onChange={(v) => {
                  if (v && !keywords.includes(v)) setKeywords((k) => [...k, v])
                  setKeywordPick('')
                }}
                items={existingKeywords.filter((k) => !keywords.includes(k)).map((k) => ({ id: k, name: k }))}
                placeholder="Add from existing keywords…"
                ariaLabel="Add existing keyword"
                wrapperClassName="mb-2"
                variant="student"
              />
            )}
            <div className="flex gap-2">
              <input
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addKeyword() } }}
                placeholder="Or type a new keyword and press Add"
                className={`${inputCls} ${border(show('keywords'))}`}
              />
              <button
                type="button"
                onClick={addKeyword}
                className="shrink-0 rounded-xl bg-gold/20 px-4 text-sm font-semibold text-gold transition hover:bg-gold/30"
              >
                Add
              </button>
            </div>
          </Field>
          {keywords.length > 0 && (
            <ul className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0">
              {keywords.map((k) => (
                <li key={k} className="flex items-center gap-1 rounded-full border border-gold/60 px-3 py-1 text-xs text-[#FFD27F]">
                  <span className="max-w-[12rem] truncate">{k}</span>
                  <button type="button" onClick={() => removeKeyword(k)} aria-label={`Remove ${k}`} className="text-[#FFD27F]/70 hover:text-danger-ink">×</button>
                </li>
              ))}
            </ul>
          )}
          <p className="mb-0 mt-2 text-xs text-white/50">Up to {KEYWORDS_MAX} keywords.</p>
        </div>

        <Field label="Video URL (optional)" error={show('videoUrl')}>
          <input
            type="url"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="https://example.com/presentation-video"
            className={`${inputCls} ${border(show('videoUrl'))}`}
          />
        </Field>

        <div className="min-w-0">
          <Field label={editing ? 'Replace file (optional)' : 'Paper file (PDF/DOC/DOCX)'}>
            <FileDropzone
              file={file}
              error={showErrors ? errors.file : ''}
              onChange={handleFileChange}
            />
          </Field>
          <p className="mb-0 mt-2 text-xs text-white/50">
            {editing ? 'Leave empty to keep the existing file.' : 'Required for new submissions (max 20 MB).'}
          </p>
        </div>

      </div>

      {submitError && (
        <p role="alert" className="mb-0 mt-6 text-sm text-danger-ink">
          {submitError}
        </p>
      )}

      <PrivacyNotice className="mt-6" />

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          to={ROUTES.myPapers}
          className="grid h-12 place-items-center rounded-xl border border-white/25 px-6 text-base font-medium text-white/85 hover:bg-white/10"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={submitting || groups.length === 0}
          className="h-12 rounded-xl bg-linear-to-br/srgb from-gold to-gold-soft px-8 text-base font-semibold text-ink transition enabled:hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? 'Saving…' : editing ? 'Save changes' : 'Submit proposal'}
        </button>
      </div>
    </form>
  )
}

export default function UploadForm() {
  const { paperId } = useParams()
  const [state, setState] = useState({ key: '', groups: [], paper: null, error: false })
  const [reloadKey, setReloadKey] = useState(0)
  const key = paperId ?? 'new'

  useEffect(() => {
    let live = true
    const groupsPromise = fetchMyGroups().then((rows) =>
      (rows || []).map((g) => ({
        id: g.group_id,
        name: g.group_name,
        strand: g.program || g.strand || '',
        section: g.section || '',
        schoolYear: g.school_year || '',
        adviser: g.adviser_name ?? g.adviser ?? '',
      }))
    )
    const paperPromise = paperId
      ? getPaperDetail(paperId).then((p) => ({
          id: p.id,
          title: p.title,
          authors: p.authors || [],
          abstract: p.abstract || '',
          keywords: p.keywords || [],
          groupId: p.groupId,
          _groupName: p.groupName,
          status: p.status,
          groupName: p.groupName,
          program: p.program,
          schoolYear: p.schoolYear,
          videoUrl: p.videoUrl,
        }))
      : Promise.resolve(null)
    Promise.all([groupsPromise, paperPromise])
      .then(([groups, paper]) => {
        if (live) setState({ key, groups, paper, error: false })
      })
      .catch(() => {
        if (live) setState({ key, groups: [], paper: null, error: true })
      })
    return () => {
      live = false
    }
  }, [key, paperId, reloadKey])

  const ready = state.key === key
  const blocked = ready && paperId && (!state.paper || !canEdit(state.paper.status))

  return (
    <div className="font-display">
      <Link to={ROUTES.myPapers} className="inline-flex min-h-11 items-center gap-2 text-sm text-white/80">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" />
        </svg>
        My Papers
      </Link>
      <h1 className="mb-0 mt-2 text-3xl font-bold">{paperId ? 'Edit Paper' : 'New Paper'}</h1>

      {!ready ? (
        <div className="mx-auto mt-6 h-96 max-w-4xl animate-pulse rounded-2xl bg-white/[0.07]" />
      ) : state.error ? (
        <div role="alert" className="mx-auto mt-6 max-w-4xl rounded-2xl border border-danger/40 bg-danger/10 p-6">
          <p className="m-0 text-sm text-danger-ink">Could not load the form.</p>
          <button
            type="button"
            onClick={() => setReloadKey((n) => n + 1)}
            className="mt-4 inline-flex min-h-10 items-center rounded-lg border border-danger/50 px-4 text-sm font-semibold text-danger-ink hover:bg-danger/10"
          >
            Retry
          </button>
        </div>
      ) : blocked ? (
        <div className={`${glass} mx-auto mt-6 max-w-4xl p-6`}>
          <p className="m-0 text-lg font-semibold">
            {state.paper ? 'This paper can’t be edited' : 'Paper not found'}
          </p>
          <p className="mb-0 mt-2 text-sm text-white/70">
            {state.paper
              ? 'You can edit a paper only while it is a Proposal or marked For Revision.'
              : 'It may have been removed.'}
          </p>
          <Link
            to={ROUTES.myPapers}
            className="mt-5 inline-grid h-12 place-items-center rounded-xl bg-linear-to-br/srgb from-gold to-gold-soft px-7 text-base font-semibold text-ink"
          >
            Back to My Papers
          </Link>
        </div>
      ) : (
        <PaperFormBody key={key} groups={state.groups} paper={state.paper} />
      )}
    </div>
  )
}