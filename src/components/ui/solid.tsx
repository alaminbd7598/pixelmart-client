/**
 * Solid shapes made with CSS 3D transforms. There is no 3D library to download, and the
 * browser moves them on the graphics card. Sizes come from the custom properties --w, --h, --d.
 */
type Size = React.CSSProperties & { "--w"?: string; "--h"?: string; "--d"?: string };

export function Block({
  front,
  side,
  top,
  className = "",
  style,
  children,
}: {
  front?: string;
  side: string;
  top: string;
  className?: string;
  style?: Size;
  children?: React.ReactNode;
}) {
  return (
    <span className={`block-3d ${className}`} style={style}>
      <span className="face face-right" style={{ background: side }} />
      <span className="face face-top" style={{ background: top }} />
      <span className="face face-front" style={{ background: front }}>
        {children}
      </span>
    </span>
  );
}

const paints = {
  orange: ["#c5431a", "#8d2c0e", "#e9764a"],
  yellow: ["#f0b93a", "#c08d17", "#f9d778"],
  cream: ["#f7f4ec", "#cfc8b6", "#ffffff"],
  green: ["#2f7350", "#1b4d34", "#4b9a70"],
};

/** The pixel of the PixelMart logo as a small solid cube that turns slowly. */
export function PixelCube({
  paint = "orange",
  size = "1.5rem",
  spin = true,
  className = "",
}: {
  paint?: keyof typeof paints;
  size?: string;
  spin?: boolean;
  className?: string;
}) {
  const [front, side, top] = paints[paint];
  return (
    <span className={`cube-stage ${className}`} style={{ "--s": size } as React.CSSProperties} aria-hidden="true">
      <span className={`cube ${spin ? "cube-spin" : ""}`}>
        {[front, side, front, side].map((color, index) => (
          <span key={index} className="face" style={{ background: color, transform: `rotateY(${index * 90}deg) translateZ(calc(var(--s) / 2))` }} />
        ))}
        <span className="face" style={{ background: top, transform: "rotateX(90deg) translateZ(calc(var(--s) / 2))" }} />
        <span className="face" style={{ background: side, transform: "rotateX(-90deg) translateZ(calc(var(--s) / 2))" }} />
      </span>
    </span>
  );
}
