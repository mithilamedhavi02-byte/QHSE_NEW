function getInitials(name, email) {
  const source = String(name || email || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length > 1) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function LoggedInUserBadge({ user }) {
  const name = user?.name || user?.username || user?.email || 'Guest User';
  const role = String(user?.role || 'user').trim().toLowerCase();
  const division =
    user?.division ||
    user?.department ||
    (role === 'admin' ? 'Administration' : 'Compliance');
  const subtitle =
    role === 'admin' ? 'System Administrator' : `${division} User`;
  const title = [
    name,
    user?.username,
    user?.email,
    `Role: ${role}`,
    `Division: ${division}`,
  ]
    .filter(Boolean)
    .join(' — ');

  return (
    <div className="qlub-badge" title={title}>
      <span className="qlub-avatar" aria-hidden="true">
        {getInitials(user?.name, user?.email)}
      </span>
      <span className="qlub-copy">
        <span className="qlub-name">{name}</span>
        <span className="qlub-subtitle">{subtitle}</span>
      </span>
      <style>{badgeCss}</style>
    </div>
  );
}

const badgeCss = `
.qlub-badge{display:inline-flex;align-items:center;gap:9px;min-width:0;max-width:205px;
  padding:4px 13px 4px 5px;border:1px solid #e1e6ee;border-radius:999px;
  background:#ffffff;box-shadow:0 2px 7px rgba(15,23,42,0.06)}
.qlub-avatar{width:34px;height:34px;display:inline-flex;align-items:center;justify-content:center;
  flex:none;border:1px solid #cbd5e1;border-radius:50%;background:#f8fafc;color:#166534;
  font-size:12px;font-weight:800}
.qlub-copy{display:flex;flex-direction:column;min-width:0;line-height:1.15}
.qlub-name,.qlub-subtitle{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.qlub-name{color:#111827;font-size:12px;font-weight:700}
.qlub-subtitle{color:#64748b;font-size:10px;font-weight:500}
`;
