const STORAGE_KEY = 'learnverse-course-notify';

function readAll(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((id): id is string => typeof id === 'string'));
  } catch {
    return new Set();
  }
}

function writeAll(ids: Set<string>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
}

/** Returns whether the learner asked to be notified about a Coming Soon course. */
export function isCourseNotifyEnabled(courseId: string): boolean {
  return readAll().has(courseId);
}

/** Toggle Coming Soon interest. Returns the next enabled state. */
export function toggleCourseNotify(courseId: string): boolean {
  const ids = readAll();
  if (ids.has(courseId)) {
    ids.delete(courseId);
    writeAll(ids);
    return false;
  }
  ids.add(courseId);
  writeAll(ids);
  return true;
}
