// AssetLoader.js
// Resolves visual definitions by permanent asset ID. Missing artwork safely falls
// back to the renderer's existing procedural placeholders.
export class AssetLoader {
  constructor() {
    this.registry = { schemaVersion: 1, assets: [] };
    this.images = new Map();
  }

  setRegistry(registry) {
    if (!registry || registry.schemaVersion !== 1 || !Array.isArray(registry.assets)) {
      throw new Error("Invalid Abraka Life asset registry.");
    }
    this.registry = registry;
    const active = new Set();
    for (const asset of registry.assets) {
      if (!asset || typeof asset.id !== "string" || !asset.id) continue;
      active.add(asset.id);
      if (!asset.spriteSheet) {
        this.images.delete(asset.id);
        continue;
      }
      const source = /^(https?:|data:|\/)/i.test(asset.spriteSheet)
        ? asset.spriteSheet
        : "./" + asset.spriteSheet.replace(/^\.\//, "");
      const existing = this.images.get(asset.id);
      if (existing?.src === new URL(source, document.baseURI).href) continue;
      const image = new Image();
      image.decoding = "async";
      image.src = source;
      this.images.set(asset.id, image);
    }
    for (const key of this.images.keys()) {
      const assetId = key.split("::")[0];
      if (!active.has(assetId)) this.images.delete(key);
    }
  }

  get(assetId) {
    return this.registry.assets.find(asset => asset.id === assetId) || null;
  }

  getImage(assetId, spriteSheetOverride = "") {
    const asset = this.get(assetId);
    const path = spriteSheetOverride || asset?.spriteSheet;
    if (!path) return null;
    if (!spriteSheetOverride || spriteSheetOverride === asset?.spriteSheet) {
      const image = this.images.get(assetId);
      return image?.complete && image.naturalWidth > 0 ? image : null;
    }
    const key = assetId + "::" + path;
    let image = this.images.get(key);
    if (!image) {
      const source = /^(https?:|data:|\/)/i.test(path) ? path : "./" + path.replace(/^\.\//, "");
      image = new Image(); image.decoding = "async"; image.src = source; this.images.set(key, image);
    }
    return image.complete && image.naturalWidth > 0 ? image : null;
  }
}
