import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { DEFAULT_HOME_SECTIONS } from './defaultContent';
import { DEFAULT_PROPERTIES } from './defaultProperties';

export interface SeedResult {
  created: number;
  skipped: string[];
}

async function isCollectionEmpty(name: string): Promise<boolean> {
  const snap = await getDocs(query(collection(db, name), limit(1)));
  return snap.empty;
}

export async function seedStarterData(
  onProgress?: (msg: string) => void
): Promise<SeedResult> {
  let created = 0;
  const skipped: string[] = [];

  // 1. Categories
  if (await isCollectionEmpty('categories')) {
    onProgress?.('Seeding categories...');
    const categories = [
      { id: 'cat-building', name: 'Building Construction', slug: 'building-construction', type: 'project' },
      { id: 'cat-roads', name: 'Road Construction', slug: 'road-construction', type: 'project' },
      { id: 'cat-cabro', name: 'Cabro Paving', slug: 'cabro-paving', type: 'project' },
      { id: 'cat-civil', name: 'Civil Engineering', slug: 'civil-engineering', type: 'project' },
      { id: 'cat-gal-cabro', name: 'Cabro & Walkways', slug: 'cabro-walkways', type: 'gallery' },
      { id: 'cat-gal-buildings', name: 'Buildings', slug: 'buildings', type: 'gallery' },
      { id: 'cat-gal-roads', name: 'Roads & Asphalt', slug: 'roads-asphalt', type: 'gallery' },
      { id: 'cat-blog-guides', name: 'Construction Guides', slug: 'construction-guides', type: 'blog' },
      { id: 'cat-blog-market', name: 'Real Estate Insights', slug: 'real-estate-insights', type: 'blog' },
    ];
    for (const c of categories) {
      await setDoc(doc(db, 'categories', c.id), {
        name: c.name,
        slug: c.slug,
        type: c.type,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      created += 1;
    }
  } else {
    skipped.push('categories');
  }

  // 2. Services
  if (await isCollectionEmpty('services')) {
    onProgress?.('Seeding services...');
    const services = [
      {
        id: 'srv-building-construction',
        title: 'Building Construction',
        slug: 'building-construction',
        icon: 'Building2',
        short_description: 'Turnkey residential, townhouse, and commercial building construction engineered to lasting standards.',
        description: 'We manage every phase of building construction from excavation and structural framing through mechanical, electrical, plumbing, and high-grade interior finishes. Our engineers enforce strict QA/QC checkpoints at each stage.',
        features: ['Turnkey residential & commercial builds', 'Reinforced concrete framing', 'Architectural & interior finishing', 'Site supervision & QA/QC reporting'],
        benefits: ['Single accountable delivery partner', 'Transparent bills of quantities', 'Code-compliant structural integrity', 'On-schedule milestone tracking'],
        image_url: 'https://images.pexels.com/photos/38210393/pexels-photo-38210393.jpeg?auto=compress&cs=tinysrgb&w=1200',
        gallery_urls: [
          'https://images.pexels.com/photos/17410739/pexels-photo-17410739.jpeg?auto=compress&cs=tinysrgb&w=800',
          'https://images.pexels.com/photos/5335018/pexels-photo-5335018.jpeg?auto=compress&cs=tinysrgb&w=800',
          'https://images.pexels.com/photos/37499254/pexels-photo-37499254.jpeg?auto=compress&cs=tinysrgb&w=800',
        ],
        sort_order: 1,
      },
      {
        id: 'srv-road-construction',
        title: 'Road Construction',
        slug: 'road-construction',
        icon: 'Route',
        short_description: 'Durable tarmac, asphalt surfacing, grading, and estate access roads built for heavy traffic.',
        description: 'Our road engineering crews execute clearing, subgrade compaction, murram/gravel base layers, bitumen priming, and asphalt paving with owned rollers, pavers, and tipper trucks for rapid mobilization.',
        features: ['Earthworks & sub-base stabilization', 'Asphalt paving & surface dressing', 'Road marking & signage', 'Stormwater culverts & kerbs'],
        benefits: ['Owned plant & machinery fleet', 'Tested material compaction', 'Weather-resilient drainage design', 'Minimal traffic disruption'],
        image_url: 'https://images.pexels.com/photos/4390530/pexels-photo-4390530.jpeg?auto=compress&cs=tinysrgb&w=1200',
        gallery_urls: [
          'https://images.pexels.com/photos/17540913/pexels-photo-17540913.jpeg?auto=compress&cs=tinysrgb&w=800',
          'https://images.pexels.com/photos/11685816/pexels-photo-11685816.jpeg?auto=compress&cs=tinysrgb&w=800',
        ],
        sort_order: 2,
      },
      {
        id: 'srv-cabro-paving',
        title: 'Cabro Paving',
        slug: 'cabro-paving',
        icon: 'Grid3x3',
        short_description: 'Precision interlocking cabro block paving for driveways, courtyards, walkways, and parking yards.',
        description: 'We design and install heavy-duty and decorative cabro paving in herringbone, basket-weave, and custom geometric patterns with edge kerbing and proper drainage slopes.',
        features: ['60mm & 80mm interlocking blocks', 'Proper compacted sub-base prep', 'Decorative walkways & kerbstones', 'Commercial parking lot surfacing'],
        benefits: ['Long-life zero-mud surfaces', 'Easy sectional repair access', 'Boosts property curb appeal', 'Fast clean installation'],
        image_url: 'https://images.pexels.com/photos/4509089/pexels-photo-4509089.jpeg?auto=compress&cs=tinysrgb&w=1200',
        gallery_urls: [
          'https://images.pexels.com/photos/207204/pexels-photo-207204.jpeg?auto=compress&cs=tinysrgb&w=800',
          'https://images.pexels.com/photos/36713682/pexels-photo-36713682.jpeg?auto=compress&cs=tinysrgb&w=800',
        ],
        sort_order: 3,
      },
      {
        id: 'srv-civil-engineering',
        title: 'Civil Engineering',
        slug: 'civil-engineering',
        icon: 'HardHat',
        short_description: 'Excavation, retaining walls, structural works, and turnkey estate ground preparation.',
        description: 'From geotechnical coordination and bulk excavation to reinforced retaining walls and culverts, our civil engineers provide the ground-up foundation that makes complex developments possible.',
        features: ['Bulk excavation & site grading', 'Retaining walls & gabions', 'Structural concrete foundations', 'Geotechnical & drainage surveys'],
        benefits: ['Risk-mitigated site preparation', 'Engineered slope stability', 'Efficient equipment dispatch', 'Regulatory compliance'],
        image_url: 'https://images.pexels.com/photos/21033111/pexels-photo-21033111.jpeg?auto=compress&cs=tinysrgb&w=1200',
        gallery_urls: [
          'https://images.pexels.com/photos/27986721/pexels-photo-27986721.jpeg?auto=compress&cs=tinysrgb&w=800',
          'https://images.pexels.com/photos/14546539/pexels-photo-14546539.jpeg?auto=compress&cs=tinysrgb&w=800',
        ],
        sort_order: 4,
      },
      {
        id: 'srv-drainage-infrastructure',
        title: 'Drainage & Infrastructure',
        slug: 'drainage-infrastructure',
        icon: 'Droplets',
        short_description: 'Stormwater systems, sewer lines, water reticulation, and underground estate utilities.',
        description: 'We deliver complete underground infrastructure packages including concrete pipe culverts, manholes, storm channels, water storage tanks, and sewer line tie-ins.',
        features: ['Stormwater pipes & box culverts', 'Foul sewer reticulation', 'Water supply pipelines', 'Manholes & inspection chambers'],
        benefits: ['Flood-proof estate protection', 'Clean utility routing', 'Pressure-tested networks', 'Durable precast concrete materials'],
        image_url: 'https://images.pexels.com/photos/37627673/pexels-photo-37627673.jpeg?auto=compress&cs=tinysrgb&w=1200',
        gallery_urls: [
          'https://images.pexels.com/photos/17375718/pexels-photo-17375718.jpeg?auto=compress&cs=tinysrgb&w=800',
          'https://images.pexels.com/photos/14655917/pexels-photo-14655917.jpeg?auto=compress&cs=tinysrgb&w=800',
        ],
        sort_order: 5,
      },
      {
        id: 'srv-real-estate-development',
        title: 'Real Estate Development',
        slug: 'real-estate-development',
        icon: 'Home',
        short_description: 'Design, construction, and sales of gated residential villas, townhouses, and apartments.',
        description: 'Our in-house real estate arm builds move-in-ready homes featuring cabro-paved compounds, landscaped gardens, borehole water backup, and modern architectural layouts.',
        features: ['Master-planned gated communities', 'Modern villa & townhouse designs', 'Landscaped compounds & security', 'Direct sales & buyer handover'],
        benefits: ['Built directly by our engineers', 'Quality warranty assurance', 'Strong capital appreciation', 'Turnkey ready-to-live finishes'],
        image_url: 'https://images.pexels.com/photos/8134821/pexels-photo-8134821.jpeg?auto=compress&cs=tinysrgb&w=1200',
        gallery_urls: [
          'https://images.pexels.com/photos/7031594/pexels-photo-7031594.jpeg?auto=compress&cs=tinysrgb&w=800',
          'https://images.pexels.com/photos/8082328/pexels-photo-8082328.jpeg?auto=compress&cs=tinysrgb&w=800',
        ],
        sort_order: 6,
      },
    ];
    for (const s of services) {
      await setDoc(doc(db, 'services', s.id), {
        ...s,
        published: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      created += 1;
    }
  } else {
    skipped.push('services');
  }

  // 3. Projects (+ subcollection images & milestones)
  if (await isCollectionEmpty('projects')) {
    onProgress?.('Seeding projects...');
    const projects = [
      {
        id: 'proj-karen-meadows-estates',
        title: 'Karen Meadows Gated Residences',
        slug: 'karen-meadows-gated-residences',
        category_id: 'cat-building',
        category_name: 'Building Construction',
        category_slug: 'building-construction',
        client: 'Meadows Development Group',
        location: 'Karen, Nairobi',
        budget: 'KSh 185M',
        start_date: '2024-03-01',
        completion_date: '2025-11-15',
        status: 'completed',
        progress: 100,
        description: 'A flagship development of 12 contemporary five-bedroom villas featuring reinforced concrete frames, stone-clad facades, cabro-paved internal roads, perimeter electric fencing, and dedicated rainwater harvesting systems.',
        technologies: ['Reinforced Concrete', 'Solar Water Heating', 'Cabro 60mm Paving', 'Smart Security'],
        cover_image: 'https://images.pexels.com/photos/7031594/pexels-photo-7031594.jpeg?auto=compress&cs=tinysrgb&w=1200',
        featured: true,
        sort_order: 1,
        images: [
          { id: 'img-1', url: 'https://images.pexels.com/photos/17410739/pexels-photo-17410739.jpeg?auto=compress&cs=tinysrgb&w=1000', caption: 'Foundation stage', is_before: true, is_after: false, sort_order: 1 },
          { id: 'img-2', url: 'https://images.pexels.com/photos/7031594/pexels-photo-7031594.jpeg?auto=compress&cs=tinysrgb&w=1000', caption: 'Completed villa facade', is_before: false, is_after: true, sort_order: 2 },
        ],
        milestones: [
          { id: 'ms-1', title: 'Site Clearing & Foundations', description: 'Bulk excavation and reinforced strip foundations.', target_date: '2024-06-01', completed: true, completed_date: '2024-05-28', sort_order: 1 },
          { id: 'ms-2', title: 'Superstructure & Roofing', description: 'Masonry walling, floor slabs, and truss installation.', target_date: '2025-02-01', completed: true, completed_date: '2025-01-24', sort_order: 2 },
          { id: 'ms-3', title: 'Cabro Paving & Handover', description: 'Driveways, landscaping, and final client walkthrough.', target_date: '2025-11-15', completed: true, completed_date: '2025-11-12', sort_order: 3 },
        ],
      },
      {
        id: 'proj-ruiru-bypass-access',
        title: 'Ruiru Industrial Park Access Road',
        slug: 'ruiru-industrial-park-access-road',
        category_id: 'cat-roads',
        category_name: 'Road Construction',
        category_slug: 'road-construction',
        client: 'Kiambu Logistics Hub',
        location: 'Ruiru, Kiambu',
        budget: 'KSh 92M',
        start_date: '2025-04-10',
        completion_date: '2026-08-30',
        status: 'ongoing',
        progress: 68,
        description: 'Upgrading a 4.2 km heavy-duty logistics corridor with stabilized gravel sub-base, asphalt concrete wearing course, reinforced roadside drainage channels, and solar street lighting.',
        technologies: ['Hot-Mix Asphalt', 'Vibratory Compaction', 'Box Culverts', 'Solar Lighting'],
        cover_image: 'https://images.pexels.com/photos/4390530/pexels-photo-4390530.jpeg?auto=compress&cs=tinysrgb&w=1200',
        featured: true,
        sort_order: 2,
        images: [
          { id: 'img-1', url: 'https://images.pexels.com/photos/17605960/pexels-photo-17605960.jpeg?auto=compress&cs=tinysrgb&w=1000', caption: 'Initial grading work', is_before: true, is_after: false, sort_order: 1 },
          { id: 'img-2', url: 'https://images.pexels.com/photos/11685816/pexels-photo-11685816.jpeg?auto=compress&cs=tinysrgb&w=1000', caption: 'Asphalt compaction underway', is_before: false, is_after: true, sort_order: 2 },
        ],
        milestones: [
          { id: 'ms-1', title: 'Subgrade Preparation', description: 'Clearing, cutting, and compaction along full 4.2km stretch.', target_date: '2025-07-15', completed: true, completed_date: '2025-07-10', sort_order: 1 },
          { id: 'ms-2', title: 'Stormwater Culverts', description: 'Precast concrete pipes and side drain lining.', target_date: '2025-12-20', completed: true, completed_date: '2025-12-18', sort_order: 2 },
          { id: 'ms-3', title: 'Asphalt Surfacing & Markings', description: 'Wearing course laydown and thermoplastic road marking.', target_date: '2026-08-30', completed: false, completed_date: '', sort_order: 3 },
        ],
      },
      {
        id: 'proj-kilimani-cabro-court',
        title: 'Kilimani Commercial Court Paving',
        slug: 'kilimani-commercial-court-paving',
        category_id: 'cat-cabro',
        category_name: 'Cabro Paving',
        category_slug: 'cabro-paving',
        client: 'Lenox Plaza Properties',
        location: 'Kilimani, Nairobi',
        budget: 'KSh 18.5M',
        start_date: '2025-01-15',
        completion_date: '2025-04-30',
        status: 'completed',
        progress: 100,
        description: 'Full 3,400 m² commercial courtyard resurfacing using 80mm heavy-duty interlocking cabro blocks, recessed stormwater catch basins, wheelchair ramps, and manicured planter beds.',
        technologies: ['80mm Heavy-Duty Cabro', 'Precast Kerbstones', 'Storm Catch Basins'],
        cover_image: 'https://images.pexels.com/photos/4509089/pexels-photo-4509089.jpeg?auto=compress&cs=tinysrgb&w=1200',
        featured: false,
        sort_order: 3,
        images: [
          { id: 'img-1', url: 'https://images.pexels.com/photos/207204/pexels-photo-207204.jpeg?auto=compress&cs=tinysrgb&w=1000', caption: 'Completed interlocking pattern', is_before: false, is_after: false, sort_order: 1 },
        ],
        milestones: [
          { id: 'ms-1', title: 'Sub-base & Edge Restraints', description: 'Compaction and concrete kerb edging.', target_date: '2025-02-28', completed: true, completed_date: '2025-02-25', sort_order: 1 },
          { id: 'ms-2', title: 'Block Laying & Vibrating', description: 'Herringbone installation and sand joint sealing.', target_date: '2025-04-30', completed: true, completed_date: '2025-04-26', sort_order: 2 },
        ],
      },
      {
        id: 'proj-syokimau-stormwater',
        title: 'Syokimau Estate Drainage Upgrade',
        slug: 'syokimau-estate-drainage-upgrade',
        category_id: 'cat-civil',
        category_name: 'Civil Engineering',
        category_slug: 'civil-engineering',
        client: 'Greenview Residents Association',
        location: 'Syokimau, Machakos',
        budget: 'KSh 34M',
        start_date: '2026-02-01',
        completion_date: '2026-10-31',
        status: 'upcoming',
        progress: 10,
        description: 'Comprehensive stormwater management and reinforced concrete pipe network designed to eliminate seasonal flooding across 45 residential plots.',
        technologies: ['Precast Concrete Pipes', 'Inspection Manholes', 'Outfall Stabilization'],
        cover_image: 'https://images.pexels.com/photos/37627673/pexels-photo-37627673.jpeg?auto=compress&cs=tinysrgb&w=1200',
        featured: false,
        sort_order: 4,
        images: [],
        milestones: [
          { id: 'ms-1', title: 'Hydrological Survey & Design', description: 'Catchment mapping and pipe invert calculations.', target_date: '2026-03-15', completed: true, completed_date: '2026-03-10', sort_order: 1 },
          { id: 'ms-2', title: 'Trenching & Pipe Installation', description: 'Main trunk drain laying and manhole chambers.', target_date: '2026-08-15', completed: false, completed_date: '', sort_order: 2 },
        ],
      },
    ];

    for (const p of projects) {
      const { images, milestones, id, ...projectData } = p;
      await setDoc(doc(db, 'projects', id), {
        ...projectData,
        published: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      created += 1;

      for (const img of images) {
        await setDoc(doc(db, 'projects', id, 'images', img.id), {
          project_id: id,
          url: img.url,
          caption: img.caption,
          is_before: img.is_before,
          is_after: img.is_after,
          sort_order: img.sort_order,
          createdAt: serverTimestamp(),
        });
      }
      for (const ms of milestones) {
        await setDoc(doc(db, 'projects', id, 'milestones', ms.id), {
          project_id: id,
          title: ms.title,
          description: ms.description,
          target_date: ms.target_date,
          completed: ms.completed,
          completed_date: ms.completed_date,
          sort_order: ms.sort_order,
          createdAt: serverTimestamp(),
        });
      }
    }
  } else {
    skipped.push('projects');
  }

  // 4. Agents
  let defaultAgentId = '';
  if (await isCollectionEmpty('agents')) {
    onProgress?.('Seeding agents...');
    const agents = [
      {
        id: 'agent-grace-mwangi',
        name: 'Grace Mwangi',
        slug: 'grace-mwangi',
        title: 'Senior Property Advisor',
        photo_url: 'https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&w=600',
        phone: '+254 712 345 678',
        email: 'grace@lenora-example.co.ke',
        whatsapp: '254712345678',
        bio: 'Specializing in family villas and gated residential estates across Karen, Lavington, and Runda with over 8 years guiding buyers from viewing to title handover.',
        sort_order: 1,
      },
      {
        id: 'agent-daniel-otieno',
        name: 'Daniel Otieno',
        slug: 'daniel-otieno',
        title: 'Commercial & Investment Sales Lead',
        photo_url: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=600',
        phone: '+254 722 987 654',
        email: 'daniel@lenora-example.co.ke',
        whatsapp: '254722987654',
        bio: 'Helping investors acquire high-yield apartments, townhouses, and serviced plots across Nairobi and the greater metropolitan corridor.',
        sort_order: 2,
      },
    ];
    for (const a of agents) {
      await setDoc(doc(db, 'agents', a.id), {
        ...a,
        published: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      created += 1;
    }
    defaultAgentId = 'agent-grace-mwangi';
  } else {
    skipped.push('agents');
  }

  // 5. Properties (+ images subcollection)
  if (await isCollectionEmpty('properties')) {
    onProgress?.('Seeding properties...');
    for (const p of DEFAULT_PROPERTIES) {
      const { gallery, id, ...propData } = p;
      await setDoc(doc(db, 'properties', id), {
        ...propData,
        agent_id: defaultAgentId
          ? p.sort_order % 2 === 0
            ? 'agent-daniel-otieno'
            : defaultAgentId
          : '',
        published: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      created += 1;

      for (const img of gallery) {
        await setDoc(doc(db, 'properties', id, 'images', img.id), {
          property_id: id,
          url: img.url,
          caption: img.caption,
          sort_order: img.sort_order,
          createdAt: serverTimestamp(),
        });
      }
    }
  } else {
    skipped.push('properties');
  }

  // 6. Gallery items
  if (await isCollectionEmpty('gallery_items')) {
    onProgress?.('Seeding gallery...');
    const gallery = [
      { id: 'gal-1', title: 'Herringbone Cabro Driveway', image_url: 'https://images.pexels.com/photos/207204/pexels-photo-207204.jpeg?auto=compress&cs=tinysrgb&w=1000', category: 'Cabro & Walkways', category_id: 'cat-gal-cabro', sort_order: 1 },
      { id: 'gal-2', title: 'Hedged Garden Walkway', image_url: 'https://images.pexels.com/photos/36713682/pexels-photo-36713682.jpeg?auto=compress&cs=tinysrgb&w=1000', category: 'Cabro & Walkways', category_id: 'cat-gal-cabro', sort_order: 2 },
      { id: 'gal-3', title: 'Residential Superstructure Build', image_url: 'https://images.pexels.com/photos/38210393/pexels-photo-38210393.jpeg?auto=compress&cs=tinysrgb&w=1000', category: 'Buildings', category_id: 'cat-gal-buildings', sort_order: 3 },
      { id: 'gal-4', title: 'Luxury Villa Handover', image_url: 'https://images.pexels.com/photos/8134821/pexels-photo-8134821.jpeg?auto=compress&cs=tinysrgb&w=1000', category: 'Buildings', category_id: 'cat-gal-buildings', sort_order: 4 },
      { id: 'gal-5', title: 'Highway Asphalt Compaction', image_url: 'https://images.pexels.com/photos/4390530/pexels-photo-4390530.jpeg?auto=compress&cs=tinysrgb&w=1000', category: 'Roads & Asphalt', category_id: 'cat-gal-roads', sort_order: 5 },
      { id: 'gal-6', title: 'Estate Road Roller Pass', image_url: 'https://images.pexels.com/photos/11685816/pexels-photo-11685816.jpeg?auto=compress&cs=tinysrgb&w=1000', category: 'Roads & Asphalt', category_id: 'cat-gal-roads', sort_order: 6 },
    ];
    for (const g of gallery) {
      await setDoc(doc(db, 'gallery_items', g.id), {
        ...g,
        published: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      created += 1;
    }
  } else {
    skipped.push('gallery_items');
  }

  // 7. Blog posts
  if (await isCollectionEmpty('blog_posts')) {
    onProgress?.('Seeding blog posts...');
    const posts = [
      {
        id: 'blog-cabro-thickness-guide',
        title: 'Choosing Between 60mm and 80mm Cabro Paving Blocks',
        slug: 'choosing-between-60mm-and-80mm-cabro-paving-blocks',
        excerpt: 'Understanding load ratings, base preparation, and drainage ensures your driveway or commercial yard lasts decades without sinking.',
        content: 'When specifying interlocking concrete paving blocks, thickness is only half the story. The underlying compacted sub-base and edge restraint do most of the structural load distribution.\nFor residential driveways and pedestrian walkways carrying light vehicles, 60mm blocks installed over a well-graded murram and quarry-dust bed provide reliable performance and attractive finish patterns.\nFor logistics yards, apartment access lanes, and delivery bays that see heavy trucks, 80mm blocks laid in a herringbone pattern significantly resist lateral creep and rutting under braking and turning loads.\nWhichever thickness you choose, insist on adequate cross-fall slope, recessed kerbs, and stormwater catch basins so water never pools beneath the sand bedding layer.',
        cover_image: 'https://images.pexels.com/photos/4509089/pexels-photo-4509089.jpeg?auto=compress&cs=tinysrgb&w=1200',
        author: 'James Okello',
        category_id: 'cat-blog-guides',
        category_name: 'Construction Guides',
        tags: ['Cabro', 'Driveways', 'Engineering'],
        published: true,
        published_at: '2026-02-12',
      },
      {
        id: 'blog-gated-home-checklist',
        title: '5 Engineering Checks Before Buying a Newly Built Home',
        slug: '5-engineering-checks-before-buying-a-newly-built-home',
        excerpt: 'Look past interior finishes to inspect drainage, water backup, structural quality, and compound paving before you commit.',
        content: 'Fresh paint and modern cabinetry catch the eye, but long-term homeowner satisfaction depends on what sits beneath and behind the finishes.\nFirst, inspect compound drainage during or after rainfall — water should flow cleanly away from foundations toward lined channels or catch basins.\nSecond, verify water resilience: ask about borehole connectivity, overhead storage capacity, and solar water heating.\nThird, check the quality of external works such as cabro block alignment, perimeter wall coping, and driveway grading.\nFourth, review electrical distribution panels, earthing, and standby generator changeover readiness.\nFinally, request handover documentation covering structural approvals, appliance warranties, and as-built utility layouts.',
        cover_image: 'https://images.pexels.com/photos/7031600/pexels-photo-7031600.jpeg?auto=compress&cs=tinysrgb&w=1200',
        author: 'Grace Mwangi',
        category_id: 'cat-blog-market',
        category_name: 'Real Estate Insights',
        tags: ['Real Estate', 'Home Buying', 'Quality'],
        published: true,
        published_at: '2026-03-04',
      },
    ];
    for (const post of posts) {
      await setDoc(doc(db, 'blog_posts', post.id), {
        ...post,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      created += 1;
    }
  } else {
    skipped.push('blog_posts');
  }

  // 8. Testimonials
  if (await isCollectionEmpty('testimonials')) {
    onProgress?.('Seeding testimonials...');
    const testimonials = [
      {
        id: 'test-1',
        client_name: 'Samuel Kariuki',
        company: 'Meadows Development Group',
        role: 'Project Director',
        photo_url: '',
        rating: 5,
        testimonial: 'Lenora delivered all twelve villas along with internal cabro roads and stormwater drains on schedule. Their site engineering discipline and transparent reporting stood out from day one.',
        sort_order: 1,
      },
      {
        id: 'test-2',
        client_name: 'Amina Hassan',
        company: 'Homeowner, Karen',
        role: 'Client',
        photo_url: '',
        rating: 5,
        testimonial: 'From our first property tour to receiving the keys, the team was honest, responsive, and thorough. The finish quality and landscaped compound exceeded our expectations.',
        sort_order: 2,
      },
      {
        id: 'test-3',
        client_name: 'Peter Njoroge',
        company: 'Lenox Plaza Properties',
        role: 'Managing Partner',
        photo_url: '',
        rating: 5,
        testimonial: 'Our commercial parking court handles heavy traffic every day and still looks immaculate after over a year. Zero pooling during the rainy season thanks to proper grading.',
        sort_order: 3,
      },
    ];
    for (const t of testimonials) {
      await setDoc(doc(db, 'testimonials', t.id), {
        ...t,
        published: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      created += 1;
    }
  } else {
    skipped.push('testimonials');
  }

  // 9. Team members
  if (await isCollectionEmpty('team_members')) {
    onProgress?.('Seeding team...');
    const team = [
      {
        id: 'team-james-okello',
        name: 'James Okello',
        role: 'Founder & Managing Director',
        bio: 'Civil engineer with 15+ years delivering highway, drainage, and residential infrastructure projects across East Africa.',
        photo_url: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=600',
        linkedin_url: '',
        email: '',
        phone: '',
        sort_order: 1,
      },
      {
        id: 'team-esther-wanjiku',
        name: 'Esther Wanjiku',
        role: 'Head of Engineering & QA/QC',
        bio: 'Leads structural coordination, laboratory material testing, and site quality audits across all active construction crews.',
        photo_url: 'https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&w=600',
        linkedin_url: '',
        email: '',
        phone: '',
        sort_order: 2,
      },
      {
        id: 'team-david-mutua',
        name: 'David Mutua',
        role: 'Fleet & Operations Manager',
        bio: 'Oversees mobilization of earthmoving machinery, road rollers, paving crews, and site health and safety protocols.',
        photo_url: 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=600',
        linkedin_url: '',
        email: '',
        phone: '',
        sort_order: 3,
      },
    ];
    for (const m of team) {
      await setDoc(doc(db, 'team_members', m.id), {
        ...m,
        published: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      created += 1;
    }
  } else {
    skipped.push('team_members');
  }

  // 10. Careers
  if (await isCollectionEmpty('careers')) {
    onProgress?.('Seeding careers...');
    const careers = [
      {
        id: 'career-site-engineer',
        position: 'Senior Site Civil Engineer',
        slug: 'senior-site-civil-engineer',
        department: 'Engineering',
        location: 'Nairobi & Environs',
        type: 'Full-time',
        experience: '5+ years',
        salary: 'Competitive',
        description: 'Lead day-to-day technical execution, quality inspections, subcontractor coordination, and weekly progress reporting across road and building sites.',
        requirements: ['Degree in Civil Engineering', '5+ years supervising building or road works', 'Proficiency in AutoCAD and MS Project', 'Strong site safety leadership'],
      },
      {
        id: 'career-quantity-surveyor',
        position: 'Quantity Surveyor',
        slug: 'quantity-surveyor',
        department: 'Commercial',
        location: 'Nairobi',
        type: 'Full-time',
        experience: '3+ years',
        salary: 'Competitive',
        description: 'Prepare accurate bills of quantities, tender estimates, interim payment valuations, and cost control forecasts for construction projects.',
        requirements: ['Degree in Quantity Surveying', 'Experience with civil and residential BOQs', 'Strong spreadsheet and contract skills'],
      },
    ];
    for (const c of careers) {
      await setDoc(doc(db, 'careers', c.id), {
        ...c,
        published: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      created += 1;
    }
  } else {
    skipped.push('careers');
  }

  // 11. FAQs
  if (await isCollectionEmpty('faq_entries')) {
    onProgress?.('Seeding FAQs...');
    const faqs = [
      {
        id: 'faq-1',
        question: 'How long does it take to receive a construction or paving quote?',
        answer: 'Once you submit your project details and location, our estimating team typically responds with a preliminary proposal within 3 to 5 business days. Complex civil works may include a site visit first.',
        category: 'Quotes',
        sort_order: 1,
      },
      {
        id: 'faq-2',
        question: 'Do you supply both materials and labor for cabro paving and roads?',
        answer: 'Yes. We provide complete turnkey delivery including excavation, sub-base compaction, edge kerbs, interlocking cabro blocks or asphalt surfacing, and stormwater drainage.',
        category: 'Services',
        sort_order: 2,
      },
      {
        id: 'faq-3',
        question: 'Can I schedule an in-person viewing for your listed properties?',
        answer: 'Absolutely. Open any property listing and use the Schedule a Viewing form or WhatsApp button to book a private guided tour with our sales advisor.',
        category: 'Properties',
        sort_order: 3,
      },
      {
        id: 'faq-4',
        question: 'Which areas do you serve?',
        answer: 'We are headquartered in Nairobi and actively execute projects across Kiambu, Machakos, Kajiado, and major towns throughout Kenya and East Africa.',
        category: 'General',
        sort_order: 4,
      },
    ];
    for (const f of faqs) {
      await setDoc(doc(db, 'faq_entries', f.id), {
        ...f,
        published: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      created += 1;
    }
  } else {
    skipped.push('faq_entries');
  }

  // 12. Home sections
  if (await isCollectionEmpty('home_sections')) {
    onProgress?.('Seeding homepage sections...');
    for (const sec of DEFAULT_HOME_SECTIONS) {
      await setDoc(doc(db, 'home_sections', sec.section_key), {
        section_key: sec.section_key,
        eyebrow: sec.eyebrow,
        title: sec.title,
        subtitle: sec.subtitle,
        icon: sec.icon || 'Building2',
        link: sec.link,
        link_label: sec.link_label,
        images: sec.images,
        sort_order: sec.sort_order,
        updatedAt: serverTimestamp(),
      });
      created += 1;
    }
  } else {
    skipped.push('home_sections');
  }

  if (created > 0 && auth.currentUser?.email) {
    await addDoc(collection(db, 'activity_log'), {
      user_email: auth.currentUser.email,
      user_uid: auth.currentUser.uid,
      action: 'seed',
      entity_type: 'starter_data',
      entity_title: `Loaded ${created} sample records`,
      createdAt: serverTimestamp(),
    }).catch(() => {});
  }

  return { created, skipped };
}
