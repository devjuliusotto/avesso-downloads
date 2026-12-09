'use strict';

const previewTheme = document.getElementById('theme-switch');
const tabPreview = document.getElementById('tab-preview');
const menuPreview = document.getElementById('menu-preview');
const themeButtons = previewTheme.querySelectorAll('button');

function markActive(buttons, active) {
  for (const button of buttons) button.setAttribute('aria-pressed', String(button === active));
}

previewTheme.hidden = false;
for (const button of themeButtons) {
  button.addEventListener('click', () => {
    const theme = button.dataset.previewTheme;
    const themeLabel = theme === 'light' ? 'claro' : 'escuro';
    tabPreview.src = 'assets/avesso-' + theme + '.webp';
    tabPreview.alt = 'Nova aba do Avesso no tema ' + themeLabel + ', com busca central e atalhos para sites';
    menuPreview.src = 'assets/menu-' + theme + '.webp';
    menuPreview.alt = 'Menu de três pontos no tema ' + themeLabel + ', com zoom, biblioteca, privacidade e configurações';
    markActive(themeButtons, button);
  });
}

const featurePreviews = {
  shield: {
    image: 'assets/shield-dark.webp',
    alt: 'Painel Escudo do Avesso, com a proteção do site e a contagem de avisos de cookies recusados',
    caption: 'Escudo de privacidade com os controles do site e do navegador.'
  },
  cookies: {
    image: 'assets/cookies-dark.webp',
    alt: 'Painel Cookies do site com duas entradas de demonstração que podem ser excluídas',
    caption: 'Gerencie os cookies do site atual um por vez ou exclua todos.'
  },
  developer: {
    image: 'assets/developer-dark.webp',
    alt: 'Painel Desenvolvedor do Avesso com um vídeo MP4 e um áudio MP3 encontrados na página de demonstração',
    caption: 'Busca de arquivos diretos de vídeo e áudio na página.'
  }
};

const featureSwitch = document.getElementById('feature-switch');
const featureImage = document.getElementById('feature-image');
const featureCaption = document.getElementById('feature-caption');
const featureButtons = featureSwitch.querySelectorAll('button');

featureSwitch.hidden = false;
for (const button of featureButtons) {
  button.addEventListener('click', () => {
    const preview = featurePreviews[button.dataset.feature];
    featureImage.src = preview.image;
    featureImage.alt = preview.alt;
    featureCaption.textContent = preview.caption;
    markActive(featureButtons, button);
  });
}

const releaseApi = 'https://api.github.com/repos/devjuliusotto/avesso-downloads/releases/latest';
const assetBase = 'https://github.com/devjuliusotto/avesso-downloads/releases/download/';

function latestInstaller(release) {
  const version = /^v?(\d+\.\d+\.\d+)$/.exec(release?.tag_name)?.[1];
  if (!version || release.draft || release.prerelease || !Array.isArray(release.assets)) return;

  const directory = assetBase + release.tag_name + '/';
  const file = 'Avesso-Setup-' + version + '-x64.exe';
  const matchAsset = name => release.assets.find(asset =>
    asset?.name === name && asset.browser_download_url === directory + name);
  const installer = matchAsset(file);
  if (!installer) return;

  return {
    version,
    installer,
    checksum: matchAsset(file + '.sha256')
  };
}

async function updateDownloadLinks() {
  try {
    const response = await fetch(releaseApi, {
      signal: typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(6000) : undefined
    });
    if (!response.ok) return;
    const release = latestInstaller(await response.json());
    if (!release) return;

    for (const link of document.querySelectorAll('[data-download]')) {
      link.href = release.installer.browser_download_url;
    }
    let label = ' · v' + release.version;
    if (Number.isFinite(release.installer.size) && release.installer.size > 0) {
      const size = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(release.installer.size / 1000000);
      label += ' · ' + size + ' MB';
    }
    for (const meta of document.querySelectorAll('[data-release-meta]')) meta.textContent = label;

    if (release.checksum) {
      const link = document.querySelector('[data-checksum]');
      link.href = release.checksum.browser_download_url;
      link.hidden = false;
    }
  } catch {
    // The release listing remains available when the GitHub API cannot be reached.
  }
}

updateDownloadLinks();
