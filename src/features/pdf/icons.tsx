import { Circle, Path, Rect, Svg } from "@react-pdf/renderer"

// Lucide icons (ISC license) as react-pdf vector shapes, same set the original
// template used for contact details.

export type PdfIconName =
  | "phone"
  | "mail"
  | "link"
  | "map-pin"
  | "cake"
  | "gender"
  | "book"
  | "arrow-up-right"

interface IconProps {
  name: PdfIconName
  size: number
  color: string
}

export function PdfIcon({ name, size, color }: IconProps) {
  const stroke = {
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    fill: "none",
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === "phone" && (
        <Path
          {...stroke}
          d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"
        />
      )}
      {name === "mail" && (
        <>
          <Path {...stroke} d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
          <Rect {...stroke} x={2} y={4} width={20} height={16} rx={2} />
        </>
      )}
      {name === "link" && (
        <>
          <Path
            {...stroke}
            d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
          />
          <Path
            {...stroke}
            d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
          />
        </>
      )}
      {name === "map-pin" && (
        <>
          <Path
            {...stroke}
            d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"
          />
          <Circle {...stroke} cx={12} cy={10} r={3} />
        </>
      )}
      {name === "cake" && (
        <>
          <Path {...stroke} d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8" />
          <Path
            {...stroke}
            d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"
          />
          <Path {...stroke} d="M2 21h20" />
          <Path {...stroke} d="M7 8v3" />
          <Path {...stroke} d="M12 8v3" />
          <Path {...stroke} d="M17 8v3" />
          <Path {...stroke} d="M7 4h.01" />
          <Path {...stroke} d="M12 4h.01" />
          <Path {...stroke} d="M17 4h.01" />
        </>
      )}
      {name === "gender" && (
        <>
          <Path {...stroke} d="m14 6 4 4" />
          <Path {...stroke} d="M17 3h4v4" />
          <Path {...stroke} d="m21 3-7.75 7.75" />
          <Circle {...stroke} cx={9} cy={15} r={6} />
        </>
      )}
      {name === "book" && (
        <Path
          {...stroke}
          d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"
        />
      )}
      {name === "arrow-up-right" && (
        <>
          <Path {...stroke} d="M7 7h10v10" />
          <Path {...stroke} d="M7 17 17 7" />
        </>
      )}
    </Svg>
  )
}
