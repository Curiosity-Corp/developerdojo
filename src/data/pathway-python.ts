import agriculture from '../../public/examples/agriculture-pathway/generated/manifest.json';
import science from '../../public/examples/science-pathway/generated/manifest.json';
import finance from '../../public/examples/finance-pathway/generated/manifest.json';
import manufacturing from '../../public/examples/manufacturing-pathway/generated/manifest.json';
import media from '../../public/examples/media-pathway/generated/manifest.json';
import education from '../../public/examples/education-pathway/generated/manifest.json';
import health from '../../public/examples/health-pathway/generated/manifest.json';
import robotics from '../../public/examples/robotics-pathway/generated/manifest.json';
import biotechnology from '../../public/examples/biotechnology-pathway/generated/manifest.json';
import bim from '../../public/examples/bim-pathway/generated/manifest.json';

// The Python minor version each pathway script ran on in CI, read from the manifest that run wrote. The CI jobs
// recompute every manifest and fail on any difference, and Renovate moves the job image and these records together
// (renovate.json, group "Python"), so pages and catalog text that quote the version never drift from the CI image.
export const pathwayPython = {
  agriculture: agriculture.python,
  science: science.python,
  finance: finance.python,
  manufacturing: manufacturing.python,
  media: media.python,
  education: education.python,
  health: health.python,
  robotics: robotics.python,
  biotechnology: biotechnology.python,
  bim: bim.tools.python,
} as const;

export type PathwayWithPython = keyof typeof pathwayPython;

const standardLibraryPathways = ['agriculture', 'science', 'finance', 'manufacturing', 'media', 'education', 'health', 'robotics', 'biotechnology'] as const satisfies readonly PathwayWithPython[];
const standardLibraryVersions = new Set(standardLibraryPathways.map((pathway) => pathwayPython[pathway]));
if (standardLibraryVersions.size !== 1) {
  throw new Error(`The standard-library pathways ran on different Python versions (${[...standardLibraryVersions].join(', ')}); the Armory stack recipe "Python and its standard library" quotes one version, so move every pathway job to the same image.`);
}

/** The one Python version the nine standard-library pathways share. */
export const standardLibraryPython: string = pathwayPython.agriculture;
