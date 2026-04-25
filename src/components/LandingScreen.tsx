const roadmapItems = [
  'Move and kite through the clearing',
  'Auto-fire into incoming slimes',
  'Pull in rune drops to build score',
  'Draft one upgrade after each clear',
]

type LandingScreenProps = {
  onStart: () => void
}

export function LandingScreen({ onStart }: LandingScreenProps) {
  return (
    <main className="relative isolate overflow-hidden">
      <div className="pointer-events-none absolute left-10 top-12 h-28 w-28 rounded-[32px] border border-rune/20 bg-rune/5" />
      <div className="pointer-events-none absolute bottom-12 right-10 h-36 w-36 rounded-full border border-ember/15 bg-ember/5" />

      <div className="mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6 py-8 md:px-10 lg:px-12">
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.12fr)_360px]">
          <section className="rr-panel-strong p-7 md:p-10">
            <div className="rr-chip">
              <span className="h-2 w-2 rounded-full bg-rune shadow-[0_0_12px_rgba(111,228,207,0.65)]" />
              Flat arcane forest run
            </div>

            <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-start">
              <img
                src="/rune-mark.svg"
                alt="Rune Rush emblem"
                className="h-18 w-18 rounded-[28px] border border-white/12 bg-[#101a25] p-4 shadow-aura"
              />

              <div className="space-y-4">
                <p className="text-sm uppercase tracking-[0.42em] text-rune/82">
                  Rune Rush
                </p>
                <h1 className="max-w-3xl text-4xl leading-[0.95] text-white md:text-6xl xl:text-[4.8rem]">
                  Hold the clearing. Shape the run.
                </h1>
                <p className="max-w-2xl text-base leading-7 text-mist/76 md:text-lg">
                  Move fast, survive the slime rush, gather runes, and take one
                  upgrade after every clean wave.
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <div className="rr-chip">WASD or arrows</div>
              <div className="rr-chip">Auto-fire live</div>
              <div className="rr-chip">Upgrade drafts live</div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={onStart} className="rr-button-primary">
                Start Game
              </button>
              <div className="rr-button-secondary cursor-default justify-start sm:min-w-[260px]">
                Current slice: playable arena prototype
              </div>
            </div>
          </section>

          <aside className="space-y-4">
            <article className="rr-panel overflow-hidden">
              <div className="border-b border-white/10 px-6 py-5">
                <p className="text-sm uppercase tracking-[0.38em] text-rune/80">
                  Current Loop
                </p>
              </div>

              <div className="space-y-3 px-6 py-6">
                {roadmapItems.map((item, index) => (
                  <div
                    key={item}
                    className="flex items-start gap-4 rounded-[22px] border border-white/8 bg-[#09111a] px-4 py-4"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-rune/25 bg-rune/10 text-sm font-semibold text-rune">
                      0{index + 1}
                    </div>
                    <p className="pt-1 text-sm leading-6 text-white/88">{item}</p>
                  </div>
                ))}
              </div>
            </article>

            <article className="rr-panel px-6 py-5">
              <p className="text-sm uppercase tracking-[0.32em] text-ember/92">
                Shell Note
              </p>
              <p className="mt-3 text-sm leading-6 text-mist/74">
                React frames the run. Canvas owns the arena, motion, and HUD.
              </p>
            </article>
          </aside>
        </div>
      </div>
    </main>
  )
}
