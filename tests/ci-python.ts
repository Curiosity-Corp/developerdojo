import { readFileSync } from 'node:fs';

/**
 * The Python minor version a CI job runs on, read from its `image: python:<major>.<minor>-slim` line in .gitlab-ci.yml.
 * The pathway tests compare it with the version the committed manifest records, so a manifest can only claim the
 * interpreter its job really uses. Renovate bumps both in one merge request (renovate.json, group "Python").
 */
export function ciPython(job: string): string {
  const ci = readFileSync('.gitlab-ci.yml', 'utf8');
  const start = ci.search(new RegExp(`^${job}:\\s*$`, 'm'));
  if (start < 0) throw new Error(`.gitlab-ci.yml has no job named ${job}`);
  const bodyStart = ci.indexOf('\n', start) + 1;
  const next = ci.slice(bodyStart).search(/^\S/m);
  const body = next < 0 ? ci.slice(bodyStart) : ci.slice(bodyStart, bodyStart + next);
  const image = /^\s+image:\s*python:(\d+\.\d+)-slim\s*$/m.exec(body);
  if (!image?.[1]) throw new Error(`CI job ${job} does not run on a python:<major>.<minor>-slim image`);
  return image[1];
}
