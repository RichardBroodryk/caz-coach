import { site } from "@/lib/site";

/** Checkout button: opens the hosted Polar checkout, or a waiting-list email until the link exists. */
export default function Checkout({ href, label, className }: { href: string; label: string; className?: string }) {
  if (!href) {
    const mail = `mailto:${site.email}?subject=${encodeURIComponent(`${site.name} waiting list`)}&body=${encodeURIComponent("Please let me know when paid plans open.")}`;
    return (
      <a className={className} href={mail}>
        Join the waiting list
      </a>
    );
  }
  return (
    <a className={className} href={href} rel="noopener">
      {label}
    </a>
  );
}
