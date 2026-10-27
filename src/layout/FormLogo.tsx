/** The Form mark: an outlined square tilted off-axis, the heavy "form." wordmark and the shelf tagline. */
export function FormMark({ size = 26, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="6" y="6" width="20" height="20" rx="1" transform="rotate(-9 16 16)" stroke={color} strokeWidth="3.2" />
    </svg>
  );
}

export function FormLogo({ tagline = true }: { tagline?: boolean }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2 text-ink">
        <FormMark size={26} />
        <span className="text-[25px] leading-none font-extrabold" style={{ letterSpacing: '-0.045em' }}>
          form.
        </span>
      </div>
      {tagline && (
        <span className="text-[10.5px] leading-[1.35] font-medium uppercase text-muted" style={{ letterSpacing: '0.06em' }}>
          Your personal design shelf
        </span>
      )}
    </div>
  );
}
