interface TagProps {
  label: string;
  color: string;
  onRemove?: () => void;
  small?: boolean;
}

export function Tag({ label, color, onRemove, small = false }: TagProps) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        fontSize: small ? 11 : 12,
        padding: small ? "2px 8px" : "3px 10px",
        borderRadius: 6,
        background: `${color}18`,
        color,
        fontWeight: 500,
      }}
    >
      {label}
      {onRemove ? (
        <span onClick={onRemove} style={{ cursor: "pointer", opacity: 0.6, marginLeft: 2 }}>
          ✕
        </span>
      ) : null}
    </span>
  );
}
