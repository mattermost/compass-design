import type { Plugin } from 'vite';

const COMPASS_ICON_COMPONENT =
  /^@mattermost\/compass-icons\/components\/[^/]+$/;
const UNWRAPPED_ICON_PREFIX = '\0compass-icon-unwrapped:';

/**
 * compass-icons components are CommonJS (`exports.default = Icon`). Vite 8
 * resolves a default import of CJS to the whole `module.exports` object, so
 * `<Icon />` would render an object (React error #130). Re-export the real
 * component from a virtual module so only these imports are affected, instead
 * of the deprecated global `legacy.inconsistentCjsInterop` flag.
 */
export function unwrapCompassIconsDefault(): Plugin {
  return {
    name: 'unwrap-compass-icons-default',
    enforce: 'pre',
    async resolveId(source, importer) {
      if (importer?.startsWith(UNWRAPPED_ICON_PREFIX)) return;
      const bare = source.endsWith('.js') ? source.slice(0, -3) : source;
      if (!COMPASS_ICON_COMPONENT.test(bare)) return;
      const resolved = await this.resolve(bare, importer, { skipSelf: true });
      if (!resolved) return;
      return UNWRAPPED_ICON_PREFIX + resolved.id;
    },
    load(id) {
      if (!id.startsWith(UNWRAPPED_ICON_PREFIX)) return;
      const file = JSON.stringify(id.slice(UNWRAPPED_ICON_PREFIX.length));
      return `import mod from ${file};\nexport default mod && mod.default ? mod.default : mod;\n`;
    },
  };
}
