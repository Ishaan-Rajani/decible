// Category tree + rules that map each stock-sheet row to a category.
// Rules use the brand, the section heading the row sat under, the model code and description.

export const CATEGORIES = [
  { slug: "pa-live-sound", name: "PA & Live Sound", tagline: "Column systems, loudspeakers, subs and stage monitors for live events." },
  { slug: "installation-audio", name: "Installation Audio", tagline: "Ceiling, wall, horn and column speakers, music sources and wall controls for commercial spaces." },
  { slug: "amplifiers-processing", name: "Amplifiers & Processing", tagline: "Power and mixer amplifiers, matrix systems, DSP and mixers." },
  { slug: "microphones-wireless", name: "Microphones & Wireless", tagline: "Vocal and instrument mics, wireless systems, in-ear monitoring and paging." },
  { slug: "hi-fi", name: "Hi-Fi", tagline: "Amplifiers, turntables, streamers and loudspeakers for serious listening." },
  { slug: "home-cinema", name: "Home Cinema & Custom Install", tagline: "Projectors, AV receivers, soundbars, media players and architectural speakers." },
  { slug: "headphones", name: "Headphones", tagline: "Earphones, wireless buds and headphone amplifiers." },
  { slug: "cables-connectors", name: "Cables & Connectors", tagline: "HDMI, speaker cable on the reel, interconnects, plugs and connectors." },
  { slug: "stands-accessories", name: "Stands & Accessories", tagline: "Speaker and mic stands, brackets, covers, cable protectors and spares." },
  { slug: "lighting", name: "Architectural Lighting", tagline: "LED floodlights, downlights, high-bays and drivers." },
];

const c = (category, sub, series) => ({ category, sub, ...(series ? { series } : {}) });
const ACC = (sub) => c("stands-accessories", sub);
const has = (re, ...s) => s.some((x) => re.test(x || ""));

export function classify(p) {
  const { brand, section: s, model: m } = p;
  const d = p.description || "";
  const all = `${s} ${m} ${d}`;

  // ---- generic accessory patterns first ----
  if (/SATBAG|SUBPC|TSSATBAG|TSSUBPC/i.test(m)) return ACC("Bags & Covers");
  if (/recone/i.test(all)) return ACC("Spares");

  switch (brand) {
    case "Pioneer":
      if (/AMPLIFIERS/i.test(s)) return /^PL-/.test(m) ? c("hi-fi", "Turntables") : c("hi-fi", "Amplifiers");
      if (/CD PLAYER/i.test(s)) return c("hi-fi", "CD Players");
      if (/NETWORK/i.test(s)) return c("hi-fi", "Streamers & Network Players");
      if (/SOUNDBAR/i.test(s)) return c("home-cinema", "Soundbars");
      if (/SPEAKERS/i.test(s)) return c("hi-fi", "Loudspeakers");
      if (/HEADPHONES/i.test(s)) return c("headphones", /BT|TW/.test(m) ? "Wireless Earphones" : "Wired Earphones");
      break;

    case "LD Systems": {
      if (/CURV|MAUI/i.test(s)) {
        if (/WMB|CMB|TMB|DB$|SLA|STS|CABLE/i.test(m)) return ACC("Mounts & Brackets");
        return c("pa-live-sound", "Column PA Systems");
      }
      if (/CONTRACTOR/i.test(s)) return c("installation-audio", has(/CIWS|CWMS/i, m) ? "Wall Speakers" : "Ceiling Speakers");
      if (/SAT G2/i.test(s)) {
        if (/WMB/i.test(m)) return ACC("Mounts & Brackets");
        if (/SUB/i.test(m)) return c("installation-audio", "Subwoofers");
        return c("installation-audio", "Wall Speakers");
      }
      if (/Stinger G2|Stinger MON|DDQ|DAVE|GT Series|Play Series|PRO Series|Stinger MIX/i.test(s)) {
        if (/WB$|WMB/i.test(m)) return ACC("Mounts & Brackets");
        if (/SUB/i.test(m)) return c("pa-live-sound", "Subwoofers");
        if (/MON/i.test(m)) return c("pa-live-sound", "Stage Monitors");
        if (/DAVE|VAPS|VA8/i.test(m)) return c("pa-live-sound", "Compact PA Systems");
        return c("pa-live-sound", "Loudspeakers");
      }
      if (/ROAD/i.test(s)) return c("pa-live-sound", "Portable & Battery PA");
      if (/VIBZ/i.test(s)) return c("amplifiers-processing", /EQ/i.test(m) ? "Signal Processing" : "Mixers");
      if (/Power Amplifier/i.test(s)) return c("amplifiers-processing", "Power Amplifiers");
      if (/LDZONE/i.test(s)) return c("amplifiers-processing", "Zone Mixers");
      if (/Headsets|Conference/i.test(s)) return c("microphones-wireless", "Headsets & Conference");
      if (/Vocal Microphones/i.test(s)) return c("microphones-wireless", "Vocal Microphones");
      if (/Instrument Microphones/i.test(s)) return c("microphones-wireless", "Instrument Microphones");
      if (/Microphone Accessories/i.test(s)) return ACC("Microphone Stands & Accessories");
      if (/MEI/i.test(s)) return c("microphones-wireless", "In-Ear Monitoring");
      if (/WS ECO|WS 1G8|U 300|U 500|WIN 42|U300|U500/i.test(s)) return c("microphones-wireless", "Wireless Systems");
      if (/Signal Processing/i.test(s)) return /HPA/i.test(m) ? c("headphones", "Headphone Amplifiers") : c("amplifiers-processing", "Signal Processing");
      if (/In-Ear Head/i.test(s)) return c("headphones", "In-Ear Monitors");
      // KEI LD sheet extra sections (fall back by model prefix)
      if (/^LD ?(EB|ESUB|GT|PN|P1|DDQ|PLAY)/i.test(m)) return c("pa-live-sound", /SUB/i.test(m) ? "Subwoofers" : "Loudspeakers");
      if (/^LD ?(WS|U5|U3|WIN|MEI)/i.test(m)) return c("microphones-wireless", "Wireless Systems");
      if (/^D1|^LDBM|^LDD1/i.test(m)) return c("microphones-wireless", "Vocal Microphones");
      if (/^LD ?CURV|^LD ?MAUI|^LD Curve/i.test(m)) return c("pa-live-sound", "Column PA Systems");
      if (/^LD ?SAT|^LDC/i.test(m)) return c("installation-audio", "Wall Speakers");
      if (/^LD ?ZONE|^LD ?MIX|^LD ?VIBZ/i.test(m)) return c("amplifiers-processing", "Mixers");
      if (/^LD ?(XS|SP|DPA|DS|CDMP|MS|PPA)/i.test(m)) return c("amplifiers-processing", "Signal Processing");
      return null;
    }

    case "Gravity":
      if (/^GMS|^GMATRAY|^GMSQC|^GLED/i.test(m)) return ACC("Microphone Stands & Accessories");
      if (/^GBG/i.test(m)) return ACC("Bags & Covers");
      return ACC("Speaker & Keyboard Stands");

    case "Defender":
      return ACC("Cable Protectors & Ramps");

    case "in-akustik":
      if (/Headphone Amp/i.test(m)) return c("headphones", "Headphone Amplifiers");
      if (/HDMI/i.test(m)) return c("cables-connectors", "HDMI Cables");
      if (/Opto|TOS/i.test(m)) return c("cables-connectors", "Digital Audio Cables");
      if (/Lightning|Lighting <> USB|USB/i.test(m)) return c("cables-connectors", "USB & Device Cables");
      return c("cables-connectors", "Analogue Interconnects");

    case "Dune HD":
    case "Zappiti":
      return c("home-cinema", "Media Players");

    case "JVC":
      return c("home-cinema", "Projectors");

    case "Audac": {
      if (/Merch/i.test(s)) return "skip";
      if (/Matrix/i.test(s)) return c("amplifiers-processing", "Matrix & DSP Systems");
      if (/Pre-Amplifiers/i.test(s)) return c("amplifiers-processing", "Pre-amplifiers & Mixers");
      if (/Public Address/i.test(s)) return /MB/i.test(m) ? ACC("Mounts & Brackets") : c("amplifiers-processing", "Mixer Amplifiers");
      if (/Amplifiers/i.test(s)) return c("amplifiers-processing", "Power Amplifiers");
      if (/Power Cabinets/i.test(s)) return /^MBK/i.test(m) ? ACC("Mounts & Brackets") : c("pa-live-sound", "Loudspeakers");
      if (/Road Speakers/i.test(s)) return c("pa-live-sound", "Loudspeakers");
      if (/Celling|Ceiling/i.test(s)) {
        if (/^(M66|M86|CMX|PDM|GLI)/i.test(m)) return c("microphones-wireless", "Paging & Conference");
        if (/^WS/i.test(m)) return c("installation-audio", "Wall Speakers");
        return c("installation-audio", "Ceiling Speakers");
      }
      if (/IN-Wall|Wall Speakers|Set Solutions|Active Speaker/i.test(s)) return c("installation-audio", "Wall Speakers");
      if (/Column/i.test(s)) {
        if (/^MBK/i.test(m)) return ACC("Mounts & Brackets");
        if (/^IMEO/i.test(m)) return c("pa-live-sound", "Portable & Battery PA");
        return c("installation-audio", "Column Speakers");
      }
      if (/Horn|Sound Projectors/i.test(s)) return /^MBK/i.test(m) ? ACC("Mounts & Brackets") : c("installation-audio", "Horn & Outdoor Speakers");
      if (/Bass Cabinets/i.test(s)) return c("installation-audio", "Subwoofers");
      if (/Music Sources/i.test(s)) return c("installation-audio", "Music Sources");
      if (/Paging/i.test(s)) return c("microphones-wireless", "Paging & Conference");
      if (/Relay|Connection Plates|Controller Plates|Transceivers/i.test(s)) return c("installation-audio", "Wall Plates & Control");
      return null;
    }

    case "PSB":
      if (/SUBSERIES/i.test(m)) return c("hi-fi", "Subwoofers");
      if (/CUSTOMSOUND/i.test(s)) return c("home-cinema", "Architectural & Outdoor Speakers");
      return c("hi-fi", "Loudspeakers");

    case "NAD":
      if (/^T ?7/i.test(m)) return c("home-cinema", "AV Receivers");
      if (/^HTR/i.test(m)) return ACC("Remotes & Spares");
      if (/MDC/i.test(m)) return c("hi-fi", "Upgrade Modules");
      return c("hi-fi", "Amplifiers");

    case "Bluesound":
      if (/^PULSE/i.test(m)) return c("hi-fi", "Wireless Speakers");
      if (/^WM/i.test(m)) return ACC("Mounts & Brackets");
      return ACC("Speaker Accessories");

    case "Thorens":
      return c("hi-fi", "Turntable Accessories");

    case "Tannoy":
      return c("installation-audio", /iw/i.test(m) ? "Wall Speakers" : /IC/i.test(m) ? "Ceiling Speakers" : "Wall Speakers");

    case "ELAC":
      return c("hi-fi", "Loudspeakers");

    case "Totem":
      if (/PCB|Bracket|^FPG|^FPCB|^FPKIN|^FPTAC|^FPSTAND/i.test(m + " " + (p.modelName || ""))) return ACC("Mounts & Brackets");
      if (/Floorstanding/i.test(s)) {
        if (/KIN ?IC|FSKINIC/i.test(m)) return c("home-cinema", "Architectural & Outdoor Speakers");
        return c("hi-fi", "Loudspeakers");
      }
      if (/SUB/i.test(s)) return c("home-cinema", "Architectural Subwoofers");
      return c("home-cinema", "Architectural & Outdoor Speakers");

    case "Kasper": {
      if (/KSC|KIC|K-SUB\/|SPEAKER CABLE/i.test(s + " " + m) && !/Spade|XLR Terminated/i.test(d)) return c("cables-connectors", "Speaker Cable (Bulk Reels)");
      if (/AVALON/i.test(m)) return c("home-cinema", "AV Receivers");
      if (/ENTE/i.test(s)) return c("hi-fi", "Amplifiers");
      if (/IN-CEILING/i.test(s)) {
        if (/^TD/i.test(m)) return c("installation-audio", "Wall Speakers");
        if (/Play/i.test(m)) return c("pa-live-sound", "Portable & Battery PA");
        return c("installation-audio", "Ceiling Speakers");
      }
      if (/Banana|Connectors/i.test(s)) return c("cables-connectors", "Plugs & Connectors");
      if (/PRE-TERMINATED/i.test(s)) return c("cables-connectors", "Analogue Interconnects");
      if (/HDMI|^Cable$/i.test(s) || /HDMI|^KH-/i.test(m)) return c("cables-connectors", "HDMI Cables");
      if (/WATER PROOF/i.test(s)) return c("installation-audio", "Horn & Outdoor Speakers");
      return null;
    }

    case "Kasper T-Net":
      if (/flood/i.test(m)) return c("lighting", "Floodlights");
      if (/driver|ballast/i.test(m)) return c("lighting", "LED Drivers & Gear");
      if (/street|solar/i.test(m)) return c("lighting", "Street & Solar Lights");
      if (/flood|NVE|NV 1000|FL02|GL-SFL|GL-FL|KFL|Terasave|FG6|SD5/i.test(m)) return c("lighting", "Floodlights");
      if (/HAY BAY|KHB|UFO|TG3|H 200|H 300/i.test(m)) return c("lighting", "High-Bay & Industrial");
      if (/CET|T-5|T-8|AL-PL|LD4A|Venus|SL50W/i.test(m)) return c("lighting", "Downlights & Panels");
      if (/Sterilization|UV/i.test(m)) return c("lighting", "UV Sterilisation");
      if (/lamp/i.test(m)) return c("lighting", "LED Drivers & Gear");
      return c("lighting", "Downlights & Panels");
  }
  return null;
}
