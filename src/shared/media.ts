import packaged from './default-media.json';

// Resolve only the shipped defaults; merchant URLs and new local editor
// uploads pass through unchanged. Also covers previously saved default values.
export function resolveDefaultMedia<T>(value: T): T {
  if (typeof value === 'string') return (Object.hasOwn(packaged,value) ? (packaged as Record<string,string>)[value] : value) as T;
  if (Array.isArray(value)) return value.map(resolveDefaultMedia) as T;
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key,item]) => [key,resolveDefaultMedia(item)])) as T;
  return value;
}
