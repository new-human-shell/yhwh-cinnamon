const Applet = imports.ui.applet;
const PopupMenu = imports.ui.popupMenu;
const Gio = imports.gi.Gio;
const Yhwh = imports.ui.yhwh;

class LevelApplet extends Applet.TextApplet {
    constructor(orientation, panelHeight, instanceId) {
        super(orientation, panelHeight, instanceId);
        this.settings = new Gio.Settings({ schema_id: Yhwh.schema });
        this.modes = Yhwh.readJson('modes.json');
        this.maximum = Math.max(...this.modes.map(mode => mode.energy));
        this.menu = new Applet.AppletPopupMenu(this, orientation);
        this.manager = new PopupMenu.PopupMenuManager(this);
        this.manager.addMenu(this.menu);
        this.caption = new PopupMenu.PopupMenuItem('', { reactive: false });
        this.caption.label.set_style('color: #f3d6b3; font-weight: bold;');
        this.menu.addMenuItem(this.caption);
        this.slider = new PopupMenu.PopupSliderMenuItem(0);
        this.slider.actor.set_accessible_name('YHWH-ness');
        this.slider.actor.set_width(230);
        this.menu.addMenuItem(this.slider);
        this.slider.connect('value-changed', (_slider, value) => {
            const energy = value * this.maximum;
            const closest = this.modes.reduce((best, mode) =>
                Math.abs(mode.energy - energy) < Math.abs(best.energy - energy) ? mode : best);
            this.settings.set_string('mode', closest.id);
        });
        this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
        this.choices = this.modes.map(mode =>
            this.menu.addAction(mode.label, () => this.settings.set_string('mode', mode.id)));
        this.changedId = this.settings.connect('changed::mode', () => this.update());
        this.update();
    }

    update() {
        const id = this.settings.get_string('mode');
        const index = Math.max(0, this.modes.findIndex(mode => mode.id === id));
        const mode = this.modes[index];
        this.set_applet_label('𐤉 ' + mode.energy);
        this.set_applet_tooltip('YHWH-ness · ' + mode.label);
        this.caption.label.text = 'YHWH-ness · ' + mode.label + ' · ' + mode.energy;
        this.choices.forEach((choice, i) => choice.setShowDot(i === index));
        if (!this.menu.isOpen)
            this.slider.setValue(mode.energy / this.maximum);
    }

    on_applet_clicked() {
        this.update();
        this.menu.toggle();
    }

    on_applet_removed_from_panel() {
        this.settings.disconnect(this.changedId);
        this.menu.destroy();
    }
}

function main(metadata, orientation, panelHeight, instanceId) {
    return new LevelApplet(orientation, panelHeight, instanceId);
}
