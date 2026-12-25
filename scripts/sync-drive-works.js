#!/usr/bin/env node
/**
 * STREET WALL — Incremental External Drive Artwork Sync & Scanner
 * Safely scans D:\WorkingModelmage (READ-ONLY) for new 3D renders, workflow breakdowns,
 * Before/After wireframe pairs, and H.264 MP4 reels, then incrementally adds them into
 * the portfolio WITHOUT deleting existing curated WebPs or restoring removed low-quality shots.
 *
 * USAGE:
 *   node scripts/sync-drive-works.js                   # Sync verified new works + report any unmapped files
 *   node scripts/sync-drive-works.js --scan            # Read-only scan & report only (no changes)
 *   node scripts/sync-drive-works.js --auto-inbox      # Also auto-import any newly dropped images/MP4s into Latest Uploads
 *   node scripts/sync-drive-works.js --src "D:\Other"  # Override source folder path
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const WORKSPACE = path.resolve(__dirname, '..');
const SUBFOLDER = path.join(WORKSPACE, 'Portfolio_Patanawan');
const OUT_PUBLIC = path.join(WORKSPACE, 'public', 'assets');
const SUB_PUBLIC = path.join(SUBFOLDER, 'public', 'assets');
const DATA_DIR = path.join(WORKSPACE, 'data');
const HELPER_PS1 = path.join(__dirname, 'media_helper.ps1');

// Parse CLI flags
const args = process.argv.slice(2);
const SCAN_ONLY = args.includes('--scan');
const AUTO_INBOX = args.includes('--auto-inbox') || args.includes('--auto');
const srcFlagIdx = args.indexOf('--src');
const SRC_ROOT = (srcFlagIdx >= 0 && args[srcFlagIdx + 1])
  ? path.resolve(args[srcFlagIdx + 1])
  : (process.env.PORTFOLIO_SOURCE_DIR || 'D:\\WorkingModelmage');

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const MAX_VIDEO_MB = 250;

// ---------------------------------------------------------------------------
// 1. VERIFIED NEW PROJECTS & ASSETS FROM D:\WorkingModelmage (Visually Audited)
// ---------------------------------------------------------------------------
const NEW_PROJECTS = [
  {
    slug: 'arctic-mountaineer-konaung',
    title: 'Arctic Mountaineer — KonAung & Expedition Pack',
    titleTh: 'นักปีนเขาอาร์กติก KonAung และกระเป๋าเป้เดินป่า',
    year: '2026',
    role: '3D Character Sculptor, Modeler & PBR Texture Artist',
    roleTh: 'ศิลปินปั้นตัวละคร High-Poly, โมเดล 3D และเพนต์เท็กซ์เจอร์ PBR',
    category: 'characters',
    featured: true,
    accent: '#FF8A1F',
    polycount: '108,054 Tris (Maya) / 1.14M Faces (Blender Sculpt)',
    timeSpent: 'Dec 2026',
    software: ['Blender', 'Autodesk Maya', 'Substance 3D Painter'],
    tags: ['Character Sculpt', 'Toon Outline', 'Expedition Prop', '2K PBR', 'Turntable'],
    description: 'Full character production pipeline from 1.14M-face Blender high-poly anatomy sculpting to a stylized cel-shaded Arctic Mountaineer (108,054 Tris in Maya) equipped with a Substance 3D Painter 2K Unity HDRP tactical backpack, sleeping roll, radio, snowboard, snowshoes, and a 360-degree toon-outline turntable reel.',
    descriptionTh: 'กระบวนการสร้างตัวละครครบวงจร ตั้งแต่การปั้นสรีระ High-Poly กว่า 1.14 ล้าน Faces ใน Blender สู่โมเดลนักปีนเขาอาร์กติกสไตล์ Cel-Shaded ใน Maya (108,054 Tris) พร้อมกระเป๋าเป้เดินป่าและสโนว์บอร์ดเท็กซ์เจอร์ PBR 2K จาก Substance 3D Painter และคลิปเทิร์นเทเบิล 360 องศา'
  },
  {
    slug: 'character-iowa',
    title: 'Iowa — Streetwear Katana Fighter',
    titleTh: 'ไอโอว่า (Iowa) — นักสู้สตรีทแวร์ถือคาตานะ',
    year: '2026',
    role: '3D Character Artist, Garment Modeler & Lookdev',
    roleTh: 'ศิลปินปั้นตัวละคร เสื้อผ้า 3D และจัดแสง Lookdev',
    category: 'characters',
    featured: true,
    accent: '#FF1FA2',
    polycount: 'Game Character + Garment PBR',
    timeSpent: 'Dec 2026',
    software: ['Autodesk Maya', 'Substance 3D Painter', 'Arnold'],
    tags: ['Stylized Character', 'Streetwear', 'Katana', 'Garment Topology', 'Lookdev'],
    description: 'Modern streetwear katana fighter character (Iowa) dressed in a weathered khaki cap, sculpted neck cowl, crop top, baggy cargo pants, and chunky sneakers—complete with glowing katana blade renders and dedicated garment topology breakdowns.',
    descriptionTh: 'ตัวละครนักสู้สาวสไตล์สตรีทแวร์ (Iowa) สวมหมวกแก๊ป ผ้าพันคอ เสื้อครอป กางเกงคาร์โก้ทรงหลวม และรองเท้าผ้าใบ Chunky พร้อมดาบคาตานะเรืองแสงและภาพโครงสร้างตาข่ายชุดเครื่องแต่งกาย'
  },
  {
    slug: 'streetwear-chunky-sneakers',
    title: 'Chunky Streetwear Sneakers',
    titleTh: 'รองเท้าผ้าใบสตรีทแวร์ Chunky',
    year: '2026',
    role: '3D Footwear & Prop Artist',
    roleTh: 'นักปั้นโมเดลรองเท้าและพร็อพแฟชั่น 3D',
    category: 'props',
    featured: false,
    accent: '#1FD0E8',
    polycount: '27,744 Tris (14,228 Verts)',
    timeSpent: 'Nov 2026',
    software: ['Autodesk Maya', 'Substance 3D Painter', 'Arnold'],
    tags: ['Footwear', 'Fashion Prop', 'Clean Quad Topo', 'PBR Stitching'],
    description: 'High-detail stylized chunky streetwear sneakers modeled in Autodesk Maya (27,744 Tris / 19,050 UVs) featuring layered metallic leather panels, woven shoelaces, raised stitching normal detail, and sculpted platform soles.',
    descriptionTh: 'โมเดลรองเท้าผ้าใบสตรีททรง Chunky ปั้นใน Autodesk Maya (27,744 Tris) เก็บรายละเอียดรอยตะเข็บ เชือกรองเท้า แผ่นหนังเมทัลลิก และพื้นรองเท้าหนา พร้อมภาพเทียบโครงสร้าง Wireframe'
  }
];

const VERIFIED_DRIVE_MANIFEST = [
  // --- Arctic Mountaineer KonAung ---
  {
    srcRel: 'KonAung_Fi.png',
    project: 'arctic-mountaineer-konaung',
    cat: 'renders',
    slugName: '01-konaung-cel-front-hero',
    order: 1,
    label: 'Arctic Mountaineer KonAung — Final Cel-Shaded Front',
    labelTh: 'นักปีนเขาอาร์กติก KonAung — เรนเดอร์ไฟนอลด้านหน้า'
  },
  {
    srcRel: 'KonAung_Fi1.png',
    project: 'arctic-mountaineer-konaung',
    cat: 'renders',
    slugName: '02-konaung-cel-back-pack',
    order: 2,
    label: 'Arctic Mountaineer KonAung — Rear Expedition Pack & Snowboard',
    labelTh: 'นักปีนเขาอาร์กติก KonAung — มุมด้านหลังพร้อมกระเป๋าและสโนว์บอร์ด'
  },
  {
    srcRel: 'KonAung_Fi2.png',
    project: 'arctic-mountaineer-konaung',
    cat: 'renders',
    slugName: '03-konaung-cel-side-snowboard',
    order: 3,
    label: 'Arctic Mountaineer KonAung — Side Three-Quarter Lookdev',
    labelTh: 'นักปีนเขาอาร์กติก KonAung — มุมเฉียงสามส่วน'
  },
  {
    srcRel: 'backpack_KonAung.png',
    project: 'arctic-mountaineer-konaung',
    cat: 'renders',
    slugName: '04-expedition-backpack-substance-pbr',
    order: 4,
    label: 'Expedition Tactical Backpack & Snowboard — Substance 2K PBR',
    labelTh: 'กระเป๋าเป้เดินป่าและสโนว์บอร์ด — เพนต์ PBR 2K ใน Substance 3D'
  },
  {
    srcRel: 'KonAung.png',
    project: 'arctic-mountaineer-konaung',
    cat: 'workflow',
    slugName: '01-konaung-blender-sculpt-ui',
    step: 1,
    stepLabel: 'High-Poly Clay Sculpt',
    order: 1,
    label: 'Blender 5.2.3 High-Poly Anatomy Sculpt (1,147,158 Verts)',
    labelTh: 'ปั้นสรีระ High-Poly ใน Blender 5.2.3 (1,147,158 Verts)'
  },
  {
    srcRel: 'KonAung2.png',
    project: 'arctic-mountaineer-konaung',
    cat: 'workflow',
    slugName: '02-konaung-sculpt-front',
    step: 1,
    stepLabel: 'High-Poly Clay Sculpt',
    order: 2,
    label: 'High-Poly Base Anatomy Sculpt — Front View',
    labelTh: 'โมเดลปั้นดิน High-Poly — มุมด้านหน้า'
  },
  {
    srcRel: 'KonAung1.png',
    project: 'arctic-mountaineer-konaung',
    cat: 'workflow',
    slugName: '03-konaung-sculpt-back',
    step: 1,
    stepLabel: 'High-Poly Clay Sculpt',
    order: 3,
    label: 'High-Poly Back Musculature Sculpt — Rear Angle',
    labelTh: 'โมเดลปั้นดิน High-Poly — กล้ามเนื้อด้านหลัง'
  },
  {
    srcRel: 'workflowimage/KonAung_WorkFlow.png',
    project: 'arctic-mountaineer-konaung',
    cat: 'workflow',
    slugName: '04-konaung-maya-wireframe-hud',
    step: 2,
    stepLabel: 'Maya Wireframe HUD',
    order: 4,
    label: 'Maya Full-Character Wireframe Topology (108,054 Tris / 72,014 UVs)',
    labelTh: 'โครงสร้างตาข่ายเต็มตัวใน Maya (108,054 Tris / 72,014 UVs)'
  },
  {
    srcRel: 'workflowimage/Backpack_konaung.png',
    project: 'arctic-mountaineer-konaung',
    cat: 'workflow',
    slugName: '05-backpack-substance-wireframe',
    step: 3,
    stepLabel: 'Substance PBR & Wireframe',
    order: 5,
    label: 'Substance 3D Painter — Unity HDRP Backpack Mesh Wireframe',
    labelTh: 'โครงสร้างตาข่ายกระเป๋าเป้และสโนว์บอร์ดใน Substance 3D Painter'
  },
  {
    srcRel: 'labroom_vedio/KonAung/AungFinsh.mp4',
    project: 'arctic-mountaineer-konaung',
    cat: 'animations',
    slugName: 'konaung-360-toon-turntable',
    motionGroup: 'vehicles-prototypes',
    order: 0,
    label: 'Arctic Mountaineer KonAung — 360° Toon-Outline Turntable',
    labelTh: 'นักปีนเขาอาร์กติก KonAung — เทิร์นเทเบิล 360° สไตล์ Toon Outline'
  },

  // --- Iowa — Streetwear Katana Fighter ---
  {
    srcRel: 'Iowa3.jpg',
    project: 'character-iowa',
    cat: 'renders',
    slugName: '01-iowa-katana-stance-hero',
    order: 1,
    label: 'Iowa — Full Katana Stance Hero Render',
    labelTh: 'ไอโอว่า (Iowa) — ท่าถือดาบคาตานะเต็มตัว'
  },
  {
    srcRel: 'Iowa1.jpg',
    project: 'character-iowa',
    cat: 'renders',
    slugName: '02-iowa-combat-ready-front',
    order: 2,
    label: 'Iowa — Front-Angle Combat Ready Pose',
    labelTh: 'ไอโอว่า — ท่าเตรียมพร้อมต่อสู้มุมหน้า'
  },
  {
    srcRel: 'Iowa.jpg',
    project: 'character-iowa',
    cat: 'renders',
    slugName: '03-iowa-high-angle-pose',
    order: 3,
    label: 'Iowa — High-Angle Overhead Character Shot',
    labelTh: 'ไอโอว่า — มุมสูงเห็นรายละเอียดหมวกและชุด'
  },
  {
    srcRel: 'Iowa2.jpg',
    project: 'character-iowa',
    cat: 'renders',
    slugName: '04-iowa-three-quarter-stance',
    order: 4,
    label: 'Iowa — Three-Quarter Action Stance',
    labelTh: 'ไอโอว่า — มุมสามส่วนท่าจับด้ามดาบ'
  },
  {
    srcRel: 'torus.png',
    project: 'character-iowa',
    cat: 'renders',
    slugName: '05-iowa-cargo-pants-scarf-pbr',
    order: 5,
    label: 'Iowa Garment Study — Baggy Cargo Pants & Neck Scarf PBR',
    labelTh: 'ชุดเครื่องแต่งกาย Iowa — กางเกงคาร์โก้และผ้าพันคอ PBR'
  },
  {
    srcRel: 'workflowimage/torus.png',
    project: 'character-iowa',
    cat: 'workflow',
    slugName: '01-iowa-garment-wireframe',
    step: 1,
    stepLabel: 'Garment Wireframe',
    order: 1,
    label: 'Iowa Cargo Pants & Scarf — Red Wireframe Topology Overlay',
    labelTh: 'โครงสร้างตาข่ายชุดกางเกงคาร์โก้และผ้าพันคอ Iowa'
  },

  // --- Chunky Streetwear Sneakers ---
  {
    srcRel: 'Shoe700_1.jpg',
    project: 'streetwear-chunky-sneakers',
    cat: 'renders',
    slugName: '01-chunky-sneakers-studio-hero',
    order: 1,
    label: 'Chunky Streetwear Sneakers — Studio Lighting Hero',
    labelTh: 'รองเท้าผ้าใบสตรีท Chunky — เรนเดอร์สตูดิโอหลัก'
  },
  {
    srcRel: 'Shoe700.jpg',
    project: 'streetwear-chunky-sneakers',
    cat: 'renders',
    slugName: '02-chunky-sneakers-matched-beauty',
    order: 2,
    label: 'Chunky Streetwear Sneakers — Clean Matched Beauty Pass',
    labelTh: 'รองเท้าผ้าใบสตรีท Chunky — มุมเทียบ Wireframe'
  },
  {
    srcRel: 'workflowimage/Shoe700.png',
    project: 'streetwear-chunky-sneakers',
    cat: 'workflow',
    slugName: '01-chunky-sneakers-maya-wireframe',
    step: 1,
    stepLabel: 'Maya Wireframe HUD',
    order: 1,
    label: 'Maya Viewport Wireframe HUD (27,744 Tris / 19,050 UVs)',
    labelTh: 'โครงสร้างตาข่ายรองเท้าใน Maya (27,744 Tris / 19,050 UVs)'
  }
];

const NEW_BEFORE_AFTER_SPECS = [
  {
    id: 'ba-konaung-char',
    project: 'arctic-mountaineer-konaung',
    title: 'Arctic Mountaineer KonAung — Maya Wireframe vs Cel Lookdev',
    titleTh: 'นักปีนเขาอาร์กติก KonAung — Wireframe vs เรนเดอร์ไฟนอล',
    beforeLabel: 'MAYA WIRE (108K)',
    afterLabel: 'CEL LOOKDEV',
    beforeRel: 'workflowimage/KonAung_WorkFlow.png',
    afterRel: 'KonAung_Fi.png'
  },
  {
    id: 'ba-konaung-backpack',
    project: 'arctic-mountaineer-konaung',
    title: 'Expedition Tactical Backpack — Substance Wireframe vs 2K PBR',
    titleTh: 'กระเป๋าเป้เดินป่าและสโนว์บอร์ด — Wireframe vs 2K PBR',
    beforeLabel: 'MESH WIREFRAME',
    afterLabel: '2K PBR MATERIAL',
    beforeRel: 'workflowimage/Backpack_konaung.png',
    afterRel: 'backpack_KonAung.png'
  },
  {
    id: 'ba-iowa-outfit',
    project: 'character-iowa',
    title: 'Iowa Cargo Pants & Scarf — Garment Wireframe vs PBR Fabric',
    titleTh: 'ชุดกางเกงคาร์โก้และผ้าพันคอ Iowa — Wireframe vs ผิวผ้า PBR',
    beforeLabel: 'GARMENT WIRE',
    afterLabel: 'PBR FABRIC',
    beforeRel: 'workflowimage/torus.png',
    afterRel: 'torus.png'
  },
  {
    id: 'ba-sneakers',
    project: 'streetwear-chunky-sneakers',
    title: 'Chunky Streetwear Sneakers — Maya Wireframe (27.7K) vs Beauty',
    titleTh: 'รองเท้าผ้าใบ Chunky — Maya Wireframe (27.7K) vs ภาพจริง',
    beforeLabel: 'MAYA WIRE (27.7K)',
    afterLabel: 'PBR BEAUTY',
    beforeRel: 'workflowimage/Shoe700.png',
    afterRel: 'Shoe700.jpg'
  }
];

// ---------------------------------------------------------------------------
// 2. HELPERS
// ---------------------------------------------------------------------------
function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function slugifyFileName(name) {
  return name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'artwork';
}

function humanizeFileName(name) {
  return name
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseMp4Buffer(buf) {
  let durationSec = null, width = null, height = null;
  function scan(start, end) {
    let offset = start;
    while (offset + 8 <= end) {
      let size = buf.readUInt32BE(offset);
      const type = buf.toString('ascii', offset + 4, offset + 8);
      let header = 8;
      if (size === 1) {
        if (offset + 16 > end) break;
        size = buf.readUInt32BE(offset + 8) * 4294967296 + buf.readUInt32BE(offset + 12);
        header = 16;
      } else if (size === 0) size = end - offset;
      if (size < header || offset + size > end) break;
      if (type === 'mvhd') {
        const v = buf[offset + header];
        if (v === 0 && offset + header + 20 <= offset + size) {
          const ts = buf.readUInt32BE(offset + header + 12);
          const dur = buf.readUInt32BE(offset + header + 16);
          if (ts > 0) durationSec = +(dur / ts).toFixed(2);
        } else if (v === 1 && offset + header + 32 <= offset + size) {
          const ts = buf.readUInt32BE(offset + header + 20);
          const dur = buf.readUInt32BE(offset + header + 24) * 4294967296 + buf.readUInt32BE(offset + header + 28);
          if (ts > 0) durationSec = +(dur / ts).toFixed(2);
        }
      } else if (type === 'tkhd') {
        const v = buf[offset + header];
        const wOff = v === 1 ? offset + header + 88 : offset + header + 76;
        if (wOff + 8 <= offset + size) {
          const w = buf.readUInt32BE(wOff) / 65536;
          const h = buf.readUInt32BE(wOff + 4) / 65536;
          if (w > 0 && h > 0 && (!width || w > width)) { width = Math.round(w); height = Math.round(h); }
        }
      } else if (['moov', 'trak', 'mdia'].includes(type)) scan(offset + header, offset + size);
      offset += size;
    }
  }
  scan(0, buf.length);
  return { durationSec, width, height };
}

function loadExistingPortfolioData() {
  const jsonPath = path.join(DATA_DIR, 'projects.json');
  if (fs.existsSync(jsonPath)) {
    return JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  }
  let code = fs.readFileSync(path.join(DATA_DIR, 'projects.js'), 'utf8').trim();
  code = code.replace(/^[\s\S]*?window\.PORTFOLIO_DATA\s*=\s*/, '').replace(/;\s*$/, '');
  return JSON.parse(code);
}

function buildKnownHistorySets(data) {
  const knownRel = new Set();
  const knownBase = new Set();
  const add = (s) => {
    if (!s) return;
    const norm = s.replace(/\\/g, '/').toLowerCase();
    knownRel.add(norm);
    knownBase.add(path.basename(norm));
  };

  // Current active projects
  (data.projects || []).forEach(p => {
    [...(p.renders || []), ...(p.workflow || []), ...(p.animations || [])].forEach(x => add(x.originalFile));
  });

  // Historical organize-assets.js & _backup/data/projects.json (so curated-out files are never re-imported!)
  const orgPath = path.join(WORKSPACE, 'scripts', 'organize-assets.js');
  if (fs.existsSync(orgPath)) {
    const org = fs.readFileSync(orgPath, 'utf8');
    const re = /srcRel:\s*['"]([^'"]+)['"]/g;
    let m;
    while ((m = re.exec(org)) !== null) add(m[1]);
  }
  const repPath = path.join(DATA_DIR, 'asset-report.json');
  if (fs.existsSync(repPath)) {
    const rep = JSON.parse(fs.readFileSync(repPath, 'utf8'));
    (rep.unsorted || []).forEach(u => add(u.originalFile || u.file));
    (rep.skippedDuplicates || []).forEach(u => add(u.srcRel || u.file));
  }
  const backupPath = path.join(WORKSPACE, '_backup', 'data', 'projects.json');
  if (fs.existsSync(backupPath)) {
    const bp = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
    (bp.projects || []).forEach(p => {
      [...(p.renders || []), ...(p.workflow || []), ...(p.animations || [])].forEach(x => add(x.originalFile));
    });
  }
  return { knownRel, knownBase };
}

function walkDriveSource(dir, baseDir, out = { files: [], frameDumps: {} }) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      walkDriveSource(full, baseDir, out);
    } else {
      const rel = path.relative(baseDir, full).replace(/\\/g, '/');
      const ext = path.extname(ent.name).toLowerCase();
      // Skip render-farm PNG frame sequences inside labroom_vedio/
      if (ext === '.png' && /^labroom_vedio\//i.test(rel) && /[._]\d{4}\.png$/i.test(ent.name)) {
        const d = path.dirname(rel);
        out.frameDumps[d] = (out.frameDumps[d] || 0) + 1;
        continue;
      }
      const st = fs.statSync(full);
      out.files.push({
        rel,
        full,
        name: ent.name,
        ext,
        size: st.size,
        sizeMB: +(st.size / (1024 * 1024)).toFixed(2),
        mtime: st.mtime.toISOString().slice(0, 10)
      });
    }
  }
  return out;
}

function mirrorFileToSubfolder(rootAbsPath) {
  if (!fs.existsSync(SUBFOLDER)) return;
  const rel = path.relative(WORKSPACE, rootAbsPath);
  const dst = path.join(SUBFOLDER, rel);
  ensureDir(path.dirname(dst));
  fs.copyFileSync(rootAbsPath, dst);
}

// Update portfolio stats cleanly in index.html & js/app.js
function syncPortfolioCounters(counts) {
  const { projects: P, renders: R, workflow: W, beforeAfterSliders: BA, animations: A } = counts;

  // 1. index.html
  const htmlPath = path.join(WORKSPACE, 'index.html');
  let html = fs.readFileSync(htmlPath, 'utf8');
  html = html.replace(
    /content="\d+\+? Final Renders, \d+ Wireframe vs Beauty Sliders, \d+ Workflow Breakdowns, and \d+ Gameplay &amp; Turntable Reels\."/,
    `content="${R}+ Final Renders, ${BA} Wireframe vs Beauty Sliders, ${W} Workflow Breakdowns, and ${A} Gameplay &amp; Turntable Reels."`
  );
  html = html.replace(/(<span data-i18n="heroBtnRenders">)EXPLORE \d+ RENDERS(<\/span>)/, `$1EXPLORE ${R} RENDERS$2`);
  html = html.replace(/(<span data-i18n="heroBtnMotion">)WATCH \d+ MOTION CLIPS(<\/span>)/, `$1WATCH ${A} MOTION CLIPS$2`);
  html = html.replace(/(<strong id="statRenders">)\d+(<\/strong>)/, `$1${R}$2`);
  html = html.replace(/(<strong id="statSliders">)\d+(<\/strong>)/, `$1${BA}$2`);
  html = html.replace(/(<strong id="statMotion">)\d+(<\/strong>)/, `$1${A}$2`);
  html = html.replace(/(<strong id="statProjects">)\d+(<\/strong>)/, `$1${P}$2`);
  html = html.replace(
    /drag the \d+ camera-matched Before\/After\s+wireframe sliders or filter all \d+ ordered Maya/,
    `drag the ${BA} camera-matched Before/After\n                wireframe sliders or filter all ${W} ordered Maya`
  );
  html = html.replace(
    /ALL WORKFLOW \(\d+\s+SLIDERS \+ \d+ BREAKDOWNS\)/,
    `ALL WORKFLOW (${BA}\n              SLIDERS + ${W} BREAKDOWNS)`
  );
  html = html.replace(/SLIDERS \(\d+\)/, `SLIDERS (${BA})`);
  html = html.replace(/ORDERED PIPELINE FEED\s*\(\d+\)/, `ORDERED PIPELINE FEED\n              (${W})`);
  html = html.replace(/\d+ H\.264 native MP4 clips cleanly split/, `${A} H.264 native MP4 clips cleanly split`);
  html = html.replace(/ALL \d+ PROJECT FILES/, `ALL ${P} PROJECT FILES`);
  fs.writeFileSync(htmlPath, html, 'utf8');

  // 2. js/app.js
  const appPath = path.join(WORKSPACE, 'js', 'app.js');
  let app = fs.readFileSync(appPath, 'utf8');
  app = app.replace(
    /Renders \d+ Beauty Renders, \d+ Before\/After Sliders, \d+ Workflow Breakdowns,\s*\*\s*\d+ Separated H\.264 Motion Clips, \d+ Project Dossiers/,
    `Renders ${R} Beauty Renders, ${BA} Before/After Sliders, ${W} Workflow Breakdowns,\n * ${A} Separated H.264 Motion Clips, ${P} Project Dossiers`
  );
  // EN dictionary
  app = app.replace(/heroBtnRenders:\s*'EXPLORE \d+ RENDERS'/, `heroBtnRenders: 'EXPLORE ${R} RENDERS'`);
  app = app.replace(/heroBtnMotion:\s*'WATCH \d+ MOTION CLIPS'/, `heroBtnMotion: 'WATCH ${A} MOTION CLIPS'`);
  app = app.replace(
    /workflowSub:\s*'Combined production proof inside one unified pipeline section: drag the \d+ camera-matched Before\/After wireframe sliders or filter all \d+ ordered Maya, ZBrush, Substance 3D, and Unity engine captures\.'/,
    `workflowSub: 'Combined production proof inside one unified pipeline section: drag the ${BA} camera-matched Before/After wireframe sliders or filter all ${W} ordered Maya, ZBrush, Substance 3D, and Unity engine captures.'`
  );
  app = app.replace(/wfTabAll:\s*'ALL WORKFLOW \(\d+ SLIDERS \+ \d+ BREAKDOWNS\)'/, `wfTabAll: 'ALL WORKFLOW (${BA} SLIDERS + ${W} BREAKDOWNS)'`);
  app = app.replace(/wfTabSliders:\s*'BEFORE \/ AFTER SLIDERS \(\d+\)'/, `wfTabSliders: 'BEFORE / AFTER SLIDERS (${BA})'`);
  app = app.replace(/wfTabPipe:\s*'ORDERED PIPELINE FEED \(\d+\)'/, `wfTabPipe: 'ORDERED PIPELINE FEED (${W})'`);
  app = app.replace(/motionSub:\s*'\d+ H\.264 native MP4 clips cleanly split/, `motionSub: '${A} H.264 native MP4 clips cleanly split`);
  app = app.replace(/projectsTitle:\s*'ALL \d+ PROJECT FILES'/, `projectsTitle: 'ALL ${P} PROJECT FILES'`);
  // TH dictionary
  app = app.replace(/navProjects:\s*'รวม \d+ โปรเจกต์'/, `navProjects: 'รวม ${P} โปรเจกต์'`);
  app = app.replace(/heroBtnRenders:\s*'ชมผลงานเรนเดอร์ \(\d+\)'/, `heroBtnRenders: 'ชมผลงานเรนเดอร์ (${R})'`);
  app = app.replace(/heroBtnMotion:\s*'ดูแอนิเมชัน \(\d+ คลิป\)'/, `heroBtnMotion: 'ดูแอนิเมชัน (${A} คลิป)'`);
  app = app.replace(
    /workflowSub:\s*'รวมหลักฐานการทำงานจริงไว้ในหมวดเดียว: เลื่อนชมสไลเดอร์เปรียบเทียบ Wireframe กับภาพจริง \(\d+ คู่\) และฟีดลำดับงานจาก Maya, ZBrush, Substance 3D Painter และ Unity \(\d+ ภาพ\)'/,
    `workflowSub: 'รวมหลักฐานการทำงานจริงไว้ในหมวดเดียว: เลื่อนชมสไลเดอร์เปรียบเทียบ Wireframe กับภาพจริง (${BA} คู่) และฟีดลำดับงานจาก Maya, ZBrush, Substance 3D Painter และ Unity (${W} ภาพ)'`
  );
  app = app.replace(/wfTabAll:\s*'แสดงทั้งหมด \(\d+ สไลเดอร์ \+ \d+ ขั้นตอน\)'/, `wfTabAll: 'แสดงทั้งหมด (${BA} สไลเดอร์ + ${W} ขั้นตอน)'`);
  app = app.replace(/wfTabSliders:\s*'สไลเดอร์ก่อน-หลัง \(\d+\)'/, `wfTabSliders: 'สไลเดอร์ก่อน-หลัง (${BA})'`);
  app = app.replace(/wfTabPipe:\s*'ฟีดลำดับการทำงาน \(\d+\)'/, `wfTabPipe: 'ฟีดลำดับการทำงาน (${W})'`);
  app = app.replace(/motionSub:\s*'รวมคลิป MP4 \(H\.264\) ทั้งหมด \d+ คลิป/, `motionSub: 'รวมคลิป MP4 (H.264) ทั้งหมด ${A} คลิป`);
  app = app.replace(/projectsTitle:\s*'คลังโปรเจกต์ทั้งหมด \d+ ชุด'/, `projectsTitle: 'คลังโปรเจกต์ทั้งหมด ${P} ชุด'`);
  fs.writeFileSync(appPath, app, 'utf8');
}

// ---------------------------------------------------------------------------
// 3. MAIN EXECUTION
// ---------------------------------------------------------------------------
function run() {
  console.log('===================================================================');
  console.log('  STREET WALL // EXTERNAL DRIVE SYNC (READ-ONLY SOURCE)');
  console.log(`  Source: ${SRC_ROOT}`);
  console.log(`  Mode:   ${SCAN_ONLY ? 'SCAN ONLY' : (AUTO_INBOX ? 'APPLY + AUTO-INBOX' : 'APPLY VERIFIED MANIFEST')}`);
  console.log('===================================================================\n');

  if (!fs.existsSync(SRC_ROOT)) {
    console.error(`[ERROR] Source folder not found: ${SRC_ROOT}`);
    process.exit(1);
  }

  const data = loadExistingPortfolioData();
  const { knownRel, knownBase } = buildKnownHistorySets(data);
  const { files: driveFiles, frameDumps } = walkDriveSource(SRC_ROOT, SRC_ROOT);
  const driveByRel = new Map(driveFiles.map(f => [f.rel.toLowerCase(), f]));

  // Find already-imported originalFiles in current active data.projects
  const activeOriginals = new Set();
  data.projects.forEach(p => {
    [...(p.renders || []), ...(p.workflow || []), ...(p.animations || [])].forEach(x => {
      if (x.originalFile) activeOriginals.add(x.originalFile.replace(/\\/g, '/').toLowerCase());
    });
  });

  // Determine which verified manifest items are pending import
  const pendingManifest = VERIFIED_DRIVE_MANIFEST.filter(m => {
    const key = m.srcRel.toLowerCase();
    return driveByRel.has(key) && !activeOriginals.has(key) && !activeOriginals.has(path.basename(key));
  });

  const manifestRelSet = new Set(VERIFIED_DRIVE_MANIFEST.map(m => m.srcRel.toLowerCase()));

  // Detect any OTHER genuinely new files in D:\WorkingModelmage
  const unmappedPlayable = [];
  const unsupportedNew = [];

  for (const f of driveFiles) {
    const relLow = f.rel.toLowerCase();
    const baseLow = f.name.toLowerCase();
    if (manifestRelSet.has(relLow)) continue;
    if (knownRel.has(relLow) || (!f.rel.includes('/') && knownBase.has(baseLow))) continue;

    if (IMAGE_EXTS.has(f.ext)) {
      unmappedPlayable.push({ ...f, suggestedCat: /^workflowimage\//i.test(f.rel) ? 'workflow' : 'renders' });
    } else if (f.ext === '.mp4' && f.sizeMB <= MAX_VIDEO_MB) {
      unmappedPlayable.push({ ...f, suggestedCat: 'animations' });
    } else {
      unsupportedNew.push({
        file: f.rel,
        ext: f.ext,
        sizeMB: f.sizeMB,
        mtime: f.mtime,
        reason: f.ext === '.avi'
          ? 'Uncompressed .avi (not browser-playable — convert to H.264 .mp4 first)'
          : (f.ext === '.mp4' ? `Video exceeds ${MAX_VIDEO_MB} MB web budget` : 'Non-web format')
      });
    }
  }

  console.log(`Scanned ${driveFiles.length} non-frame files in ${SRC_ROOT}`);
  console.log(`  - Verified new manifest items ready to import : ${pendingManifest.length}`);
  console.log(`  - Additional unmapped web-ready media found   : ${unmappedPlayable.length}`);
  console.log(`  - New non-web / raw .avi / oversized files    : ${unsupportedNew.length}`);

  if (unmappedPlayable.length) {
    console.log('\n[NEW UNMAPPED WEB-READY FILES DETECTED]:');
    unmappedPlayable.forEach((f, i) => {
      console.log(`  ${String(i + 1).padStart(2, '0')}. [${f.suggestedCat}] ${f.rel} (${f.sizeMB} MB | ${f.mtime})`);
    });
  }
  if (unsupportedNew.length) {
    console.log('\n[NEW RAW / UNSUPPORTED FILES (SKIPPED SAFELY)]:');
    unsupportedNew.forEach((f, i) => {
      console.log(`  ${String(i + 1).padStart(2, '0')}. ${f.file} (${f.sizeMB} MB) — ${f.reason}`);
    });
  }

  const syncReport = {
    scannedAt: new Date().toISOString(),
    sourceRoot: SRC_ROOT,
    sourceSafety: 'READ-ONLY scan & copy. Zero files modified/deleted in source folder.',
    pendingVerifiedManifest: pendingManifest.map(m => m.srcRel),
    unmappedWebReady: unmappedPlayable.map(f => ({ file: f.rel, suggestedCat: f.suggestedCat, sizeMB: f.sizeMB, mtime: f.mtime })),
    unsupportedNew,
    skippedFrameDumpDirs: frameDumps
  };

  if (SCAN_ONLY) {
    fs.writeFileSync(path.join(DATA_DIR, 'drive-sync-report.json'), JSON.stringify(syncReport, null, 2), 'utf8');
    console.log('\n[SCAN ONLY] Saved report to data/drive-sync-report.json. No portfolio files were modified.');
    return;
  }

  // Build list of entries to ingest now
  const toIngest = [...pendingManifest];
  const projectMap = new Map(data.projects.map(p => [p.slug, p]));

  // Ensure verified new projects exist at the TOP of data.projects (newest showcase first!)
  const insertedProjects = [];
  for (const np of NEW_PROJECTS) {
    if (!projectMap.has(np.slug)) {
      const rec = {
        ...np,
        cover: null,
        renders: [],
        workflow: [],
        beforeAfter: [],
        animations: []
      };
      projectMap.set(np.slug, rec);
      insertedProjects.push(rec);
    }
  }
  if (insertedProjects.length) {
    data.projects = [...insertedProjects, ...data.projects];
  }

  // Optional --auto-inbox mode for future unmapped image/MP4 drops
  if (AUTO_INBOX && unmappedPlayable.length) {
    const inboxSlug = 'latest-studio-uploads';
    if (!projectMap.has(inboxSlug)) {
      const inboxProj = {
        slug: inboxSlug,
        title: 'Latest Studio Uploads (Drive Sync)',
        titleTh: 'ผลงานอัปเดตล่าสุดจากเครื่อง (Drive Sync)',
        year: String(new Date().getFullYear()),
        role: '3D Artist & Generalist',
        roleTh: 'ศิลปิน 3D และแอนิเมเตอร์',
        category: 'characters',
        featured: false,
        accent: '#FFD21F',
        polycount: 'Mixed Studio Assets',
        timeSpent: 'Auto-Synced',
        software: ['Autodesk Maya', 'Blender', 'Substance 3D Painter'],
        tags: ['Latest Upload', 'Drive Sync', '3D Showcase'],
        description: 'Newly added 3D renders, workflow captures, and animation reels automatically synced from D:\\WorkingModelmage.',
        descriptionTh: 'ผลงานเรนเดอร์ ขั้นตอนการทำงาน และคลิปแอนิเมชันที่ซิงก์เข้ามาใหม่โดยอัตโนมัติจาก D:\\WorkingModelmage',
        cover: null,
        renders: [],
        workflow: [],
        beforeAfter: [],
        animations: []
      };
      projectMap.set(inboxSlug, inboxProj);
      data.projects.unshift(inboxProj);
    }
    const inboxProj = projectMap.get(inboxSlug);
    let rOrd = inboxProj.renders.length;
    let wOrd = inboxProj.workflow.length;
    let aOrd = inboxProj.animations.length;

    for (const f of unmappedPlayable) {
      const baseSlug = slugifyFileName(f.name);
      const niceLabel = humanizeFileName(f.name);
      if (f.suggestedCat === 'renders') {
        rOrd++;
        toIngest.push({
          srcRel: f.rel,
          project: inboxSlug,
          cat: 'renders',
          slugName: `${String(rOrd).padStart(2, '0')}-${baseSlug}`,
          order: rOrd,
          label: niceLabel,
          labelTh: niceLabel
        });
      } else if (f.suggestedCat === 'workflow') {
        wOrd++;
        toIngest.push({
          srcRel: f.rel,
          project: inboxSlug,
          cat: 'workflow',
          slugName: `${String(wOrd).padStart(2, '0')}-${baseSlug}`,
          step: 1,
          stepLabel: 'Workflow Capture',
          order: wOrd,
          label: niceLabel,
          labelTh: niceLabel
        });
      } else if (f.suggestedCat === 'animations') {
        aOrd++;
        toIngest.push({
          srcRel: f.rel,
          project: inboxSlug,
          cat: 'animations',
          slugName: `${String(aOrd).padStart(2, '0')}-${baseSlug}`,
          motionGroup: 'vehicles-prototypes',
          order: aOrd,
          label: niceLabel,
          labelTh: niceLabel
        });
      }
    }
  }

  if (!toIngest.length) {
    fs.writeFileSync(path.join(DATA_DIR, 'drive-sync-report.json'), JSON.stringify(syncReport, null, 2), 'utf8');
    console.log('\n[UP TO DATE] All verified works from D:\\WorkingModelmage are already on the website!');
    if (unmappedPlayable.length) {
      console.log('Tip: Run with --auto-inbox (or add to VERIFIED_DRIVE_MANIFEST) to import the unmapped files listed above.');
    }
    return;
  }

  // Copy files & schedule media_helper.ps1 jobs
  const psJobs = [];
  const copiedMediaPaths = [];
  const itemBySrcRel = new Map();

  for (const entry of toIngest) {
    const srcFile = driveByRel.get(entry.srcRel.toLowerCase());
    if (!srcFile) continue;
    const proj = projectMap.get(entry.project);
    if (!proj) continue;

    const targetDir = path.join(OUT_PUBLIC, entry.cat, entry.project);
    const thumbDir = path.join(targetDir, 'thumbs');
    ensureDir(targetDir);
    ensureDir(thumbDir);

    const outFileName = `${entry.slugName}${srcFile.ext}`;
    const dstPath = path.join(targetDir, outFileName);
    const relWebSrc = `./public/assets/${entry.cat}/${entry.project}/${outFileName}`;

    // READ-ONLY copy from D:\WorkingModelmage -> public/assets/...
    fs.copyFileSync(srcFile.full, dstPath);
    copiedMediaPaths.push(dstPath);

    if (entry.cat === 'renders' || entry.cat === 'workflow') {
      const thumbFileName = `${entry.slugName}-thumb.jpg`;
      const thumbPath = path.join(thumbDir, thumbFileName);
      const relWebThumb = `./public/assets/${entry.cat}/${entry.project}/thumbs/${thumbFileName}`;

      psJobs.push({ id: entry.srcRel, kind: 'image', src: dstPath, thumbOut: thumbPath });
      copiedMediaPaths.push(thumbPath);

      const item = {
        id: `${entry.project}-${entry.cat}-${entry.slugName}`,
        project: entry.project,
        order: entry.order || 99,
        label: entry.label,
        labelTh: entry.labelTh || entry.label,
        originalFile: entry.srcRel,
        src: relWebSrc,
        thumb: relWebThumb,
        lqip: '',
        width: 1920,
        height: 1080,
        sizeKB: +(srcFile.size / 1024).toFixed(1),
        alt: `${proj.title} — ${entry.label}`,
        webp: false
      };

      if (entry.cat === 'workflow') {
        item.step = entry.step || 1;
        item.stepLabel = entry.stepLabel || 'Workflow Breakdown';
        item.isGif = srcFile.ext === '.gif';
        proj.workflow.push(item);
      } else {
        proj.renders.push(item);
      }
      itemBySrcRel.set(entry.srcRel.toLowerCase(), item);
    } else if (entry.cat === 'animations') {
      const posterFileName = `${entry.slugName}-poster.jpg`;
      const posterPath = path.join(thumbDir, posterFileName);
      const thumbPath = path.join(thumbDir, `${entry.slugName}-thumb.jpg`);
      const relWebPoster = `./public/assets/animations/${entry.project}/thumbs/${posterFileName}`;
      const relWebThumb = `./public/assets/animations/${entry.project}/thumbs/${entry.slugName}-thumb.jpg`;

      const mp4Meta = parseMp4Buffer(fs.readFileSync(dstPath));
      psJobs.push({ id: entry.srcRel, kind: 'videoPoster', src: dstPath, posterOut: posterPath, thumbOut: thumbPath });
      copiedMediaPaths.push(posterPath, thumbPath);

      const animItem = {
        id: `${entry.project}-anim-${entry.slugName}`,
        order: entry.order !== undefined ? entry.order : 99,
        project: entry.project,
        group: entry.motionGroup || 'vehicles-prototypes',
        label: entry.label,
        labelTh: entry.labelTh || entry.label,
        originalFile: entry.srcRel,
        src: relWebSrc,
        poster: relWebPoster,
        thumb: relWebThumb,
        posterLqip: '',
        durationSec: mp4Meta.durationSec || 0,
        width: mp4Meta.width || 1920,
        height: mp4Meta.height || 1080,
        sizeMB: srcFile.sizeMB,
        alt: `${proj.title} animation — ${entry.label}`,
        webp: false
      };
      proj.animations.push(animItem);
      itemBySrcRel.set(entry.srcRel.toLowerCase(), animItem);

      // Register in motionGroupDefs
      const targetGroup = (data.motionGroupDefs || []).find(g => g.id === animItem.group);
      if (targetGroup && !targetGroup.clipIds.includes(animItem.id)) {
        if (entry.order === 0) targetGroup.clipIds.unshift(animItem.id);
        else targetGroup.clipIds.push(animItem.id);
      }
    }
  }

  // Batch run PowerShell media_helper.ps1 for dimensions, 800px thumbs, MP4 posters, and LQIP
  const jobsFile = path.join(DATA_DIR, '_drive_sync_jobs.json');
  fs.writeFileSync(jobsFile, JSON.stringify(psJobs, null, 2), 'utf8');
  console.log(`\nProcessing ${psJobs.length} new media items (thumbs, posters, dimensions, LQIP)...`);

  execFileSync('powershell', ['-NoProfile', '-STA', '-ExecutionPolicy', 'Bypass', '-File', HELPER_PS1, '-JobsJsonPath', jobsFile], {
    stdio: 'inherit'
  });

  const psOutRaw = fs.readFileSync(jobsFile + '.out.json', 'utf8').replace(/^\uFEFF/, '');
  const psResults = new Map(JSON.parse(psOutRaw).map(r => [r.id.toLowerCase(), r]));
  fs.unlinkSync(jobsFile);
  fs.unlinkSync(jobsFile + '.out.json');

  // Hydrate dimensions & LQIP
  for (const [relLow, item] of itemBySrcRel.entries()) {
    const res = psResults.get(relLow);
    if (!res || !res.ok) continue;
    if (res.width > 0 && res.height > 0 && item.durationSec === undefined) {
      item.width = res.width;
      item.height = res.height;
    }
    if (item.durationSec !== undefined) {
      item.posterLqip = res.lqip || '';
    } else {
      item.lqip = res.lqip || '';
    }
  }

  // Mirror newly generated media assets into Portfolio_Patanawan/public/assets/
  let mirroredCount = 0;
  for (const absPath of copiedMediaPaths) {
    if (fs.existsSync(absPath)) {
      mirrorFileToSubfolder(absPath);
      mirroredCount++;
    }
  }
  console.log(`Mirrored ${mirroredCount} new media files to Portfolio_Patanawan/public/assets/`);

  // Wire up new camera-matched Before/After Sliders (put newest at top of beforeAfterOrder!)
  const newBaOrderIds = [];
  for (const spec of NEW_BEFORE_AFTER_SPECS) {
    const proj = projectMap.get(spec.project);
    if (!proj) continue;
    if ((proj.beforeAfter || []).some(b => b.id === spec.id)) continue;

    const findByRel = (rel) => {
      const low = rel.toLowerCase();
      return [...(proj.renders || []), ...(proj.workflow || [])].find(x => (x.originalFile || '').toLowerCase() === low);
    };
    const beforeAsset = findByRel(spec.beforeRel);
    const afterAsset = findByRel(spec.afterRel);
    if (!beforeAsset || !afterAsset) continue;

    const pairObj = {
      id: spec.id,
      project: spec.project,
      title: spec.title,
      titleTh: spec.titleTh,
      beforeLabel: spec.beforeLabel,
      afterLabel: spec.afterLabel,
      beforeSrc: beforeAsset.src,
      beforeThumb: beforeAsset.thumb,
      beforeLqip: beforeAsset.lqip,
      afterSrc: afterAsset.src,
      afterThumb: afterAsset.thumb,
      afterLqip: afterAsset.lqip,
      width: afterAsset.width,
      height: afterAsset.height,
      webp: false
    };
    proj.beforeAfter.push(pairObj);
    newBaOrderIds.push(spec.id);
  }

  if (newBaOrderIds.length) {
    data.beforeAfterOrder = [...newBaOrderIds, ...(data.beforeAfterOrder || []).filter(id => !newBaOrderIds.includes(id))];
  }

  // Sort items & assign covers for newly touched projects
  for (const proj of data.projects) {
    if (proj.renders) proj.renders.sort((a, b) => a.order - b.order);
    if (proj.workflow) proj.workflow.sort((a, b) => (a.step - b.step) || (a.order - b.order));
    if (proj.animations) proj.animations.sort((a, b) => a.order - b.order);
    if (!proj.cover) {
      const c = (proj.renders && proj.renders[0]) || (proj.workflow && proj.workflow[0]) || null;
      if (c) {
        proj.cover = {
          src: c.src,
          thumb: c.thumb,
          lqip: c.lqip || '',
          width: c.width,
          height: c.height,
          alt: c.alt,
          webp: c.webp
        };
      }
    }
  }

  // Update motion group title cleanly when KonAung turntable is included
  const vpGroup = (data.motionGroupDefs || []).find(g => g.id === 'vehicles-prototypes');
  if (vpGroup && vpGroup.clipIds.includes('arctic-mountaineer-konaung-anim-konaung-360-toon-turntable')) {
    vpGroup.title = 'Turntables, Character Showcases & Game Prototypes';
    vpGroup.titleTh = `เทิร์นเทเบิลตัวละคร ยานพาหนะ เกมเรือใบ และทดสอบริก (${vpGroup.clipIds.length} คลิป)`;
    vpGroup.desc = 'KonAung 360 toon turntable, graffiti submarine turnarounds, dusk ocean sailing prototype, and rig exercises.';
  }

  // Recalculate authoritative counts
  const counts = {
    projects: data.projects.length,
    renders: data.projects.reduce((s, p) => s + (p.renders ? p.renders.length : 0), 0),
    workflow: data.projects.reduce((s, p) => s + (p.workflow ? p.workflow.length : 0), 0),
    beforeAfterSliders: data.projects.reduce((s, p) => s + (p.beforeAfter ? p.beforeAfter.length : 0), 0),
    animations: data.projects.reduce((s, p) => s + (p.animations ? p.animations.length : 0), 0),
    motionGroups: (data.motionGroupDefs || []).length,
    unsortedItems: (data.report && data.report.counts ? data.report.counts.unsortedItems : 18) + unsupportedNew.length,
    skippedDuplicateFiles: (data.report && data.report.counts ? data.report.counts.skippedDuplicateFiles : 3),
    skippedFrameDumpPngs: Object.values(frameDumps).reduce((a, b) => a + b, 0)
  };
  data.report = data.report || {};
  data.report.counts = counts;

  // Persist deduplicated projects.js + projects.json + drive-sync-report.json
  fs.writeFileSync(path.join(DATA_DIR, 'projects.json'), JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(DATA_DIR, 'projects.js'), 'window.PORTFOLIO_DATA=' + JSON.stringify(data) + ';\n', 'utf8');

  syncReport.importedNow = toIngest.map(x => ({ srcRel: x.srcRel, project: x.project, cat: x.cat }));
  syncReport.newCounts = counts;
  fs.writeFileSync(path.join(DATA_DIR, 'drive-sync-report.json'), JSON.stringify(syncReport, null, 2), 'utf8');

  // Sync HTML + app.js counters, rebuild minified assets, and sync Portfolio_Patanawan/
  syncPortfolioCounters(counts);
  console.log('\nRebuilding minified CSS/JS bundles via tools/build_min.js...');
  execFileSync(process.execPath, [path.join(WORKSPACE, 'tools', 'build_min.js')], { cwd: WORKSPACE, stdio: 'inherit' });

  console.log('\nSyncing root code & data -> Portfolio_Patanawan/ via tools/sync_subfolder.js...');
  execFileSync(process.execPath, [path.join(WORKSPACE, 'tools', 'sync_subfolder.js')], { cwd: WORKSPACE, stdio: 'inherit' });

  console.log('\n=== DRIVE SYNC COMPLETE ===');
  console.log(JSON.stringify(counts, null, 2));
}

run();
