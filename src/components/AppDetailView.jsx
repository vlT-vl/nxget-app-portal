import { useEffect, useMemo, useState } from 'react'
import { dump as dumpYaml } from 'js-yaml'
import { HiArrowLeft, HiOutlineChevronDown, HiOutlineCommandLine, HiOutlineClipboard, HiOutlineCheck, HiOutlineGlobeAlt, HiOutlineArrowTopRightOnSquare } from 'react-icons/hi2'
import { SiGithub } from 'react-icons/si'
import AppCard from './AppCard.jsx'
import AppDownloadCard from './AppDownloadCard.jsx'
import AppScreenshots from './AppScreenshots.jsx'
import { useCatalog, PLATFORM_META, getPlatforms, useAppDownloads, useVersionHistory, useCategoryHues } from './DataContext.jsx'
import { VLT_CATEGORY } from '../lib/access.js'
import { useVoucher } from '../lib/voucherStore.js'
import { useLang } from '../lib/uiText.js'
import '../css/appdetailview.css'

const AppDetailView = ({ app, onBack, onSelect }) => {
  const { t, lang } = useLang()
  const [copied, setCopied] = useState(false)
  const { apps } = useCatalog()
  const categoryHues = useCategoryHues()
  const voucher = useVoucher(app)
  const locked = voucher.gated && !voucher.unlocked
  const repoLink = locked ? null : app.repo
  const source = useMemo(() => (voucher.unlocked ? { ...app, unlocked: true } : app), [app, voucher.unlocked])
  const { status, downloads, version, assetVersions } = useAppDownloads(source)
  const history = useVersionHistory(source)
  const [manifestChars, setManifestChars] = useState(0)
  const manifestText = useMemo(() => {
    if (app.__manifestText?.trim()) return app.__manifestText.trim()
    const { __manifestText, ...manifest } = app
    return dumpYaml(manifest, { noRefs: true, lineWidth: 90 }).trim()
  }, [app])

  useEffect(() => {
    if (!manifestText) return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setManifestChars(manifestText.length)
      return undefined
    }

    let timer
    let current = 0
    setManifestChars(0)

    const typeNext = () => {
      current = Math.min(manifestText.length, current + 1)
      setManifestChars(current)

      if (current === manifestText.length) {
        timer = setTimeout(() => {
          current = 0
          setManifestChars(0)
          timer = setTimeout(typeNext, 500)
        }, 5000)
        return
      }

      timer = setTimeout(typeNext, 18)
    }

    timer = setTimeout(typeNext, 500)
    return () => clearTimeout(timer)
  }, [manifestText])

  const manifestTyping = `${manifestText.slice(0, manifestChars)}${manifestChars < manifestText.length ? '▋' : ''}`

  const command = `nxget install ${app.id}`

  const formatDate = iso => new Intl.DateTimeFormat(lang === 'it' ? 'it-IT' : 'en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  }).format(new Date(iso))

  const copyCommand = async () => {
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {}
  }

  const related = apps.filter(a => a.id !== app.id && a.category === app.category).slice(0, 4)

  return (
    <section className="app-detail">
      <div className="detail-stage">
        {manifestText && (
          <div className="detail-manifest-parallax" aria-hidden="true">
            <span className="detail-manifest-name">{app.id}.yaml</span>
            <pre className="detail-manifest-code">{manifestTyping}</pre>
          </div>
        )}

        <div className="detail-inner">
          <div className="detail-content">
        <button className="detail-back" onClick={onBack}>
          <HiArrowLeft /> {t('appDetail.back')}
        </button>

        <AppDownloadCard app={app} status={status} downloads={downloads} voucher={voucher} />

        <AppScreenshots key={app.id} app={app} />

        <div className={`detail-columns${history.length > 0 ? ' detail-columns--split' : ''}`}>
          <div className="detail-info rv fx-glow">
            <h2 className="detail-info-title">{t('appDetail.infoTitle')}</h2>

            {app.about?.[lang] && <p className="detail-info-about">{app.about[lang]}</p>}

            <div className="detail-info-grid rv rv-kids">
              <div className="detail-info-field">
                <span className="detail-info-label">{t('appDetail.publisher')}</span>
                <span className="detail-info-value">{app.publisher}</span>
              </div>
              <div className="detail-info-field">
                <span className="detail-info-label">{t('appDetail.version')}</span>
                <span className="detail-info-value">
                  {status === 'loading' ? t('appDetail.loading') : (
                    <>
                      {version || (assetVersions.length === 0 && '—')}
                      {assetVersions.map(av => (
                        <span key={av.key} className={`detail-info-version-extra${version ? '' : ' detail-info-version-extra--solo'}`}>
                          {av.label} · {av.version}
                        </span>
                      ))}
                    </>
                  )}
                </span>
              </div>
              <div className="detail-info-field">
                <span className="detail-info-label">{t('appDetail.category')}</span>
                <div className="detail-info-tags">
                  <span
                    className={`detail-tag-pill${app.category === VLT_CATEGORY ? ' detail-tag-pill--vlt' : ''}`}
                    style={{ '--tag-hue': categoryHues.get(app.category) }}
                  >
                    {app.category}
                  </span>
                </div>
              </div>
              <div className="detail-info-field detail-info-field--platforms">
                <span className="detail-info-label">{t('appDetail.platforms')}</span>
                {status === 'loading' ? (
                  <span className="detail-info-value">{t('appDetail.loading')}</span>
                ) : getPlatforms(downloads).length > 0 ? (
                  <div className="detail-info-tags detail-info-tags--nowrap">
                    {getPlatforms(downloads).map(p => {
                      const Icon = PLATFORM_META[p].icon
                      return (
                        <span key={p} className="detail-tag-pill detail-tag-pill--platform" style={{ '--tag-hue': PLATFORM_META[p].hue }}>
                          <Icon className="detail-tag-pill-icon" />
                          {PLATFORM_META[p].label}
                        </span>
                      )
                    })}
                  </div>
                ) : (
                  <span className="detail-info-value">—</span>
                )}
              </div>
              <div className="detail-info-field">
                <span className="detail-info-label">{t('appDetail.appId')}</span>
                <span className="detail-info-value">{app.id}</span>
              </div>
            </div>
          </div>

          {history.length > 0 && (
            <div className="detail-info detail-versions-card rv fx-glow">
              <h2 className="detail-info-title">{t('appDetail.versionHistory')}</h2>
              <div className="detail-versions-scroll">
                <ol className={`version-timeline rv${history.length === 1 ? ' version-timeline--single' : ''}`}>
                  {history.map((v, i) => (
                    <li key={v.tag} className={`version-item${i === 0 ? ' version-item--latest' : ''}`} style={{ '--n': Math.min(i, 9) }}>
                      <span className="version-dot" aria-hidden="true" />
                      <div className="version-main">
                        {locked ? (
                          <span className="version-pill version-pill--static">
                            <span className="version-pill-tag">{v.name}</span>
                          </span>
                        ) : (
                          <a className="version-pill" href={v.url} target="_blank" rel="noopener noreferrer">
                            <span className="version-pill-tag">{v.name}</span>
                          </a>
                        )}
                        {i === 0 && history.length > 1 && <span className="version-latest">{t('appDetail.latest')}</span>}
                      </div>
                      <div className="version-meta">
                        <time className="version-date" dateTime={v.publishedAt}>{formatDate(v.publishedAt)}</time>
                        {!locked && <HiOutlineArrowTopRightOnSquare className="version-arrow" aria-hidden="true" />}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>

        {related.length > 0 && (
          <div className="detail-related rv fx-glow">
            <div className="detail-related-heading">
              <h2 className="section-title">{t('appDetail.moreIn')}</h2>
              <span
                className={`detail-tag-pill${app.category === VLT_CATEGORY ? ' detail-tag-pill--vlt' : ''}`}
                style={{ '--tag-hue': categoryHues.get(app.category) }}
              >
                {app.category}
              </span>
            </div>
            <div className="apps-grid">
              {related.map((a, i) => <AppCard key={a.id} app={a} index={i} onSelect={onSelect} featured />)}
            </div>
          </div>
        )}

        <details className="detail-cli rv fx-glow">
          <summary className="detail-cli-summary">
            <HiOutlineCommandLine className="detail-cli-icon" />
            <span className="detail-cli-summary-text">{t('appDetail.cliSummary')}</span>
            <span className="detail-soon-pill">{t('appDetail.comingSoon')}</span>
            <HiOutlineChevronDown className="detail-cli-chevron" />
          </summary>

          <div className="detail-cli-body">
            <div className="detail-command">
              <code>{command}</code>
              <button className="detail-copy-btn" onClick={copyCommand}>
                {copied ? <HiOutlineCheck /> : <HiOutlineClipboard />}
                {copied ? t('appDetail.copied') : t('appDetail.copy')}
              </button>
            </div>
            <p className="detail-install-note">
              {t('appDetail.cliNote')}
            </p>
          </div>
        </details>

        {(repoLink || app.url) && (
          <div className="detail-repo">
            {repoLink && (
              <a className="repo-pill" href={repoLink} target="_blank" rel="noopener noreferrer">
                <SiGithub className="repo-pill-icon" />
                <span>{t('downloadCard.viewOnGithub')}</span>
              </a>
            )}
            {app.url && (
              <a className="repo-pill" href={app.url} target="_blank" rel="noopener noreferrer">
                <HiOutlineGlobeAlt className="repo-pill-icon" />
                <span>{t('downloadCard.visitWebsite')}</span>
              </a>
            )}
          </div>
        )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default AppDetailView
