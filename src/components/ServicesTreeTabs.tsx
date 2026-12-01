"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface ServiceTreeItem {
  code: string;
  slug: string;
  href: string;
  tabLabel: string;
  title: string;
  subtitle: string;
  badge: string;
  desc: string;
  image: string;
  imageCaption: string;
  items: string[];
  specs: { label: string; value: string }[];
  applications: string[];
  workflow: string[];
}

export const SERVICE_TREE: ServiceTreeItem[] = [
  {
    code: "SRV-01",
    slug: "structural-steel",
    href: "/services/structural-steel",
    tabLabel: "01 / STRUCTURAL STEEL",
    title: "STRUCTURAL STEEL",
    subtitle: "COMMERCIAL & INDUSTRIAL",
    badge: "AWS CODE-COMPLIANT FIELD WELDING",
    desc: "On-site structural steel welding, wide-flange I-beam erection, load-bearing column reinforcement, base plates, and structural retrofits across Tampa Bay commercial and industrial jobsites.",
    image: "/tmw/images/02_Welder_working_on_steel_structure.jpg",
    imageCaption: "W-BEAM & STRUCTURAL CONNECTION FIELD WELDING • TAMPA BAY",
    items: [
      "Wide-Flange I-Beam & Steel Column Field Welding",
      "Load-Bearing Reinforcement & Structural Retrofits",
      "Embed Plates, Shear Tabs, Gussets & Moment Connections",
      "Heavy Stick (SMAW) & Flux-Core (FCAW) Structural Processes",
    ],
    specs: [
      { label: "PROCESSES", value: "SMAW (STICK) / FCAW / MIG" },
      { label: "MATERIALS", value: "A36, A992, HSS TUBING & PLATE" },
      { label: "POWER SOURCE", value: "SELF-CONTAINED ENGINE WELDER" },
      { label: "SERVICE AREA", value: "HILLSBOROUGH, PINELLAS & PASCO" },
    ],
    applications: [
      "Commercial Warehouses & Retail Build-Outs",
      "Mezzanines, Catwalks & Rooftop Mechanical Frames",
      "Damaged Structural Column & Beam Restoration",
      "General Contractor & Steel Erector Field Support",
    ],
    workflow: [
      "BLUEPRINT & FIELD VERIFICATION — Review structural drawings, joint prep, and plumb/level alignment on site.",
      "SURFACE PREP & FIT-UP — Beveling, mill-scale removal, clamping, and tack verification prior to root pass.",
      "MULTI-PASS STRUCTURAL WELDING — Code-compliant root, fill, and cap passes with slag and spatter cleanup.",
    ],
  },
  {
    code: "SRV-02",
    slug: "fabrication",
    href: "/services/fabrication",
    tabLabel: "02 / FABRICATION",
    title: "FABRICATION",
    subtitle: "CUSTOM METALWORK & FIT-UP",
    badge: "BLUEPRINT TO ON-SITE DELIVERY",
    desc: "Precision metal fabrication built to exact specifications: custom steel frames, brackets, gates, railings, stairs, skids, and industrial metalwork.",
    image: "/tmw/images/01_Welder_working_on_steel.jpg",
    imageCaption: "PRECISION METAL FABRICATION & FIT-UP • TAMPA BAY",
    items: [
      "Custom Steel, Aluminum & Stainless Assemblies",
      "Heavy Frames, Skids, Brackets & Mounting Plates",
      "Gates, Railings, Stairs & Architectural Metal",
      "Cut, Miter, Jig Alignment & Clean Weld Prep",
    ],
    specs: [
      { label: "ALLOYS", value: "CARBON STEEL, ALUMINUM, STAINLESS" },
      { label: "WELDING", value: "PRECISION MIG, TIG & STICK" },
      { label: "DELIVERY", value: "FABRICATE, FIT-UP & INSTALL" },
      { label: "FINISH PREP", value: "DRESSED SEAMS FOR COATINGS" },
    ],
    applications: [
      "Commercial & Residential Metal Components",
      "Equipment Skids, Frames & Support Structures",
      "Custom Gates, Railings & Stair Stringers",
      "Jobsite & Shop Metal Fabrication",
    ],
    workflow: [
      "SPEC & FIELD MEASUREMENT — Confirm exact dimensions, tolerances, and mounting points.",
      "CUTTING & JIG FIT-UP — Square, clamp, and tack components for clean geometry and minimal warp.",
      "WELDING & FINISH PREP — Complete welds, dress seams, and verify fit before delivery or install.",
    ],
  },
  {
    code: "SRV-03",
    slug: "structural-erection",
    href: "/services/structural-erection",
    tabLabel: "03 / STRUCTURAL ERECTION",
    title: "STRUCTURAL ERECTION",
    subtitle: "BEAMS • COLUMNS • BRACING",
    badge: "ON-SITE STEEL ERECTION & CONNECTIONS",
    desc: "Structural steel erection, wide-flange beam and column setting, bracing, moment connections, and load-bearing field welding across Tampa Bay jobsites.",
    image: "/tmw/images/02_Welder_working_on_steel_structure.jpg",
    imageCaption: "STRUCTURAL STEEL ERECTION & FIELD CONNECTIONS • TAMPA BAY",
    items: [
      "Structural Beam, Girder & Column Erection",
      "Bolted & Welded Moment / Shear Connections",
      "Base Plates, Anchor Bolts, Gussets & Bracing",
      "Mezzanine, Canopy & Industrial Frame Erection",
    ],
    specs: [
      { label: "SCOPE", value: "BEAMS, COLUMNS, JOISTS & BRACING" },
      { label: "PROCESSES", value: "SMAW (STICK) / FCAW / MIG" },
      { label: "MOBILITY", value: "SELF-CONTAINED MOBILE RIG" },
      { label: "COVERAGE", value: "TAMPA BAY COMMERCIAL & INDUSTRIAL" },
    ],
    applications: [
      "Commercial Warehouses, Shops & Build-Outs",
      "Mezzanines, Catwalks & Rooftop Mechanical Frames",
      "Structural Additions & Steel Retrofits",
      "General Contractor & Jobsite Steel Support",
    ],
    workflow: [
      "PLAN & SITE VERIFICATION — Confirm layout, elevations, plumb/level tolerances, and rigging access.",
      "FIT-UP & ALIGNMENT — Position steel members, verify bolt/weld fit-up, and tack for stability.",
      "FULL WELD & FINAL CHECK — Complete structural welds, clean slag/spatter, and verify jobsite readiness.",
    ],
  },
  {
    code: "SRV-04",
    slug: "misc-metal-fabrication-installation",
    href: "/services/misc-metal-fabrication-installation",
    tabLabel: "04 / MISC METAL FABRICATION & INSTALLATION",
    title: "MISC METAL FABRICATION & INSTALLATION",
    subtitle: "GATES • RAILINGS • STAIRS • CUSTOM METAL",
    badge: "FABRICATION & ON-SITE INSTALLATION",
    desc: "Miscellaneous metal fabrication and installation built to field measurements: security and driveway gates, handrails, guardrails, steel stairs, bollards, brackets, and custom metal assemblies.",
    image: "/tmw/images/01_Welder_working_on_steel.jpg",
    imageCaption: "MISCELLANEOUS METAL FABRICATION & ON-SITE INSTALLATION",
    items: [
      "Commercial & Residential Gates and Access Frames",
      "Handrails, Guardrails, Railings & Steel Stairs",
      "Bollards, Ladders, Platforms & Security Enclosures",
      "Custom Brackets, Plates, Frames & Field Installation",
    ],
    specs: [
      { label: "METALS", value: "CARBON STEEL, ALUMINUM, STAINLESS" },
      { label: "DELIVERY", value: "FABRICATE & INSTALL ON SITE" },
      { label: "WELDING", value: "CLEAN MIG, STICK & FINISH PREP" },
      { label: "MEASUREMENTS", value: "EXACT FIELD FIT-UP" },
    ],
    applications: [
      "Commercial Entry Gates, Bollards & Perimeter Steel",
      "Exterior & Interior Stairs, Landings & Guardrails",
      "Equipment Skids, Mounting Frames & Brackets",
      "Custom Facility & Jobsite Metalwork",
    ],
    workflow: [
      "FIELD MEASUREMENT — Capture exact dimensions and mounting conditions on site.",
      "PRECISION FABRICATION — Cut, square, jig, and weld components to spec.",
      "ON-SITE INSTALLATION — Anchor securely, align hardware/finishes, and inspect fit.",
    ],
  },
  {
    code: "SRV-05",
    slug: "onsite-welding",
    href: "/services/onsite-welding",
    tabLabel: "05 / ONSITE WELDING",
    title: "ONSITE WELDING",
    subtitle: "MOBILE RIG • REPAIRS & MODIFICATIONS",
    badge: "MOBILE WELDING DIRECT TO YOUR SITE",
    desc: "Fast, reliable onsite welding for repairs, modifications, equipment frames, trailers, gates, and metal components—bringing full welding capability directly to your location.",
    image: "/tmw/images/mobile-welding-trailer.webp",
    imageCaption: "MOBILE WELDING RIG • ONSITE DISPATCH IN TAMPA BAY",
    items: [
      "Cracked Frame, Bracket & Equipment Repairs",
      "Trailer, Hitch, Gate & Hinge Welding",
      "On-Site Modifications, Reinforcements & Cutouts",
      "Self-Powered Mobile Welding Rig Dispatch",
    ],
    specs: [
      { label: "POWER", value: "SELF-CONTAINED MOBILE RIG" },
      { label: "PROCESSES", value: "STICK / MIG / FLUX-CORE" },
      { label: "DIRECT LINE", value: "(813) 755-7411" },
      { label: "SERVICE AREA", value: "TAMPA • BRANDON • RIVERVIEW • CLEARWATER" },
    ],
    applications: [
      "Construction Equipment, Trailers & Fleet Repairs",
      "On-Site Steel Modifications & Reinforcements",
      "Broken Gates, Frames, Hinges & Hardware",
      "Commercial & Industrial Facility Maintenance",
    ],
    workflow: [
      "JOB ASSESSMENT — Review photos or inspect the damage/modification on site.",
      "PREP & REPAIR — Clean base metal, align parts, and prep joints for strong penetration.",
      "WELD & REINFORCE — Lay sound multi-pass or gusseted welds and test operation.",
    ],
  },
];

export default function ServicesTreeTabs() {
  const pathname = usePathname();
  return null;
}
