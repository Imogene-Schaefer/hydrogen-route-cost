export function ExportBar({
  onBack,
  onPrint,
}: {
  onBack?: () => void
  onPrint?: () => void
}) {
  return (
    <div className="actions no-print" style={{ justifyContent: 'flex-end', gap: 8 }}>
      {onBack && (
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          ← 修改条件
        </button>
      )}
      <button
        type="button"
        className="btn btn-primary"
        onClick={onPrint ?? (() => window.print())}
      >
        导出 PDF（打印）
      </button>
    </div>
  )
}
