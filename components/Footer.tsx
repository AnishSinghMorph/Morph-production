const SOCIALS = [
  { name: "Facebook", href: "https://www.facebook.com/share/1BZ3GpzEzn/", key: "facebook" },
  { name: "YouTube", href: "https://www.youtube.com/@morph_productions", key: "youtube" },
  { name: "X", href: "https://x.com/MorphProX", key: "x" },
  { name: "Instagram", href: "https://www.instagram.com/morph_productions/", key: "instagram" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer id="footer" className="row row--flex footer font-nitti">
      <div className="footer__row" id="contact">
        <div className="footer__col">
          <span>
            <a href="mailto:contact@morphproductions.in">contact@morphproductions.in</a>
          </span>
        </div>

        <div className="footer__col social-mobile">
          <ul className="social-box">
            {SOCIALS.map((s) => (
              <li key={s.key}>
                <a href={s.href} target="_blank" rel="noopener noreferrer">
                  <img src={`/assets/${s.key}-filled.png`} alt={s.name} className="filled" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__col"></div>
        <div className="footer__col" id="copyright"></div>
      </div>

      <div className="footer_row social-row">
        <div className="footer__col">
          <ul className="social-box">
            {SOCIALS.map((s) => (
              <li key={s.key}>
                <a href={s.href} target="_blank" rel="noopener noreferrer">
                  <img src={`/assets/${s.key}-outline.png`} alt={s.name} className="outline" />
                  <img src={`/assets/${s.key}-filled.png`} alt={s.name} className="filled" />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="footer__col" id="copyright">
          Copyright {year} Morph Productions
          <br />
          All Rights Reserved
        </div>
      </div>

      <div className="footer__row">
        <div className="footer__col">
          A unit of <br />
          <a href="https://getmorph.com" target="_blank" rel="noopener noreferrer">
            Morph Digital Solutions
          </a>
        </div>
        <div className="footer__col"></div>
        <div className="footer__col">
          <span style={{ fontWeight: "bold" }}>MORPH DIGITAL SOLUTIONS</span>
          <br />
          1st floor, Jyothi Tower,
          <br />
          2, 1st Cross Rd, Madhava Nagar,
          <br />
          Gandhi Nagar, Bengaluru, Karnataka 560001.
          <br />
          <span style={{ fontWeight: "bold" }}>Phone: </span>+91 7568 7568 00
        </div>
      </div>
    </footer>
  );
}
