const Applet = imports.ui.applet;
const PopupMenu = imports.ui.popupMenu;
const Gio = imports.gi.Gio;
const GLib = imports.gi.GLib;
const Util = imports.misc.util;
const Yhwh = imports.ui.yhwh;

class MediaApplet extends Applet.IconApplet {
    constructor(orientation, panelHeight, instanceId) {
        super(orientation, panelHeight, instanceId);
        this.settings = new Gio.Settings({ schema_id: Yhwh.schema });
        this.modes = Yhwh.readJson('modes.json');
        this.songs = Yhwh.readJson('songs.json');
        this.set_applet_icon_symbolic_name('media-playback-start-symbolic');
        this.set_applet_tooltip('YHWH Songs');
        this.menu = new Applet.AppletPopupMenu(this, orientation);
        this.manager = new PopupMenu.PopupMenuManager(this);
        this.manager.addMenu(this.menu);
        this.modeSong = this.menu.addAction('', () => {
            const mode = this.currentMode();
            if (mode?.song)
                this.play(mode.song);
        });
        this.modeSongLink = this.menu.addAction('Open mode song in browser', () => {
            const song = this.currentMode()?.song;
            if (song)
                Gio.AppInfo.launch_default_for_uri(song, global.create_app_launch_context());
        });
        this.menu.addAction('Open player', () => this.play());
        const songbook = new PopupMenu.PopupSubMenuMenuItem('Songbook');
        this.menu.addMenuItem(songbook);
        for (const song of this.songs)
            songbook.menu.addAction(song.label, () => this.play(song.url));
        this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
        this.menu.addAction('Sound settings', () => Util.spawn(['cinnamon-settings', 'sound']));
        this.changedIds = [
            this.settings.connect('changed::show-media', () => this.update()),
            this.settings.connect('changed::mode', () => this.update()),
            global.settings.connect('changed::panel-edit-mode', () => this.update()),
        ];
        this.update();
    }

    currentMode() {
        return this.modes.find(mode => mode.id === this.settings.get_string('mode'));
    }

    play(url) {
        const player = GLib.getenv('YHWH_MEDIA') || 'celluloid';
        Util.spawn(url ? [player, '--', url] : [player]);
    }

    update() {
        const mode = this.currentMode();
        this.modeSong.actor.visible = Boolean(mode?.song);
        this.modeSongLink.actor.visible = Boolean(mode?.song);
        this.modeSong.label.text = mode ? 'Play ' + mode.label + ' song' : '';
        this.actor.visible = this.settings.get_boolean('show-media') ||
            global.settings.get_boolean('panel-edit-mode');
    }

    on_applet_clicked() {
        this.menu.toggle();
    }

    on_applet_removed_from_panel() {
        this.settings.disconnect(this.changedIds[0]);
        this.settings.disconnect(this.changedIds[1]);
        global.settings.disconnect(this.changedIds[2]);
        this.menu.destroy();
    }
}

function main(metadata, orientation, panelHeight, instanceId) {
    return new MediaApplet(orientation, panelHeight, instanceId);
}
