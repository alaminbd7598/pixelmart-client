import { Block } from "@/components/ui/solid";

export type ArtKind = "template" | "kit" | "code" | "illustration" | "ebook" | "slides";

const backgrounds: Record<ArtKind, string> = {
  template: "#2f7350",
  kit: "#f0b93a",
  code: "#1f2f3f",
  illustration: "#e9764a",
  ebook: "#dcebd9",
  slides: "#8fb8c9",
};

/** The right and the top side of each box, in a darker and a lighter shade of the front. */
const sides: Record<ArtKind, [string, string]> = {
  template: ["#1b4d34", "#4b9a70"],
  kit: ["#bb8916", "#f9d778"],
  code: ["#111c27", "#3c536a"],
  illustration: ["#b14e27", "#f5a07f"],
  ebook: ["#a9c4a5", "#f1f8ef"],
  slides: ["#5f8b9d", "#b9d6e1"],
};

/** Small drawings of what each kind of file looks like. Plain shapes on an 8-unit grid. */
const art: Record<ArtKind, React.ReactNode> = {
  template: (
    <>
      <rect x="24" y="28" width="112" height="104" rx="6" fill="#f7f4ec" />
      <path d="M24 34a6 6 0 0 1 6-6h100a6 6 0 0 1 6 6v10H24z" fill="#dcebd9" />
      <circle cx="33" cy="36" r="3" fill="#c5431a" />
      <circle cx="43" cy="36" r="3" fill="#f0b93a" />
      <rect x="34" y="54" width="44" height="8" fill="#15482f" />
      <rect x="34" y="66" width="34" height="8" fill="#15482f" />
      <rect x="34" y="82" width="24" height="10" rx="2" fill="#c5431a" />
      <rect x="88" y="54" width="38" height="38" fill="#f0b93a" />
      <rect x="34" y="102" width="26" height="20" fill="#dcebd9" />
      <rect x="67" y="102" width="26" height="20" fill="#dcebd9" />
      <rect x="100" y="102" width="26" height="20" fill="#dcebd9" />
    </>
  ),
  kit: (
    <>
      <rect x="24" y="28" width="52" height="24" rx="6" fill="#15482f" />
      <rect x="84" y="28" width="52" height="24" rx="6" fill="#fff" />
      <rect x="92" y="38" width="28" height="4" fill="#15482f" />
      <rect x="24" y="62" width="52" height="70" rx="6" fill="#fff" />
      <rect x="32" y="70" width="36" height="28" fill="#e9764a" />
      <rect x="32" y="106" width="36" height="5" fill="#15482f" />
      <rect x="32" y="116" width="22" height="5" fill="#a5b8ab" />
      <rect x="84" y="62" width="40" height="20" rx="10" fill="#15482f" />
      <circle cx="114" cy="72" r="7" fill="#f7f4ec" />
      <circle cx="96" cy="108" r="12" fill="#e9764a" />
      <rect x="114" y="96" width="22" height="24" rx="4" fill="#fff" />
      <path d="m119 108 4 4 8-9" fill="none" stroke="#15482f" strokeWidth="3" />
    </>
  ),
  code: (
    <>
      <rect x="24" y="28" width="112" height="104" rx="6" fill="#101c28" />
      <g fill="#f0b93a">
        <rect x="36" y="42" width="20" height="6" />
        <rect x="52" y="78" width="16" height="6" />
      </g>
      <g fill="#8fd0a5">
        <rect x="62" y="42" width="34" height="6" />
        <rect x="44" y="54" width="26" height="6" />
        <rect x="52" y="90" width="38" height="6" />
      </g>
      <g fill="#e9764a">
        <rect x="76" y="54" width="40" height="6" />
        <rect x="74" y="78" width="28" height="6" />
      </g>
      <g fill="#7f93a5">
        <rect x="44" y="66" width="52" height="6" />
        <rect x="44" y="102" width="12" height="6" />
        <rect x="36" y="114" width="8" height="6" />
      </g>
    </>
  ),
  illustration: (
    <>
      <circle cx="106" cy="54" r="20" fill="#f7d774" />
      <path d="M0 122 48 66l30 34 20-22 62 58v24H0z" fill="#15482f" />
      <path d="M0 140 40 112l40 20 40-24 40 26v26H0z" fill="#2f7350" />
      <path d="M36 108h8v28h-8zM28 96h24v16H28zM32 84h16v12H32z" fill="#f7f4ec" />
    </>
  ),
  ebook: (
    <>
      <path d="M44 24h72a4 4 0 0 1 4 4v104a4 4 0 0 1-4 4H44z" fill="#c5431a" />
      <path d="M36 28a4 4 0 0 1 4-4h8v112h-8a4 4 0 0 1-4-4z" fill="#8d2c0e" />
      <rect x="60" y="42" width="48" height="8" fill="#f7f4ec" />
      <rect x="60" y="54" width="34" height="8" fill="#f7f4ec" />
      <path d="M68 116h32v-8h-8v-8h-8v-8h-8v8h-8z" fill="#f0b93a" />
    </>
  ),
  slides: (
    <>
      <rect x="40" y="26" width="96" height="64" rx="4" fill="#5b8ba0" />
      <rect x="32" y="38" width="96" height="64" rx="4" fill="#d9e8ee" />
      <rect x="22" y="52" width="102" height="72" rx="4" fill="#fff" />
      <rect x="32" y="62" width="36" height="7" fill="#15482f" />
      <rect x="32" y="96" width="12" height="18" fill="#f0b93a" />
      <rect x="49" y="84" width="12" height="30" fill="#e9764a" />
      <rect x="66" y="90" width="12" height="24" fill="#15482f" />
      <circle cx="101" cy="94" r="16" fill="#dcebd9" />
      <path d="M101 94V78a16 16 0 0 1 14 24z" fill="#15482f" />
    </>
  ),
};

function ArtSvg({ kind }: { kind: ArtKind }) {
  return (
    <svg viewBox="0 0 160 160" className="size-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {art[kind]}
    </svg>
  );
}

/** The same drawing on the front of a solid box. The caller gives --w, --h and --d. */
export function ArtBox({ kind, className }: { kind: ArtKind; className?: string }) {
  return (
    <Block front={backgrounds[kind]} side={sides[kind][0]} top={sides[kind][1]} className={className}>
      <ArtSvg kind={kind} />
    </Block>
  );
}

/** Two or four boxes that float beside a text. */
export function ArtGroup({ kinds, className = "" }: { kinds: ArtKind[]; className?: string }) {
  return (
    <div className={`art-group ${className}`} aria-hidden="true">
      {kinds.map((kind, index) => (
        <span key={kind} className="art-float" style={{ animationDelay: `${index * -1.7}s` }}>
          <ArtBox kind={kind} />
        </span>
      ))}
    </div>
  );
}
