interface HudSectionHeaderProps {
  kicker: string;
  titlePrefix: string;
  titleAccent: string;
  accentVariant?: 'cyan' | 'red';
  lead: string;
}

export function HudSectionHeader({
  kicker,
  titlePrefix,
  titleAccent,
  accentVariant = 'cyan',
  lead
}: HudSectionHeaderProps) {
  return (
    <div className="section-header">
      <span className="section-kicker">{kicker}</span>
      <h2 className="section-title">
        {titlePrefix}{' '}
        <span className={accentVariant === 'red' ? 'accent-red' : 'accent'}>{titleAccent}</span>
      </h2>
      <p className="section-lead">{lead}</p>
    </div>
  );
}
