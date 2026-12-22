// Runs inside the disposable GNOME Shell 51 session, never packaged.
import Gio from 'gi://Gio';
import {AppSearchProvider} from 'resource:///org/gnome/shell/ui/appDisplay.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as Scripting from 'resource:///org/gnome/shell/ui/scripting.js';

export const METRICS = {};
const uuid = 'transcode-appsearch@vyachean.github.io';
const id = 'transcode-fixture.desktop';
function assert(condition, message) {
    if (!condition)
        throw new Error(message);
}
async function until(predicate, description) {
    for (let i = 0; i < 100; i++) {
        if (predicate()) return;
        await Scripting.sleep(100);
    }
    throw new Error(`Timed out: ${description}`);
}
export async function run() {
    await until(() => Number(Main.extensionManager.lookup(uuid)?.state) === 1, 'extension enabled');
    assert(Main.extensionManager.disableExtension(uuid), 'disable rejected');
    await until(() => Number(Main.extensionManager.lookup(uuid)?.state) === 2, 'extension disabled');
    const original = AppSearchProvider.prototype.getInitialResultSet;
    const provider = new AppSearchProvider();
    await until(() => provider._parentalControlsManager.initialized, 'parental controls');
    const search = terms => provider.getInitialResultSet([terms], new Gio.Cancellable());
    const native = await search('transcodefixture');
    assert(native.includes(id), `fixture missing from native search: ${native}`);
    const miss = await search('transcodefixturx');
    assert(!miss.includes(id), 'fallback query already matched natively');
    assert(Main.extensionManager.enableExtension(uuid), 'enable rejected');
    await until(() => Number(Main.extensionManager.lookup(uuid)?.state) === 1, 'extension re-enabled');
    assert(AppSearchProvider.prototype.getInitialResultSet !== original, 'override missing');
    const enabled = await search('transcodefixture');
    assert(JSON.stringify(enabled) === JSON.stringify(native), 'native results changed');
    const fallback = await search('transcodefixturx');
    assert(fallback.includes(id), `fallback missing fixture: ${fallback}`);
    assert(Main.extensionManager.disableExtension(uuid), 'disable rejected');
    await until(() => Number(Main.extensionManager.lookup(uuid)?.state) === 2, 'extension disabled again');
    assert(AppSearchProvider.prototype.getInitialResultSet === original, 'original method not restored');
    assert(JSON.stringify(await search('transcodefixturx')) === JSON.stringify(miss), 'fallback persists after disable');
    assert(Main.extensionManager.enableExtension(uuid), 'second enable rejected');
    await until(() => Number(Main.extensionManager.lookup(uuid)?.state) === 1, 'extension enabled a second time');
    assert(AppSearchProvider.prototype.getInitialResultSet !== original, 'second override missing');
    const enabledAgain = await search('transcodefixture');
    assert(JSON.stringify(enabledAgain) === JSON.stringify(native), 'native results changed after second enable');
    const fallbackAgain = await search('transcodefixturx');
    assert(fallbackAgain.includes(id), `fallback missing after second enable: ${fallbackAgain}`);
    assert(Main.extensionManager.disableExtension(uuid), 'second disable rejected');
    await until(() => Number(Main.extensionManager.lookup(uuid)?.state) === 2, 'extension disabled a second time');
    assert(AppSearchProvider.prototype.getInitialResultSet === original, 'original method not restored after second disable');
    assert(JSON.stringify(await search('transcodefixturx')) === JSON.stringify(miss), 'fallback persists after second disable');
    print('TRANSCODE_SHELL_SMOKE_OK');
}
