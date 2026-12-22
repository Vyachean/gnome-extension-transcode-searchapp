// Runs inside the disposable GNOME Shell 51 session, never packaged.
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import {AppSearchProvider} from 'resource:///org/gnome/shell/ui/appDisplay.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as Scripting from 'resource:///org/gnome/shell/ui/scripting.js';

const uuid = 'transcode-appsearch@vyachean.github.io';
const id = 'transcode-fixture-firefox.desktop';
export const METRICS = {};
function assert(condition, message) { if (!condition) throw new Error(message); }
async function until(predicate, description) {
    for (let i = 0; i < 150; i++) {
        if (predicate()) return;
        await Scripting.sleep(100);
    }
    throw new Error(`Timed out: ${typeof description === 'function' ? description() : description}`);
}
function overviewDiagnostics(query) {
    const view = Main.overview.searchController._searchResults;
    const provider = view._providers.find(p => p.id === 'applications');
    let configuredSources = [];
    try { configuredSources = sources().get_value('sources').deep_unpack(); } catch (error) { configuredSources = [String(error)]; }
    const nativeResults = provider?._results?.map(result => typeof result === 'string' ? result : result.get_id?.() ?? String(result)) ?? [];
    return `query=${JSON.stringify(query)} terms=${JSON.stringify(view.terms)} nativeResults=${JSON.stringify(nativeResults)} visibleIds=${JSON.stringify(visibleIds())} sources=${JSON.stringify(configuredSources)}`;
}
const sources = () => new Gio.Settings({schema_id: 'org.gnome.desktop.input-sources'});
function visibleIds() {
    const view = Main.overview.searchController._searchResults;
    const provider = view._providers.find(p => p.id === 'applications');
    return provider?.display?._grid?.get_children().filter(actor => actor.mapped && actor.app)
        .map(actor => actor.app.get_id()) ?? [];
}
async function overviewSearch(query, expected, absent = false) {
    Main.overview.show();
    await until(() => Main.overview.visible && Main.overview.searchEntry.mapped, 'Overview visible');
    const view = Main.overview.searchController._searchResults;
    Main.overview.searchEntry.set_text('');
    await until(() => !view.searchInProgress && view.terms.length === 0 && visibleIds().length === 0, 'Overview reset');
    Main.overview.searchEntry.set_text(query);
    await until(() => !view.searchInProgress && view.terms.join(' ') === query, `completed Overview search ${query}`);
    await until(() => absent ? !visibleIds().includes(expected) : visibleIds().includes(expected), () => `Overview result ${expected} for ${query}; ${overviewDiagnostics(query)}`);
    return [...visibleIds()];
}
export async function run() {
    await until(() => Number(Main.extensionManager.lookup(uuid)?.state) === 1, 'original enabled state');
    Main.extensionManager.disableExtension(uuid);
    await until(() => Number(Main.extensionManager.lookup(uuid)?.state) === 2, 'extension disabled before baseline capture');
    const original = AppSearchProvider.prototype.getInitialResultSet;
    const input = sources();
    const oldSources = input.get_value('sources');
    let settings;
    let oldLayout;
    let oldTypo;
    const provider = Main.overview.searchController._searchResults._providers.find(p => p.id === 'applications');
    await until(() => provider._parentalControlsManager.initialized, 'parental controls');
    try {
        await until(() => Number(Main.extensionManager.lookup(uuid)?.state) === 2, 'disabled for baseline');
        settings = Main.extensionManager.lookup(uuid).stateObj.getSettings();
        oldLayout = settings.get_boolean('layout-search');
        oldTypo = settings.get_boolean('typo-search');
        settings.set_boolean('layout-search', true);
        settings.set_boolean('typo-search', false);
        input.set_value('sources', new GLib.Variant('a(ss)', [['xkb', 'us'], ['xkb', 'ru'], ['xkb', 'ua']]));
        Main.extensionManager.enableExtension(uuid);
        await until(() => Number(Main.extensionManager.lookup(uuid)?.state) === 1, 'extension enabled');
        const native = await overviewSearch('Transcode Firefox Fixture', id);
        assert(native.includes(id), 'native fixture missing');
        print('TRANSCODE_CASE native-overview OK');

        Main.extensionManager.disableExtension(uuid);
        await until(() => Number(Main.extensionManager.lookup(uuid)?.state) === 2, 'native ordering baseline disabled');
        const directUkrainian = await overviewSearch('Зміст', 'transcode-fixture-uk.desktop');
        assert(directUkrainian.includes('transcode-fixture-uk.desktop'), 'native Ukrainian fixture is not indexed');
        const wrongNative = await provider.getInitialResultSet(['pvscn'], new Gio.Cancellable());
        assert(!wrongNative.includes('transcode-fixture-uk.desktop'), `native provider unexpectedly matched pvscn: ${JSON.stringify(wrongNative)}`);
        const wrongOverview = await overviewSearch('pvscn', 'transcode-fixture-uk.desktop', true);
        assert(!wrongOverview.includes('transcode-fixture-uk.desktop'), 'native Overview unexpectedly matched pvscn');
        print('TRANSCODE_CASE native-ukrainian OK');
        const baselineOrder = await overviewSearch('Transcode Firefox', id);
        assert(baselineOrder.includes('transcode-fixture-friends.desktop'), 'second native ordering fixture absent');
        Main.extensionManager.enableExtension(uuid);
        await until(() => Number(Main.extensionManager.lookup(uuid)?.state) === 1, 'native ordering extension enabled');
        const ordered = await overviewSearch('Transcode Firefox', id);
        assert(JSON.stringify(ordered) === JSON.stringify(baselineOrder), `native ordering changed: ${baselineOrder} -> ${ordered}`);
        print('TRANSCODE_CASE native-ordering OK');
        const converted = await overviewSearch('ашкуащч', id);
        assert(converted.includes(id), 'Russian conversion absent in Overview');
        print('TRANSCODE_CASE russian-layout OK');
        input.set_value('sources', new GLib.Variant('a(ss)', [['xkb', 'us'], ['xkb', 'ua']]));
        settings.set_boolean('typo-search', false);
        const ukrainianMistype = await overviewSearch('pvscn', 'transcode-fixture-uk.desktop');
        assert(ukrainianMistype.includes('transcode-fixture-uk.desktop'), 'US to Ukrainian native correction missing');
        await overviewSearch('Зміст', 'transcode-fixture-uk.desktop');
        print('TRANSCODE_CASE ukrainian-layout OK');

        input.set_value('sources', new GLib.Variant('a(ss)', [['xkb', 'us'], ['xkb', 'ru'], ['xkb', 'ru+phonetic']]));
        const phoneticBaseline = await overviewSearch('Fable', 'transcode-fixture-variant.desktop');
        assert(phoneticBaseline.includes('transcode-fixture-variant.desktop'), 'native Fable baseline missing');
        await overviewSearch('фабле', 'transcode-fixture-variant.desktop');
        print('TRANSCODE_CASE phonetic-layout OK');

        input.set_value('sources', new GLib.Variant('a(ss)', [['xkb', 'us'], ['xkb', 'ru'], ['xkb', 'ua'], ['xkb', 'ru+phonetic']]));
        const combinedMaps = await overviewSearch('фабле', 'transcode-fixture-variant.desktop');
        print(`TRANSCODE_CASE combined-maps query=фабле candidates=bounded-native-fallback maxExtraSearches=3 visibleIds=${JSON.stringify(combinedMaps)}`);
        input.set_value('sources', new GLib.Variant('a(ss)', [['xkb', 'us'], ['xkb', 'ru']]));
        await Scripting.sleep(300);
        await overviewSearch('ашкуащч', id);
        print('TRANSCODE_CASE variant OK');
        settings.set_boolean('typo-search', true);
        await overviewSearch('Transcode Firefoz Fixture', id);
        await overviewSearch('ашкаущч', id);
        print('TRANSCODE_CASE typo-and-layout OK');
        settings.set_boolean('typo-search', false);
        await overviewSearch('ашкуащч', id);
        input.set_value('sources', new GLib.Variant('a(ss)', [['xkb', 'us']]));
        await Scripting.sleep(300);
        await overviewSearch('ашкуащч', id, true);
        input.set_value('sources', new GLib.Variant('a(ss)', [['xkb', 'us'], ['xkb', 'ru']]));
        await Scripting.sleep(300);
        await overviewSearch('ашкуащч', id);
        print('TRANSCODE_CASE source-change OK');
        settings.set_boolean('layout-search', false);
        await overviewSearch('ашкуащч', id, true);
        settings.set_boolean('layout-search', true);
        await overviewSearch('ашкуащч', id);
        print('TRANSCODE_CASE preference-toggle OK');
        settings.set_boolean('typo-search', true);
        await overviewSearch('Transcode Firefoz Fixture', id);
        Main.overview.searchEntry.set_text('');
        await until(() => !Main.overview.searchController._searchResults.searchInProgress && visibleIds().length === 0, 'rapid input reset');
        Main.overview.searchEntry.set_text('Fable');
        await until(() => !Main.overview.searchController._searchResults.searchInProgress &&
            Main.overview.searchController._searchResults.terms.join(' ') === 'Fable' &&
            visibleIds().includes('transcode-fixture-variant.desktop'), 'rapid input first visible result');
        Main.overview.searchEntry.set_text('Transcode Firefox Friends');
        Main.overview.searchEntry.set_text('Transcode Firefox Fixture');
        await until(() => !Main.overview.searchController._searchResults.searchInProgress &&
            Main.overview.searchController._searchResults.terms.join(' ') === 'Transcode Firefox Fixture' && visibleIds().includes(id), 'rapid input final result');
        assert(!visibleIds().includes('transcode-fixture-variant.desktop') &&
            !visibleIds().includes('transcode-fixture-friends.desktop'), 'stale rapid-input actors remain visible');
        print('TRANSCODE_CASE rapid-input OK');

        Main.extensionManager.disableExtension(uuid);
        await until(() => Number(Main.extensionManager.lookup(uuid)?.state) === 2, 'disabled for negative search');
        await overviewSearch('Transcode Firefoz Fixture', id, true);
        Main.extensionManager.enableExtension(uuid);
        await until(() => Number(Main.extensionManager.lookup(uuid)?.state) === 1, 'enabled after negative search');
        await overviewSearch('Transcode Firefoz Fixture', id);
        print('TRANSCODE_CASE enabled-state OK');

        settings.set_boolean('typo-search', true);
        await overviewSearch('Transcode Firefox Fixture', id);
        await overviewSearch('ашкуащч', id);
        await overviewSearch('Transcode Firefoz Fixture', id);
        await overviewSearch('ашкаущч', id);
        const denied = provider._parentalControlsManager.shouldShowApp;
        provider._parentalControlsManager.shouldShowApp = app => app.get_id() !== id && denied.call(provider._parentalControlsManager, app);
        try {
            await overviewSearch('Transcode Firefox Fixture', id, true);
            await overviewSearch('ашкуащч', id, true);
            await overviewSearch('Transcode Firefoz Fixture', id, true);
            await overviewSearch('ашкаущч', id, true);
        } finally { provider._parentalControlsManager.shouldShowApp = denied; }
        print('TRANSCODE_CASE policy-filter OK');

        await overviewSearch('Transcode Firefox Fixture', id);
        const samples = {on: [], off: []};
        const time = () => GLib.get_monotonic_time() / 1000;
        for (let i = 0; i < 12; i++) {
            for (const mode of ['on', 'off']) {
                if (mode === 'off') Main.extensionManager.disableExtension(uuid);
                else if (Number(Main.extensionManager.lookup(uuid)?.state) !== 1) Main.extensionManager.enableExtension(uuid);
                await until(() => Number(Main.extensionManager.lookup(uuid)?.state) === (mode === 'on' ? 1 : 2), `${mode} extension`);
                const start = time();
                const results = await provider.getInitialResultSet(['Transcode', 'Firefox', 'Fixture'], new Gio.Cancellable());
                assert(results.includes(id), `${mode} timing sample missed native fixture`);
                samples[mode].push(time() - start);
            }
        }
        const sorted = xs => [...xs].sort((a, b) => a - b);
        const median = xs => sorted(xs)[Math.floor(xs.length / 2)];
        const p95 = xs => sorted(xs)[Math.ceil(xs.length * .95) - 1];
        assert(median(samples.on) <= median(samples.off) * 5 + 100, 'enabled search latency exceeded 5x native plus 100ms');
        print(`TRANSCODE_TIMING count=${samples.on.length} enabled_median_ms=${median(samples.on).toFixed(2)} enabled_p95_ms=${p95(samples.on).toFixed(2)} native_median_ms=${median(samples.off).toFixed(2)} native_p95_ms=${p95(samples.off).toFixed(2)}`);

        for (let i = 0; i < 3; i++) {
            Main.extensionManager.disableExtension(uuid);
            await until(() => Number(Main.extensionManager.lookup(uuid)?.state) === 2, 'disabled');
            assert(AppSearchProvider.prototype.getInitialResultSet === original, 'original method not restored');
            Main.extensionManager.enableExtension(uuid);
            await until(() => Number(Main.extensionManager.lookup(uuid)?.state) === 1, 're-enabled');
            assert(AppSearchProvider.prototype.getInitialResultSet !== original, 'override not installed');
        }
        Main.overview.hide();
        await Scripting.sleep(300);
        await overviewSearch('Transcode Firefox Fixture', id);
        print('TRANSCODE_CASE lifecycle OK');
    } finally {
        if (Number(Main.extensionManager.lookup(uuid)?.state) !== 1)
            Main.extensionManager.enableExtension(uuid);
        await until(() => Number(Main.extensionManager.lookup(uuid)?.state) === 1, 'restore enabled extension');
        input.set_value('sources', oldSources);
        settings.set_boolean('layout-search', oldLayout);
        settings.set_boolean('typo-search', oldTypo);
    }
    print('TRANSCODE_SHELL_ACCEPTANCE_OK');
    print('TRANSCODE_SHELL_SMOKE_OK');
}
