import type { CSSProperties } from "react";
import type { IconName, LandingPhoto } from "../../lib/landing";

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"
      />
    </svg>
  );
}

export function Arrow({ className = "lp-arrow" }: { className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      →
    </span>
  );
}

export function SectionLabel({ index, children }: { index?: string; children: React.ReactNode }) {
  return (
    <p className="lp-label lp-rise">
      {index ? (
        <>
          <span className="lp-label-num">{index}</span>
          <span className="lp-label-slash" aria-hidden="true">
            /
          </span>
        </>
      ) : null}
      <span>{children}</span>
    </p>
  );
}

/** Staggers `.lp-rise` children inside a revealed section. */
export function rise(index: number): CSSProperties {
  return { "--i": index } as CSSProperties;
}

export function Picture({
  photo,
  sizes,
  className,
  eager = false,
}: {
  photo: LandingPhoto;
  sizes: string;
  className?: string;
  eager?: boolean;
}) {
  const [small, large] = photo.widths ?? [800, 1600];
  return (
    <picture className={className}>
      <source type="image/webp" srcSet={`${photo.webp[0]} ${small}w, ${photo.webp[1]} ${large}w`} sizes={sizes} />
      <img
        src={photo.jpg[0]}
        srcSet={`${photo.jpg[0]} ${small}w, ${photo.jpg[1]} ${large}w`}
        sizes={sizes}
        width={photo.width}
        height={photo.height}
        alt={photo.alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
      />
    </picture>
  );
}

const iconPaths: Record<IconName, string> = {
  chat: "M4 5.5h16v10H9l-5 4v-14Z M8 9.5h8 M8 12.5h5",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M3 12h18 M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9 M12 3c-2.5 2.6-3.7 5.6-3.7 9s1.2 6.4 3.7 9",
  list: "M9 6h11 M9 12h11 M9 18h11 M4 6l1 1 2-2 M4 12l1 1 2-2 M4 18l1 1 2-2",
  pin: "M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z M12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z",
  compass: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M15.5 8.5l-2 5-5 2 2-5 5-2Z",
  file: "M6 3h8l4 4v14H6V3Z M14 3v4h4 M9 12h6 M9 15.5h6",
  coins: "M9 5c3.3 0 6 1.1 6 2.5S12.3 10 9 10 3 8.9 3 7.5 5.7 5 9 5Z M3 7.5v4C3 12.9 5.7 14 9 14s6-1.1 6-2.5v-4 M9 14c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4c0-1.2-2-2.2-4.8-2.4 M3 11.5v4C3 16.9 5.7 18 9 18c1.3 0 2.5-.2 3.5-.5",
  passport: "M6 3h12v18H6V3Z M12 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z M9.5 17.5h5",
  plane: "M10.5 13.5 3 11l1.5-1.5 7.5 1L16.5 6a2 2 0 0 1 2.8 2.8L14.8 13l1 7.5L14.3 22l-2.6-7.4 M6 17l2-2",
  check: "M5 12.5l4.5 4.5L19 7.5",
  phone: "M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5L16 14l4 1.5V19a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4Z",
  spark: "M12 3v4 M12 17v4 M3 12h4 M17 12h4 M6 6l2.5 2.5 M15.5 15.5 18 18 M6 18l2.5-2.5 M15.5 8.5 18 6",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M12 7v5l3.5 2",
  user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M4.5 20c1.2-3.6 4.1-5.5 7.5-5.5s6.3 1.9 7.5 5.5",
  mail: "M3.5 6h17v12h-17V6Z M4 6.5l8 6.5 8-6.5",
  book: "M4 5.5C6.5 4.5 9.5 4.5 12 6v13c-2.5-1.5-5.5-1.5-8-.5v-13Z M20 5.5c-2.5-1-5.5-1-8 .5v13c2.5-1.5 5.5-1.5 8-.5v-13Z",
};

/** A 24px outline icon. Decorative: callers carry the accessible text. */
export function Icon({ name, className = "lp-icon" }: { name: IconName; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
      <path d={iconPaths[name]} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
