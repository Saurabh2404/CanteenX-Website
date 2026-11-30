import Link from "next/link";
import { Phone, ArrowUpRight } from "lucide-react";
import { site } from "@/config/site";
const navigation = [
  ["Products", "/products"],
  ["Categories", "/#categories"],
  ["Savings", "/#offers"],
  ["Visit us", "/#visit"],
];
export function Header() {
  return (
    <div className="site-header-shell">
      <div className="store-announcement">
        <span lang="hi">अपनों की अपनी दुकान</span>
        <span>Open every day · 10:00 AM–8:30 PM</span>
      </div>
      <header className="site-header">
        <Link href="/" className="brand">
          <img
            src="/artwork/original-logo.png"
            alt="Ardh Sainik Canteen logo"
            width={64}
            height={72}
          />
          <span>
            <strong lang="hi">अर्ध सैनिक कैंटीन, कांटी</strong>
            <b>ARDH SAINIK CANTEEN KANTI</b>
          </span>
        </Link>
        <nav className="desktop-navigation" aria-label="Main navigation">
          {navigation.map(([name, href]) => (
            <Link href={href} prefetch={false} key={href}>
              {name}
            </Link>
          ))}
        </nav>
        <a
          className="header-contact"
          href="tel:+917355973262"
          aria-label={`Call the canteen ${site.phone}`}
        >
          <Phone size={17} />
          <span>{site.phone}</span>
        </a>
        <details
          className="mobile-navigation"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.currentTarget.open = false;
              event.currentTarget.querySelector("summary")?.focus();
            }
          }}
        >
          <summary>
            Menu <span lang="hi">/ मेन्यू</span>
          </summary>
          <nav aria-label="Mobile navigation">
            {navigation.map(([name, href]) => (
              <Link
                href={href}
                prefetch={false}
                key={href}
                onClick={(event) => {
                  event.currentTarget
                    .closest("details")
                    ?.removeAttribute("open");
                }}
              >
                {name}
                <ArrowUpRight size={16} />
              </Link>
            ))}
            <a href="https://wa.me/917355973262">
              Chat on WhatsApp
              <ArrowUpRight size={16} />
            </a>
          </nav>
        </details>
      </header>
    </div>
  );
}
