import { useState } from 'react'
import {
  ArrowRight,
  Check,
  CornerDownRight,
  FolderKanban,
  Layers,
  Lightbulb,
  ShieldCheck,
} from 'lucide-react'
import { Button } from '../components/Button'
import { Logo } from '../components/Brand'
import { useCarry } from '../context/CarryContext'
import { friendlyError } from '../lib/errors'
import { Link, useRouter } from '../lib/router'
import { SITE } from '../lib/site'

export function LandingPage() {
  const { enterGuestDemo, notify } = useCarry()
  const { navigate } = useRouter()
  const [demoBusy, setDemoBusy] = useState(false)

  async function handleTryDemo() {
    setDemoBusy(true)
    try {
      await enterGuestDemo()
      navigate('/app')
    } catch (error) {
      notify(
        friendlyError(error, 'We could not open the demo workspace. Try again.'),
        'error',
      )
    } finally {
      setDemoBusy(false)
    }
  }

  return (
    <div className="landing-page">
      <header className="landing-nav">
        <div className="landing-container landing-nav-inner">
          <Logo to="/" />
          <nav className="landing-links" aria-label="Page sections">
            <a href="#loop">The loop</a>
            <a href="#why">Why Carry</a>
            <a href="#built">Built on Amplify</a>
          </nav>
          <div className="landing-actions">
            <Link to="/login" className="nav-signin">
              Sign in
            </Link>
            <Button
              variant="primary"
              size="sm"
              loading={demoBusy}
              onClick={handleTryDemo}
              iconRight={<ArrowRight size={15} />}
            >
              Try the live demo
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="landing-container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">
                {SITE.competition}
                <span className="eyebrow-separator">·</span>
                {SITE.category}
              </p>
              <h1>
                The playbook that <em>learns.</em>
              </h1>
              <p className="hero-lede">
                Every project ends with a lesson. Carry turns that lesson into a
                change the next project can&apos;t ignore.
              </p>
              <div className="hero-actions">
                <Button
                  size="lg"
                  loading={demoBusy}
                  onClick={handleTryDemo}
                  iconRight={<ArrowRight size={18} />}
                >
                  Try the live demo
                </Button>
                <Link to="/signup" className="btn btn--secondary btn--lg">
                  Create an account
                </Link>
              </div>
              <p className="hero-note">
                No sign-up for the demo. You get your own isolated workspace.
              </p>
              <ul className="hero-proof">
                <li>
                  <Check size={14} aria-hidden="true" />
                  Built on AWS Amplify Gen 3
                </li>
                <li>
                  <Check size={14} aria-hidden="true" />
                  Postgres + row-level security
                </li>
                <li>
                  <Check size={14} aria-hidden="true" />
                  $0 paid APIs
                </li>
              </ul>
            </div>

            <div className="hero-visual">
              <div className="hero-art-wrap">
                <div
                  className="hero-art"
                  role="img"
                  aria-label="A sample playbook diff: version 2 becomes version 3 when Confirm DNS ownership is added, carried from the Northwind site project."
                >
                  <div className="hero-art-head">
                    <div>
                      <span className="art-kicker">Client launch</span>
                      <span className="art-caption">The playbook</span>
                    </div>
                    <span className="art-versions">
                      v2
                      <ArrowRight size={13} aria-hidden="true" />
                      <strong>v3</strong>
                    </span>
                  </div>

                  <div className="art-step art-step--muted">
                    <span className="art-index">01</span>
                    <span className="art-title">Hold the kickoff call</span>
                  </div>
                  <div className="art-step art-step--muted">
                    <span className="art-index">02</span>
                    <span className="art-title">Write the decision map</span>
                  </div>
                  <div className="art-step art-step--new">
                    <span className="art-index art-index--plus">+</span>
                    <span className="art-title">
                      Confirm DNS ownership
                      <small>Carried from Northwind site</small>
                    </span>
                    <span className="art-new">New</span>
                  </div>
                  <div className="art-step art-step--muted">
                    <span className="art-index">04</span>
                    <span className="art-title">Send a same-day recap</span>
                  </div>

                  <div className="hero-art-foot">
                    <span className="art-chip">
                      <Check size={12} aria-hidden="true" />
                      Carried into v3
                    </span>
                    <span className="art-stamp">Every change keeps its reason.</span>
                  </div>
                </div>

                <div className="hero-note-card">
                  <span className="eyebrow">The rule</span>
                  <p>A lesson only counts when it changes a step.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="loop" className="landing-section loop-section">
          <div className="landing-container">
            <div className="section-heading">
              <p className="eyebrow">The loop</p>
              <h2>
                Retrospectives that actually change the next project.
              </h2>
              <p className="section-lede">
                No new ritual to invent. Carry attaches itself to the one your
                team already has.
              </p>
            </div>

            <ol className="loop-grid">
              <li className="loop-card">
                <span className="loop-number">01</span>
                <span className="loop-icon">
                  <FolderKanban size={22} aria-hidden="true" />
                </span>
                <h3>Finish the project</h3>
                <p>
                  Work starts on a version and stays pinned to it. When the
                  project closes, its record is intact.
                </p>
              </li>
              <li className="loop-card">
                <span className="loop-number">02</span>
                <span className="loop-icon">
                  <Lightbulb size={22} aria-hidden="true" />
                </span>
                <h3>Turn the lesson into a diff</h3>
                <p>
                  Add, change, or remove a step. No free-floating advice, no
                  post-mortem that ends as a paragraph.
                </p>
              </li>
              <li className="loop-card">
                <span className="loop-number">03</span>
                <span className="loop-icon">
                  <Layers size={22} aria-hidden="true" />
                </span>
                <h3>Carry it into the next version</h3>
                <p>
                  Approve the change and every new project starts with it,
                  pointing back to the project that taught you.
                </p>
              </li>
            </ol>
          </div>
        </section>

        <section id="why" className="landing-section why-section">
          <div className="landing-container why-grid">
            <div className="why-quote">
              <p className="eyebrow">Why it works</p>
              <blockquote>
                “A post-mortem should be a <em>diff</em> to the future, not a
                document in a folder.”
              </blockquote>
              <p>
                Most teams already learn. They just don&apos;t have a mechanism
                that makes the learning show up in the next kickoff.
              </p>
            </div>

            <ul className="feature-list">
              <li>
                <span className="feature-icon">
                  <Layers size={20} aria-hidden="true" />
                </span>
                <div>
                  <h3>Versioned, not edited</h3>
                  <p>
                    Every lesson creates a new immutable version. Nothing is
                    quietly rewritten underneath a running project.
                  </p>
                </div>
              </li>
              <li>
                <span className="feature-icon">
                  <CornerDownRight size={20} aria-hidden="true" />
                </span>
                <div>
                  <h3>Provenance by default</h3>
                  <p>
                    A new step keeps the project and lesson that caused it. The
                    playbook explains itself.
                  </p>
                </div>
              </li>
              <li>
                <span className="feature-icon">
                  <FolderKanban size={20} aria-hidden="true" />
                </span>
                <div>
                  <h3>Projects stay pinned</h3>
                  <p>
                    Work in flight keeps the version it started on. Only the
                    next project inherits the improvement.
                  </p>
                </div>
              </li>
              <li>
                <span className="feature-icon">
                  <ShieldCheck size={20} aria-hidden="true" />
                </span>
                <div>
                  <h3>Private by construction</h3>
                  <p>
                    Amplify Auth and Postgres row-level security isolate every
                    workspace. The publishable key is not a permission.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </section>

        <section id="built" className="landing-section built-section">
          <div className="landing-container">
            <div className="built-band">
              <div className="built-copy">
                <p className="eyebrow eyebrow--light">Built on the new AWS Amplify</p>
                <h2>One command from a repo to a real backend.</h2>
                <p>
                  Carry runs on Amplify Gen 3: managed Postgres, email and
                  password sign-in, a Data API, and row-level security. No paid
                  AI, no external data services, no surprise spend.
                </p>
                <div className="built-chips" aria-label="Technology used">
                  <span>Amplify Auth</span>
                  <span>Postgres 17</span>
                  <span>Row-level security</span>
                  <span>Data API</span>
                  <span>Agent Toolkit skill</span>
                </div>
              </div>
              <div className="built-stats">
                <div>
                  <strong>$0</strong>
                  <span>running cost on Basic</span>
                </div>
                <div>
                  <strong>1</strong>
                  <span>playbook that compounds</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="final-cta">
          <div className="landing-container final-cta-inner">
            <div>
              <p className="eyebrow">See it with real sample data</p>
              <h2>Your next project can start smarter.</h2>
            </div>
            <Button
              size="lg"
              loading={demoBusy}
              onClick={handleTryDemo}
              iconRight={<ArrowRight size={18} />}
            >
              Try the live demo
            </Button>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container footer-inner">
          <Logo to="/" />
          <p>
            Built for the{' '}
            <a href={SITE.competitionUrl} target="_blank" rel="noreferrer">
              {SITE.competition} Competition
            </a>{' '}
            <span aria-hidden="true">·</span> {SITE.category}
          </p>
          <div className="footer-links">
            {SITE.repoUrl && (
              <a href={SITE.repoUrl} target="_blank" rel="noreferrer">
                Code
              </a>
            )}
            {SITE.articleUrl && (
              <a href={SITE.articleUrl} target="_blank" rel="noreferrer">
                Article
              </a>
            )}
            {SITE.videoUrl && (
              <a href={SITE.videoUrl} target="_blank" rel="noreferrer">
                Demo video
              </a>
            )}
          </div>
        </div>
      </footer>
    </div>
  )
}
