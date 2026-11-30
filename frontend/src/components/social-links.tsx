import { Facebook, Instagram, Phone, Youtube } from "lucide-react";
function profile(value: string | undefined, domain: string) {
  try {
    const u = new URL(value || "");
    return u.protocol === "https:" &&
      (u.hostname === domain || u.hostname.endsWith("." + domain))
      ? u.href
      : "";
  } catch {
    return "";
  }
}
export function SocialLinks({
  facebookUrl = "",
  instagramUrl = "",
  youtubeUrl = "",
}: {
  facebookUrl?: string;
  instagramUrl?: string;
  youtubeUrl?: string;
}) {
  const links = [
    {
      name: "YouTube",
      label: "Visit our YouTube channel",
      url: profile(youtubeUrl, "youtube.com"),
      icon: <Youtube size={24} />,
      className: "social-youtube",
    },
    {
      name: "Facebook",
      label: "Visit our Facebook page",
      url: profile(facebookUrl, "facebook.com"),
      icon: <Facebook size={25} fill="currentColor" />,
      className: "social-facebook",
    },
    {
      name: "Instagram",
      label: "Visit our Instagram profile",
      url: profile(instagramUrl, "instagram.com"),
      icon: <Instagram size={26} />,
      className: "social-instagram",
    },
    {
      name: "WhatsApp",
      label: "Contact the canteen on WhatsApp",
      url: "https://wa.me/917355973262",
      icon: (
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M20.52 3.48A11.91 11.91 0 0 0 12.05 0C5.46 0 .1 5.36.1 11.95c0 2.1.55 4.15 1.6 5.96L0 24l6.25-1.64a11.94 11.94 0 0 0 5.8 1.48h.01c6.59 0 11.95-5.36 11.95-11.95 0-3.19-1.24-6.19-3.49-8.44ZM12.06 21.82a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.71.97.99-3.62-.24-.37a9.87 9.87 0 0 1-1.52-5.26c0-5.48 4.46-9.94 9.95-9.94a9.87 9.87 0 0 1 7.03 2.92 9.87 9.87 0 0 1 2.91 7.04c0 5.48-4.46 9.85-10.01 9.85Zm5.45-7.39c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.67-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.03-.53-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.11 3.22 5.12 4.52.72.31 1.28.5 1.72.64.72.23 1.37.2 1.89.12.58-.09 1.77-.73 2.02-1.44.25-.72.25-1.33.17-1.45-.07-.13-.27-.2-.57-.35Z" />
        </svg>
      ),
      className: "social-whatsapp",
    },
    {
      name: "Call",
      label: "Call ARDH SAINIK CANTEEN",
      url: "tel:+917355973262",
      icon: <Phone size={25} fill="currentColor" />,
      className: "social-phone",
    },
  ];
  return (
    <aside className="footer-socials" aria-label="Contact and social media">
      {links.map((link) =>
        link.url ? (
          <a
            key={link.name}
            className={`social-icon ${link.className}`}
            href={link.url}
            aria-label={link.label}
            title={link.label}
            {...(link.url.startsWith("https:")
              ? { target: "_blank", rel: "noreferrer" }
              : {})}
          >
            {link.icon}
            <span className="social-tooltip">{link.name}</span>
          </a>
        ) : (
          <button
            key={link.name}
            type="button"
            className={`social-icon social-pending ${link.className}`}
            aria-label={`${link.name} link coming soon`}
            aria-disabled="true"
            title={`${link.name} link coming soon`}
          >
            {link.icon}
            <span className="social-tooltip">{link.name} · coming soon</span>
          </button>
        ),
      )}
    </aside>
  );
}
