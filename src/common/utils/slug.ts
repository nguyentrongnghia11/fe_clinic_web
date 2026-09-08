/**
 * Helper chuyển đổi chuỗi tiếng Việt thành slug thân thiện với URL (SEO-friendly).
 */
export function toSlug(str: string): string {
  if (!str) return '';
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export type SlugBranch = {
  id: string;
  code?: string | null;
  name?: string | null;
  slug?: string | null;
};

/**
 * Lấy slug đại diện cho cơ sở:
 * Ưu tiên slug có sẵn -> mã code viết thường -> slug tạo từ tên -> fallback id.
 */
export function getBranchSlug(branch: SlugBranch): string {
  if (branch.slug && branch.slug.trim()) return branch.slug.trim().toLowerCase();
  if (branch.code && branch.code.trim()) return toSlug(branch.code);
  if (branch.name && branch.name.trim()) return toSlug(branch.name);
  return branch.id;
}

/**
 * Tìm cơ sở tương ứng từ param trên URL (hỗ trợ cả slug, code hoặc UUID cũ).
 */
export function findBranchBySlugOrId<T extends SlugBranch>(branches: T[] | undefined | null, param: string | null | undefined): T | null {
  if (!branches || !param) return null;
  const cleanParam = param.trim().toLowerCase();

  return (
    branches.find((b) => b.id.toLowerCase() === cleanParam) ||
    branches.find((b) => getBranchSlug(b) === cleanParam) ||
    branches.find((b) => b.code && b.code.trim().toLowerCase() === cleanParam) ||
    branches.find((b) => b.name && toSlug(b.name) === cleanParam) ||
    null
  );
}

export type SlugSpecialty = {
  id: number | string;
  slug?: string | null;
  name?: string | null;
};

export function getSpecialtySlug(specialty: SlugSpecialty): string {
  if (specialty.slug && specialty.slug.trim()) return specialty.slug.trim().toLowerCase();
  if (specialty.name && specialty.name.trim()) return toSlug(specialty.name);
  return String(specialty.id);
}

export function findSpecialtyBySlugOrId<T extends SlugSpecialty>(specialties: T[] | undefined | null, param: string | number | null | undefined): T | null {
  if (!specialties || param === undefined || param === null || param === '') return null;
  const cleanParam = String(param).trim().toLowerCase();

  return (
    specialties.find((s) => String(s.id).toLowerCase() === cleanParam) ||
    specialties.find((s) => getSpecialtySlug(s) === cleanParam) ||
    specialties.find((s) => s.slug && s.slug.trim().toLowerCase() === cleanParam) ||
    specialties.find((s) => s.name && toSlug(s.name) === cleanParam) ||
    null
  );
}

export type SlugServicePackage = {
  id: string;
  slug?: string | null;
  code?: string | null;
  name?: string | null;
};

export function getServicePackageSlug(pkg: SlugServicePackage): string {
  if (pkg.slug && pkg.slug.trim()) return pkg.slug.trim().toLowerCase();
  if (pkg.code && pkg.code.trim()) return toSlug(pkg.code);
  if (pkg.name && pkg.name.trim()) return toSlug(pkg.name);
  return pkg.id;
}

export function findServicePackageBySlugOrId<T extends SlugServicePackage>(packages: T[] | undefined | null, param: string | null | undefined): T | null {
  if (!packages || !param) return null;
  const cleanParam = param.trim().toLowerCase();

  return (
    packages.find((p) => p.id.toLowerCase() === cleanParam) ||
    packages.find((p) => getServicePackageSlug(p) === cleanParam) ||
    packages.find((p) => p.slug && p.slug.trim().toLowerCase() === cleanParam) ||
    packages.find((p) => p.code && p.code.trim().toLowerCase() === cleanParam) ||
    packages.find((p) => p.name && toSlug(p.name) === cleanParam) ||
    null
  );
}

