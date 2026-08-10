"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "@/lib/gsap";
import MenuBurger from "./MenuBurger";

type NavItem = { href: string; label: string };

/** Scroll movement smaller than this doesn't count as a direction change. */
const SCROLL_DELTA = 10;

/** Must match the .menu--closing wipe duration in master3860.css. */
const MENU_CLOSE_MS = 550;

const NAV_ITEMS: NavItem[] = [
  { href: "/about", label: "About us" },
  { href: "/valavaara", label: "Valavaara -the film" },
  { href: "/contact", label: "Contact us" },
];

type HeaderProps = {
  /**
   * Pages whose content sits on a plain light background carry the white
   * `with-bg` bar (dark logo + nav). This is the *only* thing that decides it:
   * the scroll handler used to also switch it on when you scrolled back up,
   * which produced a ~60ms white flash on Contact (a dark page that must never
   * show a white bar) and was a no-op everywhere else, since Home opts out and
   * About/Valavaara already carry it permanently.
   *
   * This also drives the logo colour - see the note on the inline SVG <style>.
   */
  withBgDefault?: boolean;
  /**
   * Home only: header sits over a bright hero video, so logo/nav/burger go
   * dark. The rules live in home.css keyed off `.header--dark`; see the note
   * there for why they're scoped to a class rather than to `#logo` directly.
   */
  dark?: boolean;
  copyrightYear: number;
};

export default function Header({ withBgDefault = false, dark = false, copyrightYear }: HeaderProps) {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  // Real class on <header>, as React state rather than an imperative
  // classList call: written straight to the DOM it would outlive a
  // client-side navigation. As state it's re-derived every render.
  const [slideOut, setSlideOut] = useState(false);

  // The mobile menu is nothing but a body class the legacy CSS keys off
  // (.menu--visible turns #header into a full-viewport panel and unhides
  // .main-nav). Owned here rather than inside MenuBurger because the nav
  // links live here too, and they have to be able to close it.
  //
  // Closing needs a second class. `.main-nav` goes display:none the instant
  // .menu--visible comes off, and display can't be transitioned, so the panel
  // used to vanish in one frame. `.menu--closing` holds the menu's layout in
  // place for the length of the wipe-out, then drops it.
  useEffect(() => {
    const body = document.body;

    if (menuOpen) {
      if (closeTimer.current) {
        clearTimeout(closeTimer.current);
        closeTimer.current = null;
      }
      body.classList.remove("menu--closing");
      body.classList.add("menu--visible");
    } else if (body.classList.contains("menu--visible")) {
      body.classList.remove("menu--visible");
      body.classList.add("menu--closing");
      closeTimer.current = setTimeout(() => {
        body.classList.remove("menu--closing");
        closeTimer.current = null;
      }, MENU_CLOSE_MS);
    }
  }, [menuOpen]);

  // Unmount-only: don't strip the classes on every menuOpen change, or the
  // close animation would be cancelled the moment it started.
  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
      document.body.classList.remove("menu--visible", "menu--closing");
    },
    []
  );

  // On the old static site every nav link was a full page load, so the menu
  // died with the document. Client-side routing keeps the class alive, which
  // left the open menu pinned over the page you just navigated to.
  //
  // Adjusted during render rather than in an effect: React re-runs this
  // component immediately with the corrected state, before committing anything
  // to the DOM, so the open menu never paints over the new route.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setMenuOpen(false);
    setSlideOut(false);
  }

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const headerHeight = header.getBoundingClientRect().height;
    let lastY = 0;

    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        if (document.body.classList.contains("menu--visible")) return;
        const y = self.scroll();

        // Ignore sub-threshold movement. Without this, Lenis inertia and
        // rubber-band at the ends of a short page flip the scroll direction
        // several times per second, which showed up as the white bar
        // flickering in and out on Contact.
        if (Math.abs(y - lastY) <= SCROLL_DELTA) return;
        const goingDown = y > lastY;
        lastY = y;

        setSlideOut(goingDown && y > headerHeight);
      },
    });

    return () => trigger.kill();
  }, []);

  return (
    <header
      id="header"
      ref={headerRef}
      className={`row row--flex${withBgDefault ? " with-bg" : ""}${slideOut ? " slideOut" : ""}${
        dark ? " header--dark" : ""
      }`}
    >
      <div id="logo">
        <Link href="/">
          <svg
            version="1.1"
            id="Layer_1"
            xmlns="http://www.w3.org/2000/svg"
            xmlnsXlink="http://www.w3.org/1999/xlink"
            width="126.96"
            height="63.17"
            viewBox="0 0 1024.4 226.4"
            style={{ enableBackground: "new 0 0 1024.4 226.4" } as React.CSSProperties}
            xmlSpace="preserve"
          >
            {/* Do NOT try to drive the logo colour from here. master3860.css
                carries a global `#logo path { fill: #faf8f1 }` - an ID +
                element selector, which outranks this class selector no matter
                what it says. It matches the three <path> letters (O, R, P) but
                not the two <polygon> ones (M, H), so anything set here reaches
                only half the wordmark and splits it into two colours. Colour is
                switched entirely by the header.with-bg / header.dark /
                .menu--visible override rules that already exist alongside that
                base rule; this fill just matches the base. */}
            <style type="text/css">{`.st0 { fill-rule: evenodd; clip-rule: evenodd; fill: #faf8f1; }`}</style>
            <g id="XMLID_00000143588247844317787270000002659431165549363900_">
              <polygon
                id="XMLID_00000042008323745160390670000008801108984802257062_"
                className="st0"
                points="0,0 0,224.4 44.2,224.4 44.2,133.6
							107.7,220.8 171.5,133.6 171.5,224.4 215.7,224.4 215.7,0 107.7,147.5 0,0 	"
              />
              <path
                className="st0"
                d="M351,3c-30.9,0-57.1,10.9-79.1,32.8
							c-22,21.9-33,48.2-33,78.6c0,30.7,11,56.8,33,78.6c22,21.9,48.2,32.8,79.1,32.8s57.1-10.9,79.1-32.8c22-21.9,33-47.9,33-78.6
							s-11-56.8-33-78.6C408.1,13.9,381.7,3,351,3L351,3z M398.3,161.4c-13.1,13-29.1,19.5-47.6,19.5c-18.4,0-34.5-6.5-47.6-19.5
							c-13.1-13-19.6-28.7-19.6-47.3c0-18.3,6.5-34,19.6-47.3C316.2,53.8,332,47,350.7,47c18.4,0,34.2,6.5,47.6,19.8
							c13.1,13,19.9,29,19.9,47.3C418.2,132.7,411.7,148.4,398.3,161.4L398.3,161.4z"
              />
              <path
                className="st0"
                d="M621.9,124.5c9.3-13,14-25.1,14-41.7V76
							c0-21.3-6.3-35.5-21.5-50.6C599.2,10.3,578,3,556.6,3h-72.2v220.6h44.5v-86l57,86h54.3L590,146.9
							C604.6,141.3,612.7,137.5,621.9,124.5L621.9,124.5z M581.3,100.5c-6.6,6.5-11,8.9-20.3,8.9h-31.9V47.3h25.1
							c9.3,0,20.9,2.4,27.5,8.9c6.6,6.5,9,12.7,9,21.6C590,86.6,587.6,94,581.3,100.5L581.3,100.5z"
              />
              <path
                className="st0"
                d="M772.5,3h-33h-44.3v78.2V115h-48.1l-17.5,44
							h65.6v0.3v67.1h44.3v-67.1h33c21.4,0,39.5-7.5,55-22.8c15.1-15.3,22.9-33.5,22.9-55.1s-7.4-39.8-22.9-55.4
							C812,10.5,793.9,3,772.5,3L772.5,3z M795.9,104.8c-6.5,6.6-14.3,9.9-23.5,9.9h-33V81.2V47.6h33c9.2,0,16.9,3.3,23.5,9.9
							c6.5,6.6,9.8,14.7,9.8,23.7C805.7,90.5,802.5,98.5,795.9,104.8L795.9,104.8z"
              />
              <polygon
                id="XMLID_00000081649131229879614300000017509644945694598313_"
                className="st0"
                points="980.8,3 980.8,92.2 915.6,92.2
							915.6,3 871.7,3 871.7,226.1 915.6,226.1 915.6,136.9 980.8,136.9 980.8,226.1 1024.4,226.1 1024.4,3 980.8,3 	"
              />
            </g>
          </svg>
        </Link>
      </div>

      <MenuBurger
        open={menuOpen}
        onToggle={() => {
          setMenuOpen((v) => !v);
          // The header has to be on screen either way. It also keeps the wipe
          // panel (#header::before, position:fixed) off a transformed ancestor,
          // which would otherwise become its containing block.
          setSlideOut(false);
        }}
      />

      <div className="mobile--helper"></div>

      <ul className="main-nav">
        {NAV_ITEMS.map((item) => (
          <li key={item.href} className={pathname === item.href ? "active" : undefined}>
            {/* Closing here as well as on pathname change: tapping the link for
                the page you're already on doesn't change the route, so the
                effect above would never fire and the menu would stay open. */}
            <Link href={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="menu_secondary-column font-nitti">
        <a className="legal" href="/article/privacy-policy.html">
          Privacy Policy
        </a>
        <br />
        <a className="legal" href="/article/terms-of-use.html">
          Terms of Use
        </a>

        <div className="copyright">
          Copyright {copyrightYear}
          <br />
          Morph Productions
          <br />
          All Rights Reserved
        </div>
      </div>
    </header>
  );
}
