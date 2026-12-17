import { OTT_SERVICES } from '../data/contents'

/** 이용 가능한 OTT 서비스를 색상 뱃지로 표시 */
export default function OttBadge({ ottKey, size = 'sm' }) {
  const service = OTT_SERVICES.find((s) => s.key === ottKey)
  if (!service) return null

  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold text-white ring-1 ring-white/15 ${sizeClass}`}
      style={{
        backgroundColor: `${service.color}33`,
        boxShadow: `inset 0 0 0 1px ${service.color}aa`,
      }}
    >
      <span
        className="size-1.5 rounded-full"
        style={{ backgroundColor: service.color, boxShadow: `0 0 8px ${service.color}` }}
      />
      {service.label}
    </span>
  )
}
