const { Gio, GLib, St } = imports.gi;
const ByteArray = imports.byteArray;
const Main = imports.ui.main;
const MessageTray = imports.ui.messageTray;

var schema = 'org.yhwh.cinnamon';

function asset(...names) {
    return GLib.build_filenamev([global.datadir, 'yhwh', ...names]);
}

function readJson(name) {
    const [, bytes] = GLib.file_get_contents(asset(name));
    return JSON.parse(ByteArray.toString(bytes));
}

function openFile(path) {
    const uri = Gio.File.new_for_path(path).get_uri();
    Gio.AppInfo.launch_default_for_uri(uri, global.create_app_launch_context());
}

function announce(letter) {
    const source = new MessageTray.SystemNotificationSource();
    source.title = '𐤉𐤄𐤅𐤄';
    Main.messageTray.add(source);
    const icon = new St.Icon({ icon_name: 'mail-unread-symbolic', icon_type: St.IconType.SYMBOLIC });
    const notification = new MessageTray.Notification(source, letter.title, 'A letter in your desktop inbox', { icon });
    notification.connect('clicked', () => openFile(letter.path));
    source.notify(notification);
}

function start() {
    const settings = new Gio.Settings({ schema_id: schema });
    const background = new Gio.Settings({ schema_id: 'org.cinnamon.desktop.background' });

    function updateWallpaper() {
        if (!settings.get_boolean('mode-wallpaper'))
            return;
        const filename = settings.get_string('mode') === 'exodus' ? 'sinai.png' : 'wadi-el-hol.jpg';
        const uri = Gio.File.new_for_path(asset('wallpapers', filename)).get_uri();
        background.set_string('picture-uri', uri);
        background.set_string('picture-options', 'zoom');
    }

    let delivering = false;
    function checkInbox() {
        if (delivering || !settings.get_boolean('inbox-enabled'))
            return;
        const mode = settings.get_string('mode');
        const interval = settings.get_int('inbox-interval');
        try {
            const process = Gio.Subprocess.new([
                asset('inbox.py'), '--mode', mode, '--interval', String(interval),
            ], Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE);
            delivering = true;
            process.communicate_utf8_async(null, null, (child, result) => {
                delivering = false;
                try {
                    const [, stdout, stderr] = child.communicate_utf8_finish(result);
                    if (!child.get_successful())
                        throw new Error(stderr.trim());
                    if (stdout.trim() && settings.get_boolean('inbox-notifications'))
                        announce(JSON.parse(stdout));
                } catch (error) {
                    global.logError('YHWH inbox: ' + error);
                }
            });
        } catch (error) {
            global.logError('YHWH inbox: ' + error);
        }
    }

    settings.connect('changed::mode', () => {
        updateWallpaper();
        checkInbox();
    });
    settings.connect('changed::mode-wallpaper', updateWallpaper);
    settings.connect('changed::inbox-enabled', checkInbox);
    settings.connect('changed::inbox-interval', checkInbox);
    updateWallpaper();
    GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 15, () => {
        checkInbox();
        return GLib.SOURCE_CONTINUE;
    });
}
