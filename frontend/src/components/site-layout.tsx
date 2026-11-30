import { Header } from "./header";
import { SocialLinks } from "./social-links";
import { site } from "@/config/site";
export function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Header />
      {children}
      <footer>
        <div className="footer-grid">
          <div>
            <a className="footer-brand" href="/">
              <img
                src="/artwork/original-logo.png"
                alt=""
                width={58}
                height={58}
              />
              <span>
                <strong lang="hi">अर्ध सैनिक कैंटीन</strong>
                <b>ARDH SAINIK CANTEEN</b>
              </span>
            </a>
            <p>
              Serving Kanti with everyday essentials and value for every family.
            </p>
            <SocialLinks
              facebookUrl={site.facebookUrl}
              instagramUrl={site.instagramUrl}
              youtubeUrl={site.youtubeUrl}
            />
          </div>
          <div>
            <h3>Explore</h3>
            <a href="/products">Our products</a>
            <a href="/#categories">Browse categories</a>
            <a href="/#offers">Offers & savings</a>
          </div>
          <div>
            <h3>Your canteen</h3>
            <a
              href={site.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Facebook ↗
            </a>
            <a
              href={site.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram ↗
            </a>
            <a href="/#reviews">Customer reviews</a>
            <a href={site.youtubeUrl} target="_blank" rel="noopener noreferrer">
              YouTube ↗
            </a>
            <a href="/#events">Store updates</a>
            <a href="/#visit">Location & timings</a>
          </div>
          <div>
            <h3>We’re here to help</h3>
            <a href="tel:+917355973262">{site.phone}</a>
            <a
              href="https://wa.me/917355973262"
              target="_blank"
              rel="noreferrer"
            >
              Chat on WhatsApp ↗
            </a>
            <p>{site.address}</p>
            <p>{site.hours}</p>
          </div>
        </div>
        <div className="footer-bottom">
          <small>© {new Date().getFullYear()} ARDH SAINIK CANTEEN, Kanti</small>
          <strong className="footer-credit">
            Made with ❤️ by{" "}
            <a
              href="https://rapidsaurabh.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
            >
              rapidsaurabh
            </a>
          </strong>
        </div>
      </footer>
    </>
  );
}
