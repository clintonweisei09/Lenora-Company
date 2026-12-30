import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db, emailToId, handleFirestoreError, OperationType, toIsoString } from './firebase';
import { DEFAULT_HOME_SECTIONS } from './defaultContent';
import completedTarmacRoadImg from '@/assets/images/completed_tarmac_road_1798620423353.jpg';
import { DEFAULT_PROPERTIES, getDefaultPropertyList } from './defaultProperties';
import { cleanDigits, cleanString, cleanUrl, isValidEmail } from './validation';
import type {
  Agent,
  BlogPost,
  Career,
  Category,
  FaqEntry,
  GalleryItem,
  HomeSection,
  Project,
  ProjectImage,
  ProjectMilestone,
  Property,
  PropertyImage,
  Service,
  TeamMember,
  Testimonial,
} from '@/types';

function sortByOrder<T extends { sort_order?: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
}

export async function getHomeSections(): Promise<HomeSection[]> {
  const path = 'home_sections';
  try {
    const snap = await getDocs(query(collection(db, path), limit(20)));
    if (snap.empty) return DEFAULT_HOME_SECTIONS;
    const map = new Map<string, HomeSection>();
    DEFAULT_HOME_SECTIONS.forEach((s) => map.set(s.section_key, s));
    snap.docs.forEach((d) => {
      const data = d.data() as Omit<HomeSection, 'id'>;
      const key = data.section_key || d.id;
      const fallback = map.get(key);
      const rawImages = (Array.isArray(data.images) && data.images.length > 0 ? data.images : fallback?.images || []).map(
        (img) => (img.url.includes('pexels-photo-2309171') ? { ...img, url: completedTarmacRoadImg } : img)
      );
      let mergedImages = rawImages;
      if (key !== 'real-estate' && fallback?.images && rawImages.length < 12) {
        const seen = new Set(rawImages.map((img) => img.url));
        const extras = fallback.images.filter((img) => !seen.has(img.url));
        mergedImages = [...rawImages, ...extras].slice(0, Math.max(12, rawImages.length));
      }
      map.set(key, {
        ...fallback,
        ...data,
        id: d.id,
        section_key: key,
        images: mergedImages,
      } as HomeSection);
    });
    return sortByOrder(Array.from(map.values()));
  } catch {
    return DEFAULT_HOME_SECTIONS;
  }
}

export async function getServices(): Promise<Service[]> {
  const path = 'services';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Service);
    return sortByOrder(items);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  const path = 'services';
  try {
    const q = query(collection(db, path), where('published', '==', true), where('slug', '==', slug), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    return { id: d.id, ...d.data() } as Service;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function getProjects(): Promise<Project[]> {
  const path = 'projects';
  try {
    const [projSnap, catSnap] = await Promise.all([
      getDocs(query(collection(db, path), where('published', '==', true), limit(100))),
      getDocs(query(collection(db, 'categories'), limit(100))),
    ]);
    const catMap = new Map<string, Category>();
    catSnap.docs.forEach((d) => catMap.set(d.id, { id: d.id, ...d.data() } as Category));

    const items = projSnap.docs.map((d) => {
      const data = d.data() as Omit<Project, 'id'>;
      const cat = data.category_id ? catMap.get(data.category_id) : undefined;
      return {
        id: d.id,
        ...data,
        technologies: Array.isArray(data.technologies) ? data.technologies : [],
        category_name: data.category_name || cat?.name,
        category_slug: data.category_slug || cat?.slug,
      } as Project;
    });
    return sortByOrder(items);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const path = 'projects';
  try {
    const q = query(collection(db, path), where('published', '==', true), where('slug', '==', slug), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    const data = d.data() as Omit<Project, 'id'>;
    let category_name = data.category_name;
    let category_slug = data.category_slug;
    if (data.category_id && !category_name) {
      const cats = await getCategories('project');
      const found = cats.find((c) => c.id === data.category_id);
      if (found) {
        category_name = found.name;
        category_slug = found.slug;
      }
    }
    return {
      id: d.id,
      ...data,
      technologies: Array.isArray(data.technologies) ? data.technologies : [],
      category_name,
      category_slug,
    } as Project;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function getProjectImages(projectId: string): Promise<ProjectImage[]> {
  const path = `projects/${projectId}/images`;
  try {
    const snap = await getDocs(query(collection(db, 'projects', projectId, 'images'), limit(50)));
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ProjectImage);
    return sortByOrder(items);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function getProjectMilestones(projectId: string): Promise<ProjectMilestone[]> {
  const path = `projects/${projectId}/milestones`;
  try {
    const snap = await getDocs(query(collection(db, 'projects', projectId, 'milestones'), limit(50)));
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ProjectMilestone);
    return sortByOrder(items);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function getTeamMembers(): Promise<TeamMember[]> {
  const path = 'team_members';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(100));
    const snap = await getDocs(q);
    return sortByOrder(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as TeamMember));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const path = 'testimonials';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(100));
    const snap = await getDocs(q);
    return sortByOrder(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Testimonial));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  const path = 'blog_posts';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(100));
    const snap = await getDocs(q);
    const posts = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        tags: Array.isArray(data.tags) ? data.tags : [],
        published_at: data.published_at || toIsoString(data.createdAt),
      } as BlogPost;
    });
    return posts.sort((a, b) => new Date(b.published_at || 0).getTime() - new Date(a.published_at || 0).getTime());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const path = 'blog_posts';
  try {
    const q = query(collection(db, path), where('published', '==', true), where('slug', '==', slug), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    const data = d.data();
    return {
      id: d.id,
      ...data,
      tags: Array.isArray(data.tags) ? data.tags : [],
      published_at: data.published_at || toIsoString(data.createdAt),
    } as BlogPost;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function getGalleryItems(): Promise<GalleryItem[]> {
  const path = 'gallery_items';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(150));
    const snap = await getDocs(q);
    return sortByOrder(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as GalleryItem));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function getCareers(): Promise<Career[]> {
  const path = 'careers';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        requirements: Array.isArray(data.requirements) ? data.requirements : [],
      } as Career;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function getFaqEntries(): Promise<FaqEntry[]> {
  const path = 'faq_entries';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(100));
    const snap = await getDocs(q);
    return sortByOrder(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as FaqEntry));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function getCategories(type?: string): Promise<Category[]> {
  const path = 'categories';
  try {
    const q = type
      ? query(collection(db, path), where('type', '==', type), limit(100))
      : query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Category);
    return items.sort((a, b) => a.name.localeCompare(b.name));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function getAgents(): Promise<Agent[]> {
  const path = 'agents';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(100));
    const snap = await getDocs(q);
    return sortByOrder(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Agent));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function getProperties(): Promise<Property[]> {
  const path = 'properties';
  try {
    const [propSnap, agentSnap] = await Promise.all([
      getDocs(query(collection(db, path), where('published', '==', true), limit(100))),
      getDocs(query(collection(db, 'agents'), where('published', '==', true), limit(100))),
    ]);
    if (propSnap.empty) return getDefaultPropertyList();
    const agentMap = new Map<string, Agent>();
    agentSnap.docs.forEach((d) => agentMap.set(d.id, { id: d.id, ...d.data() } as Agent));

    const items = propSnap.docs.map((d) => {
      const data = d.data() as Omit<Property, 'id'>;
      return {
        id: d.id,
        ...data,
        latitude: data.latitude ?? null,
        longitude: data.longitude ?? null,
        features: Array.isArray(data.features) ? data.features : [],
        agent: data.agent_id ? agentMap.get(data.agent_id) || null : null,
      } as Property;
    });
    return sortByOrder(items);
  } catch {
    return getDefaultPropertyList();
  }
}

export async function getPropertyBySlug(slug: string): Promise<Property | null> {
  const path = 'properties';
  try {
    const q = query(collection(db, path), where('published', '==', true), where('slug', '==', slug), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) {
      const fallback = getDefaultPropertyList().find((p) => p.slug === slug);
      return fallback || null;
    }
    const d = snap.docs[0];
    const data = d.data() as Omit<Property, 'id'>;
    let agent: Agent | null = null;
    if (data.agent_id) {
      const agents = await getAgents();
      agent = agents.find((a) => a.id === data.agent_id) || null;
    }
    return {
      id: d.id,
      ...data,
      latitude: data.latitude ?? null,
      longitude: data.longitude ?? null,
      features: Array.isArray(data.features) ? data.features : [],
      agent,
    } as Property;
  } catch {
    return getDefaultPropertyList().find((p) => p.slug === slug) || null;
  }
}

export async function getPropertyImages(propertyId: string): Promise<PropertyImage[]> {
  try {
    const snap = await getDocs(query(collection(db, 'properties', propertyId, 'images'), limit(50)));
    if (snap.empty) {
      const fallback = DEFAULT_PROPERTIES.find((p) => p.id === propertyId);
      return fallback
        ? fallback.gallery.map((g) => ({
            id: g.id,
            property_id: propertyId,
            url: g.url,
            caption: g.caption,
            sort_order: g.sort_order,
          }))
        : [];
    }
    return sortByOrder(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as PropertyImage));
  } catch {
    const fallback = DEFAULT_PROPERTIES.find((p) => p.id === propertyId);
    return fallback
      ? fallback.gallery.map((g) => ({
          id: g.id,
          property_id: propertyId,
          url: g.url,
          caption: g.caption,
          sort_order: g.sort_order,
        }))
      : [];
  }
}

// ---- Inbound public form submissions ----

export async function submitContactMessage(input: {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}): Promise<void> {
  const email = cleanString(input.email, 150).toLowerCase();
  if (!isValidEmail(email)) throw new Error('Please enter a valid email address.');
  const path = 'contact_messages';
  try {
    await addDoc(collection(db, path), {
      name: cleanString(input.name, 120),
      email,
      phone: cleanString(input.phone || '', 40),
      subject: cleanString(input.subject || '', 200),
      message: cleanString(input.message, 4000),
      handled: false,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function submitQuoteRequest(input: {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  project_type: string;
  budget_range?: string;
  project_location?: string;
  project_description: string;
  preferred_contact?: 'email' | 'phone' | 'whatsapp';
  timeline?: string;
}): Promise<void> {
  const email = cleanString(input.email, 150).toLowerCase();
  if (!isValidEmail(email)) throw new Error('Please enter a valid email address.');
  const path = 'quote_requests';
  try {
    await addDoc(collection(db, path), {
      name: cleanString(input.name, 120),
      email,
      phone: cleanString(input.phone || '', 40),
      company: cleanString(input.company || '', 150),
      project_type: cleanString(input.project_type, 100),
      budget_range: cleanString(input.budget_range || '', 80),
      project_location: cleanString(input.project_location || '', 160),
      project_description: cleanString(input.project_description, 4000),
      preferred_contact: input.preferred_contact || 'email',
      timeline: cleanString(input.timeline || '', 80),
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function submitJobApplication(input: {
  career_id?: string;
  position: string;
  name: string;
  email: string;
  phone?: string;
  cover_letter?: string;
  resume_url?: string;
}): Promise<void> {
  const email = cleanString(input.email, 150).toLowerCase();
  if (!isValidEmail(email)) throw new Error('Please enter a valid email address.');
  const resumeUrl = input.resume_url ? cleanUrl(input.resume_url) : '';
  if (input.resume_url && !resumeUrl) {
    throw new Error('Resume link must start with http:// or https://');
  }
  const path = 'job_applications';
  try {
    await addDoc(collection(db, path), {
      career_id: cleanString(input.career_id || '', 128),
      position: cleanString(input.position, 150),
      name: cleanString(input.name, 120),
      email,
      phone: cleanString(input.phone || '', 40),
      cover_letter: cleanString(input.cover_letter || '', 5000),
      resume_url: resumeUrl,
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function subscribeNewsletter(emailInput: string): Promise<void> {
  const email = cleanString(emailInput, 150).toLowerCase();
  if (!isValidEmail(email)) {
    throw new Error('Please enter a valid email address.');
  }
  const id = emailToId(email);
  const path = `newsletter_subscribers/${id}`;
  try {
    await setDoc(doc(db, 'newsletter_subscribers', id), {
      email,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    if (raw.toLowerCase().includes('permission')) {
      throw new Error('DUPLICATE_OR_DENIED');
    }
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export { cleanDigits };
