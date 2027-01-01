import fs from 'node:fs';

const ICON_URL =
  'https://raw.githubusercontent.com/typicalfix/thornkeep/main/public/assets/sprites/branding/app_icon.png';
const EMBED_COLOR_EMBER = 0xe8a849;
const MAX_EMBED_DESC = 3800; // safely under Discord's 4096-character limit
const MAX_EMBEDS_PER_MESSAGE = 10;
const MAX_MESSAGE_EMBED_CHARS = 5400; // safely under Discord's 6000 total-embed-chars-per-message limit

function measureEmbedChars(embed) {
  const fieldsLen = Array.isArray(embed.fields)
    ? embed.fields.reduce((sum, f) => sum + (f.name?.length || 0) + (f.value?.length || 0), 0)
    : 0;
  return (
    (embed.title?.length || 0) +
    (embed.description?.length || 0) +
    (embed.footer?.text?.length || 0) +
    (embed.author?.name?.length || 0) +
    fieldsLen
  );
}

function parseArgs(argv) {
  const args = {
    tag: process.env.RELEASE_TAG || '',
    repo: process.env.GITHUB_REPOSITORY || 'typicalfix/thornkeep',
    dryRun: false,
    notesFile: '',
  };
  for (let i = 0; i < argv.length; i++) {
    const cur = argv[i];
    if (cur === '--tag' && argv[i + 1]) args.tag = argv[++i];
    else if (cur === '--repo' && argv[i + 1]) args.repo = argv[++i];
    else if (cur === '--notes-file' && argv[i + 1]) args.notesFile = argv[++i];
    else if (cur === '--dry-run') args.dryRun = true;
  }
  return args;
}

function formatMarkdownForDiscord(rawBody) {
  const lines = String(rawBody || '').replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let skipSection = false;

  for (const line of lines) {
    const trimmed = line.trim();

    // Strip leading H1 release title (shown as embed title instead)
    if (/^#\s+/.test(trimmed)) continue;

    // Strip SmartScreen blockquote wall from Discord view
    if (/^>\s*\*\*Windows SmartScreen Note:\*\*/i.test(trimmed)) continue;

    // Skip technical sections better viewed on GitHub Release page
    if (/^##\s+/.test(trimmed)) {
      if (/^##\s+(Verification|Downloads\s*&\s*SHA-256|Downloads)\b/i.test(trimmed)) {
        skipSection = true;
        continue;
      }
      skipSection = false;
      const heading = trimmed.replace(/^##\s+/, '').trim();
      out.push('', `**▸ ${heading}**`);
      continue;
    }

    if (skipSection) continue;

    if (/^###\s+/.test(trimmed)) {
      const subHeading = trimmed.replace(/^###\s+/, '').trim();
      out.push('', `**${subHeading}**`);
      continue;
    }

    // Format markdown list items as crisp Discord bullets with gentle spacing
    if (/^-\s+/.test(trimmed)) {
      out.push(`• ${trimmed.replace(/^-\s+/, '')}`);
      continue;
    }

    out.push(line);
  }

  // Collapse 3+ consecutive blank lines into 2
  return out
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function chunkText(text, maxLen = MAX_EMBED_DESC) {
  if (!text) return ['New release is live!'];
  if (text.length <= maxLen) return [text];

  const lines = text.split('\n');
  const chunks = [];
  let current = '';

  for (const line of lines) {
    const candidate = current ? `${current}\n${line}` : line;
    if (candidate.length > maxLen && current) {
      chunks.push(current.trim());
      current = line;
    } else if (line.length > maxLen) {
      // Hard-split exceptionally long single lines
      if (current) {
        chunks.push(current.trim());
        current = '';
      }
      for (let i = 0; i < line.length; i += maxLen) {
        chunks.push(line.slice(i, i + maxLen));
      }
    } else {
      current = candidate;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

function formatBytesMB(bytes) {
  return `${(Number(bytes || 0) / (1024 * 1024)).toFixed(1)} MB`;
}

function buildDownloadsField(release) {
  const assets = Array.isArray(release.assets) ? release.assets : [];
  const lines = [];

  const winAsset = assets.find((a) => /\.exe$/i.test(a.name));
  if (winAsset) {
    lines.push(`🪟 [Windows Portable (.exe)](${winAsset.browser_download_url}) — ${formatBytesMB(winAsset.size)}`);
  }

  const linuxAsset = assets.find((a) => /\.AppImage$/i.test(a.name));
  if (linuxAsset) {
    lines.push(`🐧 [Linux AppImage (x86_64)](${linuxAsset.browser_download_url}) — ${formatBytesMB(linuxAsset.size)}`);
  }

  if (release.html_url) {
    lines.push(`📋 [Full Patch Notes & SHA-256](${release.html_url})`);
  }

  return lines.length > 0 ? lines.join('\n') : null;
}

async function fetchRelease(repo, tag) {
  const endpoint = tag
    ? `https://api.github.com/repos/${repo}/releases/tags/${encodeURIComponent(tag)}`
    : `https://api.github.com/repos/${repo}/releases/latest`;
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'thornkeep-discord-release-sync',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  const res = await fetch(endpoint, { headers });
  if (!res.ok) {
    throw new Error(`GitHub API request failed (${res.status} ${res.statusText}) for ${endpoint}`);
  }
  return res.json();
}

function buildWebhookPayloads(release) {
  const title = release.name || `Thornkeep: Age of Embers ${release.tag_name || ''}`.trim();
  const formatted = formatMarkdownForDiscord(release.body);
  const chunks = chunkText(formatted, MAX_EMBED_DESC);

  const embeds = chunks.map((desc, idx) => {
    const embed = {
      title: idx === 0 ? title : `${title} (cont.)`,
      color: EMBED_COLOR_EMBER,
      description: desc,
    };
    if (idx === 0) {
      if (release.html_url) embed.url = release.html_url;
      embed.thumbnail = { url: ICON_URL };
    }
    return embed;
  });

  const last = embeds[embeds.length - 1];
  const downloads = buildDownloadsField(release);
  if (downloads) {
    last.fields = [{ name: 'Downloads', value: downloads, inline: false }];
  }
  last.footer = { text: 'Thornkeep: Age of Embers · 100% Offline Desktop RPG' };
  last.timestamp = release.published_at || new Date().toISOString();

  const batches = [];
  let currentBatch = [];
  let currentChars = 0;

  for (const embed of embeds) {
    const embedChars = measureEmbedChars(embed);
    if (
      currentBatch.length > 0 &&
      (currentBatch.length >= MAX_EMBEDS_PER_MESSAGE || currentChars + embedChars > MAX_MESSAGE_EMBED_CHARS)
    ) {
      batches.push(currentBatch);
      currentBatch = [];
      currentChars = 0;
    }
    currentBatch.push(embed);
    currentChars += embedChars;
  }
  if (currentBatch.length > 0) batches.push(currentBatch);

  return batches.map((batch) => ({
    username: 'Thornkeep Herald',
    avatar_url: ICON_URL,
    allowed_mentions: { parse: [] },
    embeds: batch,
  }));
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const webhookUrl = String(process.env.DISCORD_WEBHOOK_URL || '').trim();

  if (!args.dryRun && !webhookUrl) {
    console.log('[discord] DISCORD_WEBHOOK_URL secret is not set — skipping Discord notification.');
    return;
  }

  let release;
  if (args.notesFile) {
    release = {
      name: `Thornkeep: Age of Embers ${args.tag || 'Preview'}`.trim(),
      tag_name: args.tag || 'preview',
      html_url: `https://github.com/${args.repo}/releases`,
      body: fs.readFileSync(args.notesFile, 'utf8'),
      assets: [],
      published_at: new Date().toISOString(),
    };
  } else {
    release = await fetchRelease(args.repo, args.tag);
  }

  const payloads = buildWebhookPayloads(release);

  if (args.dryRun) {
    console.log(JSON.stringify(payloads.length === 1 ? payloads[0] : payloads, null, 2));
    return;
  }

  let totalEmbeds = 0;
  for (let i = 0; i < payloads.length; i++) {
    if (i > 0) {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    const payload = payloads[i];
    totalEmbeds += payload.embeds.length;
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errBody = (await res.text().catch(() => '')).slice(0, 500);
      throw new Error(
        `Discord webhook POST failed with HTTP ${res.status} ${res.statusText} (message ${i + 1}/${payloads.length})${errBody ? `: ${errBody}` : ''}`
      );
    }
  }

  console.log(
    `[discord] Posted release notes for ${release.tag_name || args.tag || 'latest'} (${payloads.length} message${payloads.length > 1 ? 's' : ''}, ${totalEmbeds} embed${totalEmbeds > 1 ? 's' : ''}).`
  );
}

main().catch((err) => {
  console.error(`[discord] Error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
