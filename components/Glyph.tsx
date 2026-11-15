// Line-art product glyphs. Used on product tiles until real photography is added
// (fill products.image_url in the database and the tile switches to the photo).

type Kind =
  | "speaker" | "column" | "ceiling" | "horn" | "sub" | "amp" | "matrix" | "mic"
  | "wireless" | "earbuds" | "headamp" | "cable" | "connector" | "projector"
  | "turntable" | "soundbar" | "player" | "stand" | "flood" | "downlight"
  | "driver" | "plate" | "bag" | "bracket" | "streamer";

const SUB_TO_GLYPH: Record<string, Kind> = {
  "Column PA Systems": "column",
  "Compact PA Systems": "column",
  "Column Speakers": "column",
  "Loudspeakers": "speaker",
  "Stage Monitors": "speaker",
  "Portable & Battery PA": "speaker",
  "Wall Speakers": "speaker",
  "Wireless Speakers": "speaker",
  "Subwoofers": "sub",
  "Architectural Subwoofers": "sub",
  "Ceiling Speakers": "ceiling",
  "Architectural & Outdoor Speakers": "ceiling",
  "Horn & Outdoor Speakers": "horn",
  "Power Amplifiers": "amp",
  "Mixer Amplifiers": "amp",
  "Amplifiers": "amp",
  "AV Receivers": "amp",
  "Pre-amplifiers & Mixers": "matrix",
  "Matrix & DSP Systems": "matrix",
  "Signal Processing": "matrix",
  "Zone Mixers": "matrix",
  "Mixers": "matrix",
  "Upgrade Modules": "matrix",
  "Music Sources": "player",
  "Vocal Microphones": "mic",
  "Instrument Microphones": "mic",
  "Headsets & Conference": "mic",
  "Paging & Conference": "mic",
  "Wireless Systems": "wireless",
  "In-Ear Monitoring": "wireless",
  "Wired Earphones": "earbuds",
  "Wireless Earphones": "earbuds",
  "In-Ear Monitors": "earbuds",
  "Headphone Amplifiers": "headamp",
  "HDMI Cables": "cable",
  "Analogue Interconnects": "cable",
  "Digital Audio Cables": "cable",
  "USB & Device Cables": "cable",
  "Speaker Cable (Bulk Reels)": "cable",
  "Plugs & Connectors": "connector",
  "Projectors": "projector",
  "Turntables": "turntable",
  "Turntable Accessories": "turntable",
  "Soundbars": "soundbar",
  "Media Players": "player",
  "CD Players": "player",
  "Streamers & Network Players": "streamer",
  "Speaker & Keyboard Stands": "stand",
  "Microphone Stands & Accessories": "stand",
  "Floodlights": "flood",
  "High-Bay & Industrial": "downlight",
  "Downlights & Panels": "downlight",
  "Street & Solar Lights": "flood",
  "LED Drivers & Gear": "driver",
  "UV Sterilisation": "downlight",
  "Wall Plates & Control": "plate",
  "Bags & Covers": "bag",
  "Mounts & Brackets": "bracket",
  "Cable Protectors & Ramps": "bracket",
  "Remotes & Spares": "plate",
  "Spares": "bracket",
  "Speaker Accessories": "bracket",
};

const CATEGORY_TO_GLYPH: Record<string, Kind> = {
  "pa-live-sound": "column",
  "installation-audio": "ceiling",
  "amplifiers-processing": "amp",
  "microphones-wireless": "mic",
  "hi-fi": "turntable",
  "home-cinema": "projector",
  headphones: "earbuds",
  "cables-connectors": "connector",
  "stands-accessories": "stand",
  lighting: "flood",
};

const PATHS: Record<Kind, React.ReactNode> = {
  speaker: (<><rect x="18" y="6" width="28" height="52" rx="3" /><circle cx="32" cy="19" r="5" /><circle cx="32" cy="40" r="11" /><circle cx="32" cy="40" r="3.5" /></>),
  column: (<><rect x="25" y="3" width="14" height="58" rx="4" />{[11, 19, 27, 35, 43, 51].map((y) => (<circle key={y} cx="32" cy={y} r="3.2" />))}</>),
  ceiling: (<><circle cx="32" cy="32" r="24" /><circle cx="32" cy="32" r="18" /><circle cx="32" cy="32" r="7" /><circle cx="32" cy="32" r="2" /></>),
  horn: (<><path d="M10 26h10l20-14v40L20 38H10z" /><path d="M46 22c4 3 6 6 6 10s-2 7-6 10" /><path d="M50 16c6 4 9 10 9 16s-3 12-9 16" /></>),
  sub: (<><rect x="9" y="9" width="46" height="46" rx="3" /><circle cx="32" cy="32" r="16" /><circle cx="32" cy="32" r="10" /><circle cx="32" cy="32" r="4" /></>),
  amp: (<><rect x="5" y="20" width="54" height="24" rx="2" /><circle cx="16" cy="32" r="5" /><circle cx="30" cy="32" r="3" /><path d="M40 28h13M40 32h13M40 36h13" /><path d="M9 20v-3M55 20v-3" /></>),
  matrix: (<><rect x="5" y="18" width="54" height="28" rx="2" />{[13, 21, 29, 37].map((x) => (<g key={x}><path d={`M${x} 24v16`} /><rect x={x - 2} y={x % 16 === 13 ? 28 : 32} width="4" height="3" /></g>))}<rect x="44" y="24" width="10" height="7" /><path d="M44 37h10" /></>),
  mic: (<><rect x="24" y="5" width="16" height="26" rx="8" /><path d="M28 12h8M28 17h8M28 22h8" /><path d="M18 26c0 9 6 15 14 15s14-6 14-15" /><path d="M32 41v14M24 58h16" /></>),
  wireless: (<><rect x="24" y="14" width="14" height="22" rx="7" /><path d="M31 36v10l-3 12h6l-3-12" /><path d="M44 12c3 3 4 6 4 10s-1 7-4 10" /><path d="M49 7c5 4 7 9 7 15s-2 11-7 15" /></>),
  earbuds: (<><circle cx="21" cy="22" r="9" /><path d="M21 31v26" /><circle cx="43" cy="22" r="9" /><path d="M43 31v14c0 6-4 10-11 10" /><circle cx="21" cy="22" r="3" /><circle cx="43" cy="22" r="3" /></>),
  headamp: (<><rect x="10" y="18" width="44" height="28" rx="3" /><circle cx="22" cy="32" r="6" /><circle cx="42" cy="32" r="3" /><path d="M10 32H4M60 32h-6" /></>),
  cable: (<><rect x="4" y="27" width="12" height="10" rx="1.5" /><rect x="48" y="27" width="12" height="10" rx="1.5" /><path d="M16 32c8 0 8-14 16-14s8 28 16 28" /></>),
  connector: (<><circle cx="32" cy="30" r="16" /><circle cx="25" cy="26" r="2.2" /><circle cx="39" cy="26" r="2.2" /><circle cx="32" cy="37" r="2.2" /><path d="M26 46v12h12V46" /></>),
  projector: (<><rect x="6" y="24" width="38" height="22" rx="4" /><circle cx="30" cy="35" r="7" /><circle cx="30" cy="35" r="3" /><path d="M44 28l14-8M44 35h15M44 42l14 8" /><path d="M12 46v4M38 46v4" /></>),
  turntable: (<><rect x="6" y="10" width="52" height="44" rx="3" /><circle cx="27" cy="32" r="16" /><circle cx="27" cy="32" r="2" /><path d="M50 15v22l-9 7" /><circle cx="50" cy="15" r="2.5" /></>),
  soundbar: (<><rect x="3" y="26" width="58" height="12" rx="6" />{[13, 21, 29, 37, 45, 53].map((x) => (<circle key={x} cx={x} cy="32" r="2" />))}</>),
  player: (<><rect x="5" y="24" width="54" height="16" rx="2" /><path d="M11 32h18" /><circle cx="50" cy="32" r="2" /><circle cx="43" cy="32" r="1.4" /><path d="M10 40v3M54 40v3" /></>),
  streamer: (<><rect x="6" y="26" width="52" height="16" rx="2" /><rect x="12" y="30" width="16" height="8" rx="1" /><circle cx="47" cy="34" r="4" /><path d="M26 14c4-3 8-4 12 0M22 10c7-6 13-6 20 0" /></>),
  stand: (<><path d="M32 6v36" /><rect x="24" y="4" width="16" height="6" rx="1" /><path d="M32 42L16 58M32 42l16 16M32 42v16" /><path d="M28 30h8" /></>),
  flood: (<><rect x="10" y="12" width="38" height="30" rx="3" /><rect x="15" y="17" width="28" height="20" rx="1.5" /><path d="M29 42v8M20 50h18" /><path d="M52 18l8-4M52 27h9M52 36l8 4" /></>),
  downlight: (<><path d="M14 22h36l-6 14H20z" /><path d="M10 22h44" /><path d="M24 44l-4 10M32 44v12M40 44l4 10" /></>),
  driver: (<><rect x="6" y="22" width="52" height="20" rx="2" /><path d="M6 28H2M6 36H2M58 28h4M58 36h4" /><path d="M30 26l-4 7h6l-4 7" /></>),
  plate: (<><rect x="14" y="14" width="36" height="36" rx="3" /><circle cx="32" cy="32" r="9" /><path d="M32 23v5" /></>),
  bag: (<><rect x="10" y="20" width="44" height="36" rx="4" /><path d="M24 20v-6a8 8 0 0116 0v6" /><path d="M10 32h44" /></>),
  bracket: (<><path d="M12 8v48h10" /><path d="M12 20h24l12 12" /><circle cx="46" cy="38" r="8" /><circle cx="18" cy="14" r="1.6" /><circle cx="18" cy="50" r="1.6" /></>),
};

export function glyphFor(subcategory: string, category?: string): Kind {
  return SUB_TO_GLYPH[subcategory] ?? (category ? CATEGORY_TO_GLYPH[category] : undefined) ?? "speaker";
}

export function categoryGlyph(category: string): Kind {
  return CATEGORY_TO_GLYPH[category] ?? "speaker";
}

export default function Glyph({ kind, className = "" }: { kind: Kind; className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {PATHS[kind]}
    </svg>
  );
}

// Each category gets its own quiet tone so long grids have rhythm.
export const CATEGORY_TONE: Record<string, { bg: string; ink: string }> = {
  "pa-live-sound": { bg: "#e9e2d6", ink: "#5a4a33" },
  "installation-audio": { bg: "#e3e6df", ink: "#45503f" },
  "amplifiers-processing": { bg: "#e4e1dc", ink: "#4a4540" },
  "microphones-wireless": { bg: "#e8dfdb", ink: "#5d4239" },
  "hi-fi": { bg: "#ebe3d3", ink: "#5f4d2b" },
  "home-cinema": { bg: "#dfe2e6", ink: "#3e4652" },
  headphones: { bg: "#e7e0e4", ink: "#56434e" },
  "cables-connectors": { bg: "#e2e4e2", ink: "#434a47" },
  "stands-accessories": { bg: "#e6e3dd", ink: "#4d4a43" },
  lighting: { bg: "#ece6d2", ink: "#62552a" },
};
