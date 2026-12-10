import { Facebook, Instagram } from "lucide-react";
import { SOCIAL } from "@/lib/store";

/** Two-sided flipping logo: logo.png on the front, logo1.png on the back. */
export function FlipLogo({ className = "" }: { className?: string }) {
  return (
    <span className={`relative inline-block shrink-0 [perspective:600px] ${className}`}>
      <span className="logo-flip absolute inset-0 block">
        <img src="/logo.png" alt="Scott Furniture Enterprises logo" className="absolute inset-0 h-full w-full rounded-full object-contain [backface-visibility:hidden]" />
        <img src="/logo1.png" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full rounded-full object-contain [backface-visibility:hidden] [transform:rotateY(180deg)]" />
      </span>
    </span>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className={`flex items-center gap-3 ${light ? "text-white" : "text-espresso"}`}>
      <FlipLogo className="h-10 w-10 rounded-full border border-gold" />
      <div className="text-left">
        <div className="font-display text-lg font-semibold leading-none">Scott Furniture</div>
        <div className="mt-1 text-[9px] font-semibold uppercase tracking-[.25em] opacity-70">Enterprises · Nairobi</div>
      </div>
    </div>
  );
}

export function TikTokIcon({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.53.02C13.84 0 15.14.01 16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  );
}

export function SocialLinks({ size = 17, className = "", linkClassName = "" }: { size?: number; className?: string; linkClassName?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <a className={linkClassName} href={SOCIAL.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook size={size} /></a>
      <a className={linkClassName} href={SOCIAL.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={size} /></a>
      <a className={linkClassName} href={SOCIAL.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok"><TikTokIcon size={size} /></a>
    </div>
  );
}

export function PhotoPlaceholder({ small = false }: { small?: boolean }) {
  return (
    <div className={`flex ${small ? "h-11 w-11" : "h-full w-full"} flex-col items-center justify-center gap-2 bg-black text-center`} aria-label="Photo coming soon">
      {!small && <img src="/logo.png" alt="" className="h-14 w-14 rounded-full border border-gold/70 object-contain p-1" />}
      {!small && <p className="px-3 text-xs font-bold uppercase tracking-wider text-gold">Photo Coming Soon - Scott Furniture</p>}
    </div>
  );
}

/** Shown only while the very first catalog load runs with no saved products. */
export function CatalogLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-label="Loading furniture">
      <FlipLogo className="h-20 w-20 rounded-full border-2 border-gold" />
    </div>
  );
}
