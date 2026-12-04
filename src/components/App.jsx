import { useEffect, useRef, useState } from 'react'
import '../css/app.css'
import Navbar from './Navbar.jsx'
import HomeView from './HomeView.jsx'
import AppsView from './AppsView.jsx'
import FeaturesView from './FeaturesView.jsx'
import CliView from './CliView.jsx'
import AboutView from './AboutView.jsx'
import AppDetailView from './AppDetailView.jsx'
import NxgetLogo from './NxgetLogo.jsx'
import AboutModal from './AboutModal.jsx'
import { SiGithub, SiReact, SiVite } from 'react-icons/si'
import { useLang } from '../lib/uiText.js'
import { useScrollReveal } from '../lib/motion.js'
import { useCatalog } from './DataContext.jsx'
import { appHash, cleanUrl, readAppId } from '../lib/appLink.js'
import pkg from '../../package.json'

const GITHUB_URL = import.meta.env.VITE_GITHUB_URL
const INITIAL_APPS_STATE = { query: '', platform: 'all', category: 'all', page: 1 }

const App = () => {
  const { t } = useLang()
  useScrollReveal()
  const { apps, status } = useCatalog()
  const [view, setView] = useState(() => (readAppId() ? 'app-detail' : 'home'))
  const [appsState, setAppsState] = useState(INITIAL_APPS_STATE)
  const savedScroll = useRef(0)
  const [aboutOpen, setAboutOpen] = useState(false)
  const [selectedId, setSelectedId] = useState(readAppId)
  const [returnView, setReturnView] = useState(() => (readAppId() ? 'apps' : 'home'))
  const returnRef = useRef(returnView)
  returnRef.current = returnView
  const [homeSplashDone, setHomeSplashDone] = useState(() => Boolean(readAppId()))
  const [appsTitlePlayed, setAppsTitlePlayed] = useState(false)
  const [discoverPlayed, setDiscoverPlayed] = useState(false)
  const homeSplashActive = view === 'home' && !homeSplashDone
  const selectedApp = apps.find(a => a.id === selectedId)

  useEffect(() => {
    const onPop = e => {
      const id = readAppId()
      if (id) {
        setSelectedId(id)
        setView('app-detail')
        window.scrollTo({ top: 0, behavior: 'auto' })
        return
      }
      const target = e.state?.view ?? returnRef.current
      setView(target)
      const top = target === 'apps' ? savedScroll.current : 0
      requestAnimationFrame(() => window.scrollTo({ top, behavior: 'auto' }))
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    document.title = view === 'app-detail' && selectedApp ? `${selectedApp.name} — nxget` : 'nxget — App Portal'
  }, [view, selectedApp])

  const clearAppUrl = target => {
    if (readAppId()) window.history.pushState({ view: target }, '', cleanUrl())
  }

  const nav = (v, q = '', focusSearch = false) => {
    if (v === 'apps') setAppsState({ ...INITIAL_APPS_STATE, query: q, focusSearch })
    clearAppUrl(v)
    setView(v)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const goBack = () => {
    clearAppUrl(returnView)
    setView(returnView)
    if (returnView === 'apps') {
      const top = savedScroll.current
      requestAnimationFrame(() => window.scrollTo({ top, behavior: 'auto' }))
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const openDetail = app => {
    if (view === 'apps') savedScroll.current = window.scrollY
    if (view !== 'app-detail') window.history.replaceState({ view }, '')
    if (readAppId() !== app.id) window.history.pushState(null, '', appHash(app.id))
    setSelectedId(app.id)
    setReturnView(view === 'app-detail' ? returnView : view)
    setView('app-detail')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="container">
      <Navbar view={view} onNav={nav} hidden={homeSplashActive} onOpenAbout={() => setAboutOpen(true)} />
      <main key={view} className="view-content">
        {view === 'home'       && (
          <HomeView
            onNav={nav}
            onSelect={openDetail}
            splashAlreadyPlayed={homeSplashDone}
            onSplashDone={() => setHomeSplashDone(true)}
            discoverAlreadyPlayed={discoverPlayed}
            onDiscoverPlayed={() => setDiscoverPlayed(true)}
          />
        )}
        {view === 'apps'       && (
          <AppsView
            state={appsState}
            onStateChange={setAppsState}
            onSelect={openDetail}
            titleAlreadyPlayed={appsTitlePlayed}
            onTitlePlayed={() => setAppsTitlePlayed(true)}
          />
        )}
        {view === 'features'   && <FeaturesView onNav={nav} />}
        {view === 'cli'        && <CliView />}
        {view === 'about'      && <AboutView onOpenAbout={() => setAboutOpen(true)} />}
        {view === 'app-detail' && selectedApp && (
          <AppDetailView key={selectedApp.id} app={selectedApp} onBack={goBack} onSelect={openDetail} />
        )}
        {view === 'app-detail' && !selectedApp && (
          <div className="app-missing">
            <p className="apps-empty">
              {t(status === 'loading' ? 'catalog.loading' : status === 'error' ? 'catalog.error' : 'appDetail.notFound')}
            </p>
            {status !== 'loading' && (
              <button className="app-missing-btn" type="button" onClick={() => nav('apps')}>{t('home.viewAll')}</button>
            )}
          </div>
        )}
      </main>

      <footer className={`ftr${homeSplashActive ? ' ftr--hidden' : ''}`}>
        <div className="ftr-body">
          <div className="ftr-brand">
            <button className="ftr-logo-btn" onClick={() => nav('home')} aria-label={t('nav.home')}>
              <NxgetLogo />
            </button>
            <p className="ftr-tagline">{t('footer.tagline')}</p>
          </div>

          <div className="ftr-actions">
            {GITHUB_URL && (
              <a className="ftr-social-btn" href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                <SiGithub />
              </a>
            )}
            <button className="ftr-version" onClick={() => setAboutOpen(true)}>
              v{pkg.version}{pkg.build ? ` · ${pkg.build}` : ''}
            </button>
          </div>
        </div>

        <div className="ftr-bottom">
          <span className="ftr-copy">© 2026 vlT · Veronesi Lorenzo</span>
          <span className="ftr-sep">·</span>
          <span className="ftr-stack">
            {t('footer.builtWith')} <SiReact className="ftr-stack-icon" /> React {t('footer.and')} <SiVite className="ftr-stack-icon" /> Vite
          </span>
        </div>
      </footer>

      {aboutOpen && <AboutModal onClose={() => setAboutOpen(false)} />}
    </div>
  )
}

export default App
