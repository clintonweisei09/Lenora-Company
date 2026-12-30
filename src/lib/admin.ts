import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, toIsoString } from '@/lib/firebase';
import {
  cleanDigits,
  cleanInt,
  cleanOptionalNumber,
  cleanString,
  cleanStringArray,
  cleanUrl,
  slugify,
} from '@/lib/validation';
import type {
  HomeSection,
  ProjectImage,
  ProjectMilestone,
  PropertyImage,
  SiteSettings,
} from '@/types';

export type ContentTableName =
  | 'projects'
  | 'services'
  | 'blog_posts'
  | 'testimonials'
  | 'team_members'
  | 'careers'
  | 'gallery_items'
  | 'faq_entries'
  | 'categories'
  | 'properties'
  | 'agents';

function sanitizePayload(table: ContentTableName, raw: Record<string, any>, isCreate: boolean): Record<string, any> {
  const base: Record<string, any> = { updatedAt: serverTimestamp() };
  if (isCreate) base.createdAt = serverTimestamp();

  switch (table) {
    case 'categories':
      return {
        ...base,
        name: cleanString(raw.name, 80),
        slug: slugify(cleanString(raw.slug || raw.name, 100)) || 'category',
        type: ['project', 'gallery', 'blog', 'service'].includes(raw.type) ? raw.type : 'project',
      };
    case 'team_members':
      return {
        ...base,
        name: cleanString(raw.name, 120),
        role: cleanString(raw.role, 120),
        bio: cleanString(raw.bio, 2000),
        photo_url: cleanUrl(raw.photo_url),
        linkedin_url: cleanUrl(raw.linkedin_url),
        email: cleanString(raw.email, 150).toLowerCase(),
        phone: cleanString(raw.phone, 40),
        sort_order: cleanInt(raw.sort_order, 0, 10000, 0),
        published: Boolean(raw.published),
      };
    case 'services':
      return {
        ...base,
        title: cleanString(raw.title, 150),
        slug: slugify(cleanString(raw.slug || raw.title, 160)) || 'service',
        icon: cleanString(raw.icon || 'HardHat', 40),
        short_description: cleanString(raw.short_description, 400),
        description: cleanString(raw.description, 5000),
        features: cleanStringArray(raw.features, 40),
        benefits: cleanStringArray(raw.benefits, 40),
        image_url: cleanUrl(raw.image_url),
        gallery_urls: cleanStringArray(raw.gallery_urls, 20).map((u) => cleanUrl(u)).filter(Boolean),
        sort_order: cleanInt(raw.sort_order, 0, 10000, 0),
        published: Boolean(raw.published),
      };
    case 'projects':
      return {
        ...base,
        title: cleanString(raw.title, 160),
        slug: slugify(cleanString(raw.slug || raw.title, 180)) || 'project',
        category_id: cleanString(raw.category_id, 128),
        category_name: cleanString(raw.category_name, 80),
        category_slug: cleanString(raw.category_slug, 100),
        client: cleanString(raw.client, 140),
        location: cleanString(raw.location, 160),
        budget: cleanString(raw.budget, 80),
        start_date: cleanString(raw.start_date, 30),
        completion_date: cleanString(raw.completion_date, 30),
        status: ['completed', 'ongoing', 'upcoming'].includes(raw.status) ? raw.status : 'ongoing',
        progress: cleanInt(raw.progress, 0, 100, 0),
        description: cleanString(raw.description, 6000),
        technologies: cleanStringArray(raw.technologies, 40),
        cover_image: cleanUrl(raw.cover_image),
        featured: Boolean(raw.featured),
        sort_order: cleanInt(raw.sort_order, 0, 10000, 0),
        published: Boolean(raw.published),
      };
    case 'agents':
      return {
        ...base,
        name: cleanString(raw.name, 120),
        slug: slugify(cleanString(raw.slug || raw.name, 140)) || 'agent',
        title: cleanString(raw.title, 120),
        photo_url: cleanUrl(raw.photo_url),
        phone: cleanString(raw.phone, 40),
        email: cleanString(raw.email, 150).toLowerCase(),
        whatsapp: cleanDigits(raw.whatsapp, 20),
        bio: cleanString(raw.bio, 1500),
        sort_order: cleanInt(raw.sort_order, 0, 10000, 0),
        published: Boolean(raw.published),
      };
    case 'properties': {
      const listingType = ['buy', 'rent', 'land'].includes(raw.listing_type)
        ? raw.listing_type
        : raw.type === 'plot'
          ? 'land'
          : raw.status === 'for-rent' || raw.status === 'rented'
            ? 'rent'
            : 'buy';
      const rentPeriod = listingType === 'rent' && ['month', 'year'].includes(raw.rent_period)
        ? raw.rent_period
        : listingType === 'rent'
          ? 'month'
          : '';
      return {
        ...base,
        title: cleanString(raw.title, 160),
        slug: slugify(cleanString(raw.slug || raw.title, 180)) || 'property',
        type: ['house', 'apartment', 'villa', 'townhouse', 'plot'].includes(raw.type) ? raw.type : 'house',
        listing_type: listingType,
        status: ['for-sale', 'for-rent', 'sold', 'rented', 'under-offer'].includes(raw.status)
          ? raw.status
          : listingType === 'rent'
            ? 'for-rent'
            : 'for-sale',
        price: cleanOptionalNumber(raw.price),
        rent_period: rentPeriod,
        location: cleanString(raw.location, 160),
        latitude: cleanOptionalNumber(raw.latitude),
        longitude: cleanOptionalNumber(raw.longitude),
        bedrooms: raw.bedrooms === '' || raw.bedrooms === null || raw.bedrooms === undefined ? null : cleanInt(raw.bedrooms, 0, 50, 0),
        bathrooms: raw.bathrooms === '' || raw.bathrooms === null || raw.bathrooms === undefined ? null : cleanInt(raw.bathrooms, 0, 50, 0),
        area_sqm: cleanOptionalNumber(raw.area_sqm),
        garages: raw.garages === '' || raw.garages === null || raw.garages === undefined ? null : cleanInt(raw.garages, 0, 50, 0),
        plot_size: cleanString(raw.plot_size, 80),
        description: cleanString(raw.description, 6000),
        features: cleanStringArray(raw.features, 50),
        cover_image: cleanUrl(raw.cover_image),
        agent_id: cleanString(raw.agent_id, 128),
        featured: Boolean(raw.featured),
        sort_order: cleanInt(raw.sort_order, 0, 10000, 0),
        published: Boolean(raw.published),
      };
    }
    case 'gallery_items':
      return {
        ...base,
        title: cleanString(raw.title, 150),
        image_url: cleanUrl(raw.image_url),
        category: cleanString(raw.category || 'Construction', 80),
        category_id: cleanString(raw.category_id, 128),
        sort_order: cleanInt(raw.sort_order, 0, 10000, 0),
        published: Boolean(raw.published),
      };
    case 'testimonials':
      return {
        ...base,
        client_name: cleanString(raw.client_name, 120),
        company: cleanString(raw.company, 120),
        role: cleanString(raw.role, 120),
        photo_url: cleanUrl(raw.photo_url),
        rating: cleanInt(raw.rating, 1, 5, 5),
        testimonial: cleanString(raw.testimonial, 2000),
        sort_order: cleanInt(raw.sort_order, 0, 10000, 0),
        published: Boolean(raw.published),
      };
    case 'blog_posts':
      return {
        ...base,
        title: cleanString(raw.title, 180),
        slug: slugify(cleanString(raw.slug || raw.title, 200)) || 'article',
        excerpt: cleanString(raw.excerpt, 500),
        content: cleanString(raw.content, 20000),
        cover_image: cleanUrl(raw.cover_image),
        author: cleanString(raw.author, 120),
        category_id: cleanString(raw.category_id, 128),
        category_name: cleanString(raw.category_name, 80),
        tags: cleanStringArray(raw.tags, 20),
        published: Boolean(raw.published),
        published_at: cleanString(raw.published_at || new Date().toISOString().slice(0, 10), 40),
      };
    case 'careers':
      return {
        ...base,
        position: cleanString(raw.position, 150),
        slug: slugify(cleanString(raw.slug || raw.position, 170)) || 'position',
        department: cleanString(raw.department, 100),
        location: cleanString(raw.location, 120),
        type: ['Full-time', 'Part-time', 'Contract', 'Internship'].includes(raw.type) ? raw.type : 'Full-time',
        experience: cleanString(raw.experience, 100),
        salary: cleanString(raw.salary, 100),
        description: cleanString(raw.description, 5000),
        requirements: cleanStringArray(raw.requirements, 40),
        published: Boolean(raw.published),
      };
    case 'faq_entries':
      return {
        ...base,
        question: cleanString(raw.question, 300),
        answer: cleanString(raw.answer, 2000),
        category: cleanString(raw.category || 'General', 80),
        sort_order: cleanInt(raw.sort_order, 0, 10000, 0),
        published: Boolean(raw.published),
      };
  }
}

export async function adminFetch<T>(table: ContentTableName): Promise<T[]> {
  try {
    const snap = await getDocs(query(collection(db, table), limit(200)));
    const items = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        created_at: toIsoString(data.createdAt),
      } as T;
    });
    return items.sort((a: any, b: any) => {
      const diff = (a.sort_order ?? 0) - (b.sort_order ?? 0);
      if (diff !== 0) return diff;
      return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, table);
  }
}

export async function adminInsert(table: ContentTableName, row: Record<string, any>): Promise<string> {
  try {
    const payload = sanitizePayload(table, row, true);
    const ref = await addDoc(collection(db, table), payload);
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, table);
  }
}

export async function adminUpdate(table: ContentTableName, id: string, changes: Record<string, any>): Promise<void> {
  const path = `${table}/${id}`;
  try {
    const payload = sanitizePayload(table, changes, false);
    delete payload.createdAt;
    await updateDoc(doc(db, table, id), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function adminDelete(table: ContentTableName, id: string): Promise<void> {
  const path = `${table}/${id}`;
  try {
    await deleteDoc(doc(db, table, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function adminCount(collectionName: string): Promise<number> {
  try {
    const snap = await getCountFromServer(collection(db, collectionName));
    return snap.data().count;
  } catch {
    return 0;
  }
}

// ---- Site Settings & Homepage Sections ----

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const path = 'site_settings/main';
  try {
    await setDoc(doc(db, 'site_settings', 'main'), {
      company_name: cleanString(settings.company_name, 100) || 'Lenora',
      tagline: cleanString(settings.tagline, 200),
      phone: cleanString(settings.phone, 40),
      whatsapp: cleanDigits(settings.whatsapp, 20),
      email: cleanString(settings.email, 150).toLowerCase(),
      address: cleanString(settings.address, 250),
      address_short: cleanString(settings.address_short, 120),
      hours: cleanString(settings.hours, 150),
      office_lat: cleanOptionalNumber(settings.office_lat),
      office_lng: cleanOptionalNumber(settings.office_lng),
      linkedin_url: cleanUrl(settings.linkedin_url),
      twitter_url: cleanUrl(settings.twitter_url),
      facebook_url: cleanUrl(settings.facebook_url),
      instagram_url: cleanUrl(settings.instagram_url),
      stats: (settings.stats || []).slice(0, 4).map((s) => ({
        value: cleanInt(s.value, 0, 1000000, 0),
        suffix: cleanString(s.suffix, 10),
        label: cleanString(s.label, 60),
      })),
      about_eyebrow: cleanString(settings.about_eyebrow, 60),
      about_title: cleanString(settings.about_title, 180),
      about_paragraphs: (settings.about_paragraphs || [])
        .map((p) => cleanString(p, 1500))
        .filter(Boolean)
        .slice(0, 6),
      about_mission: cleanString(settings.about_mission, 1000),
      about_vision: cleanString(settings.about_vision, 1000),
      services_process: (settings.services_process || []).slice(0, 6).map((step, i) => ({
        step: cleanString(step.step || `0${i + 1}`, 10),
        title: cleanString(step.title, 80),
        description: cleanString(step.description, 400),
      })).filter((s) => s.title),
      home_cta_title: cleanString(settings.home_cta_title, 180),
      home_cta_subtitle: cleanString(settings.home_cta_subtitle, 500),
      home_cta_image: cleanUrl(settings.home_cta_image),
      home_cta_primary_label: cleanString(settings.home_cta_primary_label, 60),
      home_cta_primary_link: cleanString(settings.home_cta_primary_link, 200) || '/quote',
      home_cta_secondary_label: cleanString(settings.home_cta_secondary_label, 60),
      home_cta_secondary_link: cleanString(settings.home_cta_secondary_link, 200) || '/properties',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveHomeSection(section: HomeSection): Promise<void> {
  const key = slugify(section.section_key);
  const path = `home_sections/${key}`;
  try {
    await setDoc(doc(db, 'home_sections', key), {
      section_key: key,
      eyebrow: cleanString(section.eyebrow, 60),
      title: cleanString(section.title, 120),
      subtitle: cleanString(section.subtitle, 600),
      icon: cleanString(section.icon || 'Building2', 40),
      link: cleanString(section.link || '/projects', 200),
      link_label: cleanString(section.link_label || 'Learn More', 80),
      images: (section.images || [])
        .map((img) => ({
          url: cleanUrl(img.url),
          title: cleanString(img.title, 120),
        }))
        .filter((img) => img.url)
        .slice(0, 20),
      sort_order: cleanInt(section.sort_order, 0, 20, 1),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// ---- Project Subcollections ----

export async function adminFetchProjectImages(projectId: string): Promise<ProjectImage[]> {
  const path = `projects/${projectId}/images`;
  try {
    const snap = await getDocs(query(collection(db, 'projects', projectId, 'images'), limit(50)));
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }) as ProjectImage)
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminAddProjectImage(
  projectId: string,
  input: { url: string; caption?: string; is_before?: boolean; is_after?: boolean; sort_order?: number }
): Promise<string> {
  const path = `projects/${projectId}/images`;
  const url = cleanUrl(input.url);
  if (!url) throw new Error('Image URL must start with http:// or https://');
  try {
    const ref = await addDoc(collection(db, 'projects', projectId, 'images'), {
      project_id: projectId,
      url,
      caption: cleanString(input.caption || '', 200),
      is_before: Boolean(input.is_before),
      is_after: Boolean(input.is_after),
      sort_order: cleanInt(input.sort_order, 0, 10000, 0),
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function adminDeleteProjectImage(projectId: string, imageId: string): Promise<void> {
  const path = `projects/${projectId}/images/${imageId}`;
  try {
    await deleteDoc(doc(db, 'projects', projectId, 'images', imageId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function adminFetchProjectMilestones(projectId: string): Promise<ProjectMilestone[]> {
  const path = `projects/${projectId}/milestones`;
  try {
    const snap = await getDocs(query(collection(db, 'projects', projectId, 'milestones'), limit(50)));
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }) as ProjectMilestone)
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminAddProjectMilestone(
  projectId: string,
  input: { title: string; description?: string; target_date?: string; completed?: boolean; completed_date?: string; sort_order?: number }
): Promise<string> {
  const path = `projects/${projectId}/milestones`;
  try {
    const ref = await addDoc(collection(db, 'projects', projectId, 'milestones'), {
      project_id: projectId,
      title: cleanString(input.title, 150),
      description: cleanString(input.description || '', 1000),
      target_date: cleanString(input.target_date || '', 30),
      completed: Boolean(input.completed),
      completed_date: cleanString(input.completed_date || '', 30),
      sort_order: cleanInt(input.sort_order, 0, 10000, 0),
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function adminToggleProjectMilestone(projectId: string, milestone: ProjectMilestone): Promise<void> {
  const path = `projects/${projectId}/milestones/${milestone.id}`;
  const completed = !milestone.completed;
  try {
    await updateDoc(doc(db, 'projects', projectId, 'milestones', milestone.id), {
      completed,
      completed_date: completed ? new Date().toISOString().slice(0, 10) : '',
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function adminDeleteProjectMilestone(projectId: string, milestoneId: string): Promise<void> {
  const path = `projects/${projectId}/milestones/${milestoneId}`;
  try {
    await deleteDoc(doc(db, 'projects', projectId, 'milestones', milestoneId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---- Property Subcollections ----

export async function adminFetchPropertyImages(propertyId: string): Promise<PropertyImage[]> {
  const path = `properties/${propertyId}/images`;
  try {
    const snap = await getDocs(query(collection(db, 'properties', propertyId, 'images'), limit(50)));
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }) as PropertyImage)
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminAddPropertyImage(
  propertyId: string,
  input: { url: string; caption?: string; sort_order?: number }
): Promise<string> {
  const path = `properties/${propertyId}/images`;
  const url = cleanUrl(input.url);
  if (!url) throw new Error('Image URL must start with http:// or https://');
  try {
    const ref = await addDoc(collection(db, 'properties', propertyId, 'images'), {
      property_id: propertyId,
      url,
      caption: cleanString(input.caption || '', 200),
      sort_order: cleanInt(input.sort_order, 0, 10000, 0),
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function adminDeletePropertyImage(propertyId: string, imageId: string): Promise<void> {
  const path = `properties/${propertyId}/images/${imageId}`;
  try {
    await deleteDoc(doc(db, 'properties', propertyId, 'images', imageId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
