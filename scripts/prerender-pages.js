import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputDirectory = path.join(projectRoot, 'dist');
const baseUrl = 'https://loima-tvc.ac.ke';
const organization = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  name: 'Loima Technical and Vocational College',
  alternateName: 'Loima TVC',
  url: `${baseUrl}/`,
  logo: `${baseUrl}/logo.png`,
  telephone: '+254746525252',
  email: 'info@loima-tvc.ac.ke',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Lorugum',
    addressRegion: 'Turkana County',
    addressCountry: 'KE',
  },
};

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function replaceMeta(html, attribute, name, content) {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`<meta\\s+${attribute}="${escapedName}"[^>]*>`, 'i');
  const tag = `<meta ${attribute}="${name}" content="${escapeHtml(content)}" />`;
  return pattern.test(html)
    ? html.replace(pattern, tag)
    : html.replace('</head>', `  ${tag}\n  </head>`);
}

const server = await createServer({
  root: projectRoot,
  configFile: path.join(projectRoot, 'vite.config.js'),
  server: {
    middlewareMode: true,
    watch: {
      ignored: ['**/*'],
    },
  },
  appType: 'custom',
  logLevel: 'error',
  ssr: {
    noExternal: ['react-native-web', 'inline-style-prefixer'],
  },
});

const fallbackPagePaths = {
  home: '/',
  about: '/about/',
  courses: '/courses/',
  downloads: '/downloads/',
  contact: '/contact/',
};

const fallbackPageSeo = {
  home: {
    title: 'Loima Technical and Vocational College | Best TVET in Turkana, North Rift & Kenya',
    description: 'Loima Technical and Vocational College (Loima TVC) — a premier, top-ranked public TVET institution in Turkana County, the North Rift, and Kenya. Accredited TVET CDACC CBET training in Community Health, Engineering, ICT, Agriculture, and Hospitality.',
  },
  about: {
    title: 'About Loima TVC | Leading TVET Institution in Turkana & North Rift, Kenya',
    description: 'Discover why Loima TVC is a flagship TVET institution in Turkana, the North Rift, and Kenya—featuring modern workshops, TVETA accreditation, TVET CDACC CBET assessment, and dedicated leadership in Lorugum.',
  },
  courses: {
    title: 'TVET CDACC & CBET Courses | Community Health, Engineering & ICT — Loima TVC',
    description: 'Enroll in career-ready TVET CDACC CBET Diploma, Certificate, and Artisan courses at one of the best TVET colleges in Turkana, North Rift, and Kenya—including Community Health, Electrical & Solar, Automotive, Building, ICT, Agriculture, and Hospitality.',
  },
  downloads: {
    title: 'Downloads & Admission Documents | Loima TVC — Turkana, North Rift, Kenya',
    description: 'Download official admission forms, Ministry of Education fee structures, and TVET CDACC assessment calendars from Loima Technical and Vocational College.',
  },
  contact: {
    title: 'Contact & Admissions | Loima TVC — Turkana County, North Rift, Kenya',
    description: 'Contact Loima TVC Admissions (+254 746 525 252) to join one of the best TVET institutions in Turkana, North Rift, and Kenya. Located in Lorugum, Turkana County.',
  },
};

try {
  const template = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
  let App = null;
  let pagePaths = fallbackPagePaths;
  let pageSeo = fallbackPageSeo;

  try {
    const appModule = await server.ssrLoadModule('/src/App.jsx');
    App = appModule.default;
    pagePaths = appModule.pagePaths || fallbackPagePaths;
    pageSeo = appModule.pageSeo || fallbackPageSeo;
  } catch (ssrErr) {
    console.warn(`[prerender-pages] SSR module load skipped (${ssrErr.message}); generating route metadata HTML files.`);
  }

  for (const [page, route] of Object.entries(pagePaths)) {
    const url = `${baseUrl}${route}`;
    let html = template;
    if (App) {
      try {
        const markup = renderToString(createElement(App, { initialPage: page }));
        html = html.replace('<div id="root"></div>', `<div id="root">${markup}</div>`);
      } catch (renderErr) {
        console.warn(`[prerender-pages] Render skipped for ${route}: ${renderErr.message}`);
      }
    }
    html = html.replace(
      /<title>[\s\S]*?<\/title>/i,
      `<title>${escapeHtml(pageSeo[page].title)}</title>`,
    );
    html = replaceMeta(html, 'name', 'description', pageSeo[page].description);
    html = replaceMeta(html, 'property', 'og:title', pageSeo[page].title);
    html = replaceMeta(html, 'property', 'og:description', pageSeo[page].description);
    html = replaceMeta(html, 'property', 'og:url', url);
    html = html.replace(
      /<link\s+rel="canonical"[^>]*>/i,
      `<link rel="canonical" href="${url}" />`,
    );

    const outputPath = route === '/'
      ? path.join(outputDirectory, 'index.html')
      : path.join(outputDirectory, route.slice(1), 'index.html');
    await mkdir(path.dirname(outputPath), { recursive: true });
    await writeFile(outputPath, html);
  }
} finally {
  await server.close();
}
