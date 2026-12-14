const ByteArray = imports.byteArray;
const Clutter = imports.gi.Clutter;
const Gio = imports.gi.Gio;
const GLib = imports.gi.GLib;
const Pango = imports.gi.Pango;
const St = imports.gi.St;

const Desklet = imports.ui.desklet;
const Main = imports.ui.main;
const Util = imports.misc.util;

class AbeDesklet extends Desklet.Desklet {
    constructor(metadata, id) {
        super(metadata, id);

        const modesPath = GLib.build_filenamev([metadata.path, '..', '..', 'yhwh', 'modes.json']);
        const [, contents] = GLib.file_get_contents(modesPath);
        this._modes = JSON.parse(ByteArray.toString(contents));
        this._settings = new Gio.Settings({schema_id: 'org.yhwh.cinnamon'});

        const desktop = GLib.get_user_special_dir(GLib.UserDirectory.DIRECTORY_DESKTOP)
            || GLib.build_filenamev([GLib.get_home_dir(), 'Desktop']);
        this._inbox = GLib.build_filenamev([desktop, 'inbox']);

        const card = new St.BoxLayout({style_class: 'abe-desklet', vertical: true});
        const masthead = new St.BoxLayout({style_class: 'abe-desklet-masthead'});
        masthead.add_child(new St.Label({text: '𐤉𐤄𐤅𐤄', style_class: 'abe-desklet-mark'}));
        this._modeLabel = new St.Label({style_class: 'abe-desklet-mode', y_align: Clutter.ActorAlign.CENTER});
        masthead.add_child(this._modeLabel);
        card.add_child(masthead);

        this._aside = new St.Label({style_class: 'abe-desklet-aside'});
        this._aside.clutter_text.set_line_wrap(true);
        this._aside.clutter_text.set_ellipsize(Pango.EllipsizeMode.NONE);
        card.add_child(this._aside);

        this._reminder = new St.Label({text: _('YHWH needs a house.'), style_class: 'abe-desklet-reminder'});
        card.add_child(this._reminder);

        const inbox = new St.Button({
            label: _('Open Inbox'),
            style_class: 'abe-desklet-inbox',
            x_align: Clutter.ActorAlign.START,
            can_focus: true,
        });
        inbox.connect('clicked', () => this._openInbox());
        card.add_child(inbox);

        this.setContent(card);
        this._menu.addSettingsAction(_('Letter settings'), 'notifications');
        this._menu.addSettingsAction(_('Desktop settings'), 'desktop');
        this._changed = this._settings.connect('changed', () => this._update());
        this._update();
    }

    _update() {
        const id = this._settings.get_string('mode');
        const mode = this._modes.find(mode => mode.id === id);
        this._modeLabel.set_text(mode.label);
        this._aside.set_text(mode.aside);
        this._reminder.visible = mode.name !== null && this._settings.get_boolean('house-reminder');
    }

    _openInbox() {
        if (GLib.mkdir_with_parents(this._inbox, 0o700) !== 0) {
            Main.notifyError(_('Could not open the desktop inbox'), this._inbox);
            return;
        }
        Util.spawn(['yhwh-nemo', this._inbox]);
    }

    on_desklet_removed() {
        this._settings.disconnect(this._changed);
    }
}

function main(metadata, id) {
    return new AbeDesklet(metadata, id);
}
