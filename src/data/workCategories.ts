export interface WorkPhoto {
  id: string;
  src: string;
  title: string;
  location: string;
  spec: string;
}

export interface WorkCategory {
  code: string;
  slug: string;
  href: string;
  title: string;
  subtitle: string;
  coverImage: string;
  photos: WorkPhoto[];
}

export const WORK_CATEGORIES: WorkCategory[] = [
  {
    code: "01",
    slug: "structural-steel",
    href: "/our-work/structural-steel",
    title: "STRUCTURAL STEEL",
    subtitle: "COMMERCIAL & INDUSTRIAL BEAMS • COLUMNS • FRAMES",
    coverImage: "/tmw/images/02_Welder_working_on_steel_structure.jpg",
    photos: [
      {
        id: "SS-01",
        src: "/tmw/images/02_Welder_working_on_steel_structure.jpg",
        title: "WIDE-FLANGE STEEL FRAME & BEAM WELDING",
        location: "TAMPA, FL",
        spec: "STRUCTURAL STEEL • STICK / FCAW",
      },
      {
        id: "SS-02",
        src: "/tmw/images/01_Welder_working_on_steel.jpg",
        title: "LOAD-BEARING CONNECTION & PLATE REINFORCEMENT",
        location: "TAMPA BAY, FL",
        spec: "HEAVY STEEL • FIELD WELD",
      },
      {
        id: "SS-03",
        src: "/tmw/images/mobile-welding-trailer.webp",
        title: "ON-SITE COMMERCIAL STEEL SUPPORT",
        location: "HILLSBOROUGH COUNTY, FL",
        spec: "MOBILE RIG • STRUCTURAL FIT-UP",
      },
    ],
  },
  {
    code: "02",
    slug: "fabrication",
    href: "/our-work/fabrication",
    title: "FABRICATION",
    subtitle: "CUSTOM METALWORK • FRAMES • ARCHITECTURAL STEEL",
    coverImage: "/tmw/images/01_Welder_working_on_steel.jpg",
    photos: [
      {
        id: "FAB-01",
        src: "/tmw/images/01_Welder_working_on_steel.jpg",
        title: "CUSTOM STEEL ASSEMBLY & PRECISION FIT-UP",
        location: "TAMPA, FL",
        spec: "CARBON STEEL • MIG / TIG",
      },
      {
        id: "FAB-02",
        src: "/tmw/images/03_Specialist_operating_plasma_cutt.jpg",
        title: "CUSTOM PLATE & BRACKET FABRICATION",
        location: "TAMPA BAY, FL",
        spec: "PLASMA CUT & WELDED TO SPEC",
      },
      {
        id: "FAB-03",
        src: "/tmw/images/welder-working.webp",
        title: "HEAVY-DUTY FRAMES & ARCHITECTURAL METAL",
        location: "WESTSHORE, TAMPA",
        spec: "CUSTOM SHOP & FIELD BUILD",
      },
    ],
  },
  {
    code: "03",
    slug: "structural-erection",
    href: "/our-work/structural-erection",
    title: "STRUCTURAL ERECTION",
    subtitle: "FIELD ERECTION • BOLTED & WELDED CONNECTIONS",
    coverImage: "/tmw/images/02_Welder_working_on_steel_structure.jpg",
    photos: [
      {
        id: "SE-01",
        src: "/tmw/images/02_Welder_working_on_steel_structure.jpg",
        title: "COLUMN, GIRDER & CANOPY STEEL ERECTION",
        location: "TAMPA, FL",
        spec: "PLUMB, ALIGN & MOMENT WELD",
      },
      {
        id: "SE-02",
        src: "/tmw/images/mobile-welding-trailer.webp",
        title: "MEZZANINE & INDUSTRIAL FRAME INSTALLATION",
        location: "BRANDON, FL",
        spec: "ON-SITE RIGGING & CONNECTION",
      },
      {
        id: "SE-03",
        src: "/tmw/images/01_Welder_working_on_steel.jpg",
        title: "BASE PLATES, GUSSETS & BRACING",
        location: "TAMPA BAY, FL",
        spec: "COMMERCIAL JOBSITE ERECTION",
      },
    ],
  },
  {
    code: "04",
    slug: "misc-metal-fabrication-installation",
    href: "/our-work/misc-metal-fabrication-installation",
    title: "MISC METAL FABRICATION & INSTALLATION",
    subtitle: "GATES • RAILINGS • STAIRS • BOLLARDS",
    coverImage: "/tmw/images/welder-working.webp",
    photos: [
      {
        id: "MM-01",
        src: "/tmw/images/welder-working.webp",
        title: "CUSTOM STEEL STAIRS, HANDRAILS & GUARDRAILS",
        location: "TAMPA, FL",
        spec: "FIELD MEASURED & INSTALLED",
      },
      {
        id: "MM-02",
        src: "/tmw/images/01_Welder_working_on_steel.jpg",
        title: "COMMERCIAL SECURITY GATES & ACCESS FRAMES",
        location: "CLEARWATER, FL",
        spec: "HEAVY GAUGE STEEL • ON-SITE MOUNT",
      },
      {
        id: "MM-03",
        src: "/tmw/images/emergency-work.webp",
        title: "BOLLARDS, PLATFORMS & CUSTOM BRACKETS",
        location: "TAMPA BAY, FL",
        spec: "FABRICATION & ANCHOR INSTALL",
      },
    ],
  },
  {
    code: "05",
    slug: "onsite-welding",
    href: "/our-work/onsite-welding",
    title: "ONSITE WELDING",
    subtitle: "MOBILE RIG • FIELD REPAIRS & MODIFICATIONS",
    coverImage: "/tmw/images/mobile-welding-trailer.webp",
    photos: [
      {
        id: "OW-01",
        src: "/tmw/images/mobile-welding-trailer.webp",
        title: "SELF-CONTAINED MOBILE WELDING RIG DISPATCH",
        location: "TAMPA BAY, FL",
        spec: "STICK / MIG / FLUX-CORE ON SITE",
      },
      {
        id: "OW-02",
        src: "/tmw/images/emergency-work.webp",
        title: "EQUIPMENT, TRAILER & FRAME REPAIR",
        location: "RIVERVIEW / TAMPA",
        spec: "STRUCTURAL REINFORCEMENT",
      },
      {
        id: "OW-03",
        src: "/tmw/images/03_Specialist_operating_plasma_cutt.jpg",
        title: "ON-SITE CUTTING & STEEL MODIFICATIONS",
        location: "TAMPA, FL",
        spec: "PLASMA CUT & FIELD WELD",
      },
    ],
  },
];
