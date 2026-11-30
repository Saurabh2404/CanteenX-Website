import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Search, ArrowUpRight, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { categories } from "@/config/site";
import type { Product } from "@/types/catalog";
export function Catalog({
  products,
  initialCategory = "all",
  initialQuery = "",
  popularityAvailable = true,
}: {
  products: Product[];
  initialCategory?: string;
  initialQuery?: string;
  popularityAvailable?: boolean;
}) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const category = initialCategory;
  const [query, setQuery] = useState(initialQuery);
  const [limit, setLimit] = useState(24);
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible")
        void router.replace(router.asPath, undefined, { scroll: false });
    }, 60000);
    return () => clearInterval(timer);
  }, [router]);
  const eligible = popularityAvailable ? products : [];
  const filtered = eligible.filter(
    (p) =>
      (category === "all" || p.category === category) &&
      p.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <div className="catalog-controls">
        <div className="filters" aria-label="Filter products">
          {[{ slug: "all", name: "All products" }, ...categories].map((c) => (
            <Link
              href={
                c.slug === "all" ? "/products" : `/products/category/${c.slug}`
              }
              prefetch={false}
              aria-current={category === c.slug ? "page" : undefined}
              className={category === c.slug ? "active" : ""}
              key={c.slug}
            >
              {c.name}
            </Link>
          ))}
        </div>
        <label className="search">
          <Search size={18} />
          <input
            aria-label="Search products"
            placeholder="Find an essential…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(24);
            }}
          />
        </label>
      </div>
      {!popularityAvailable && (
        <p className="notice">
          Sales rankings are temporarily unavailable. Please try again shortly.
        </p>
      )}
      <p className="catalog-caption" aria-live="polite">
        {filtered.length.toLocaleString()} results · Best sellers by units sold
        in the last 90 days · 10% discount or more
      </p>
      <div className="product-grid">
        {filtered.slice(0, limit).map((p) => (
          <motion.article
            className="product collection-card"
            key={p.slug}
            initial={false}
            whileInView={
              reduced ? undefined : { y: [18, 0], opacity: [0.6, 1] }
            }
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          >
            <div className="product-image">
              {p.image ? (
                <img
                  src={p.image}
                  alt={p.name}
                  loading="lazy"
                  width={320}
                  height={320}
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    e.currentTarget.parentElement?.classList.add(
                      "image-unavailable",
                    );
                  }}
                />
              ) : (
                <span className="no-photo">
                  Product photo
                  <br />
                  coming soon
                </span>
              )}
              {p.discount > 0 && (
                <span className="badge">{p.discount.toFixed(1)}% OFF</span>
              )}
            </div>
            <small>{categories.find((c) => c.slug === p.category)?.name}</small>
            <h2 className="product-title">
              <Link href={`/products/item/${p.slug}`} prefetch={false}>
                {p.name}
              </Link>
            </h2>
            {p.popularityRank > 0 && p.popularityRank <= 20 && (
              <span className="popular-label">
                <Sparkles size={12} aria-hidden="true" /> Frequently purchased
              </span>
            )}
            <strong>
              ₹{p.price.toLocaleString("en-IN")}{" "}
              {p.mrp > p.price && <del>₹{p.mrp.toLocaleString("en-IN")}</del>}
            </strong>
            {p.mrp > p.price && (
              <span className="product-saving">
                Save ₹
                {(p.mrp - p.price).toLocaleString("en-IN", {
                  maximumFractionDigits: 2,
                })}
              </span>
            )}
            <Link
              className="product-details-link"
              href={`/products/item/${p.slug}`}
              prefetch={false}
              aria-label={`View ${p.name}`}
            >
              View product <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </motion.article>
        ))}
      </div>
      {filtered.length > limit && (
        <button
          className="button load-more"
          onClick={() => setLimit(limit + 24)}
        >
          Show more products ({filtered.length - limit} remaining)
        </button>
      )}
      {!filtered.length && (
        <p className="empty">
          No sold products with at least 10% discount match this selection. Try
          another category or search.
        </p>
      )}
    </>
  );
}
