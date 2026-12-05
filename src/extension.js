import * as AppDisplay from "resource:///org/gnome/shell/ui/appDisplay.js";
import { Extension } from "resource:///org/gnome/shell/extensions/extension.js";
import { createSearchWrapper } from "./search.js";

export default class TranscodeAppSearchExtension extends Extension {
  enable() {
    if (this._patch) return;

    const provider = AppDisplay.AppSearchProvider.prototype;
    const original = provider.getInitialResultSet;
    if (typeof original !== "function") {
      throw new Error("Unsupported GNOME application search provider");
    }

    const settings = this.getSettings();
    const state = { active: true };
    const wrapper = createSearchWrapper(original, settings, () => state.active);
    this._patch = { provider, original, wrapper, state };
    provider.getInitialResultSet = wrapper;
  }

  disable() {
    if (!this._patch) return;

    const { provider, original, wrapper, state } = this._patch;
    state.active = false;
    // Do not overwrite another extension's subsequent patch.
    if (provider.getInitialResultSet === wrapper) {
      provider.getInitialResultSet = original;
    }
    this._patch = null;
  }
}
