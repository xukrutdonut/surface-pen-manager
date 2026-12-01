/* prefs.js
 *
 * Surface Pen Manager Preferences
 * Interfaz de configuración para la extensión
 */

import Adw from 'gi://Adw';
import Gtk from 'gi://Gtk';
import Gio from 'gi://Gio';

import {ExtensionPreferences, gettext as _} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export default class SurfacePenManagerPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        // Crear página principal
        const page = new Adw.PreferencesPage({
            title: _('Surface Pen Manager'),
            icon_name: 'input-tablet-symbolic',
        });
        window.add(page);

        // Grupo de sensibilidad
        const sensitivityGroup = new Adw.PreferencesGroup({
            title: _('Configuración de Sensibilidad'),
            description: _('Ajustar la respuesta y comportamiento del Surface Pen'),
        });
        page.add(sensitivityGroup);

        // Configuración de presión
        const pressureRow = new Adw.SpinRow({
            title: _('Sensibilidad de Presión'),
            subtitle: _('Nivel de respuesta a la presión del stylus (1=baja, 10=alta)'),
            adjustment: new Gtk.Adjustment({
                lower: 1,
                upper: 10,
                step_increment: 1,
                page_increment: 1,
                value: 5,
            }),
        });
        sensitivityGroup.add(pressureRow);

        // Configuración de velocidad
        const velocityRow = new Adw.SpinRow({
            title: _('Velocidad del Cursor'),
            subtitle: _('Velocidad de movimiento del cursor (1=lenta, 10=rápida)'),
            adjustment: new Gtk.Adjustment({
                lower: 1,
                upper: 10,
                step_increment: 1,
                page_increment: 1,
                value: 10,
            }),
        });
        sensitivityGroup.add(velocityRow);

        // Configuración general
        const generalSensitivityRow = new Adw.SpinRow({
            title: _('Sensibilidad General'),
            subtitle: _('Sensibilidad general del dispositivo (1=baja, 10=alta)'),
            adjustment: new Gtk.Adjustment({
                lower: 1,
                upper: 10,
                step_increment: 1,
                page_increment: 1,
                value: 5,
            }),
        });
        sensitivityGroup.add(generalSensitivityRow);

        // Grupo de sistema
        const systemGroup = new Adw.PreferencesGroup({
            title: _('Configuración del Sistema'),
            description: _('Opciones de funcionamiento y notificaciones'),
        });
        page.add(systemGroup);

        // Auto iniciar iptsd
        const autoStartRow = new Adw.SwitchRow({
            title: _('Iniciar iptsd Automáticamente'),
            subtitle: _('Iniciar el driver Surface Pen al habilitar la extensión'),
        });
        systemGroup.add(autoStartRow);

        // Mostrar notificaciones
        const notificationsRow = new Adw.SwitchRow({
            title: _('Mostrar Notificaciones'),
            subtitle: _('Recibir notificaciones al cambiar configuraciones'),
        });
        systemGroup.add(notificationsRow);

        // Intervalo de actualización
        const updateIntervalRow = new Adw.SpinRow({
            title: _('Intervalo de Actualización'),
            subtitle: _('Frecuencia de verificación del estado (en segundos)'),
            adjustment: new Gtk.Adjustment({
                lower: 1,
                upper: 30,
                step_increment: 1,
                page_increment: 5,
                value: 5,
            }),
        });
        systemGroup.add(updateIntervalRow);

        // Grupo de herramientas
        const toolsGroup = new Adw.PreferencesGroup({
            title: _('Herramientas y Diagnóstico'),
            description: _('Utilidades para configurar y diagnosticar el Surface Pen'),
        });
        page.add(toolsGroup);

        // Botón de calibración
        const calibrateRow = new Adw.ActionRow({
            title: _('Calibrar Surface Pen'),
            subtitle: _('Abrir herramienta de calibración del área de trabajo'),
        });
        
        const calibrateButton = new Gtk.Button({
            label: _('Calibrar'),
            valign: Gtk.Align.CENTER,
            css_classes: ['suggested-action'],
        });
        
        calibrateButton.connect('clicked', () => {
            this._executeCommand(['/home/arkantu/configure_surface_pen_sensitivity.sh', 'calibrate']);
        });
        
        calibrateRow.add_suffix(calibrateButton);
        calibrateRow.set_activatable_widget(calibrateButton);
        toolsGroup.add(calibrateRow);

        // Botón de reset
        const resetRow = new Adw.ActionRow({
            title: _('Restaurar Configuración'),
            subtitle: _('Volver a los valores por defecto del Surface Pen'),
        });
        
        const resetButton = new Gtk.Button({
            label: _('Restaurar'),
            valign: Gtk.Align.CENTER,
            css_classes: ['destructive-action'],
        });
        
        resetButton.connect('clicked', () => {
            this._showResetDialog(window, () => {
                this._executeCommand(['/home/arkantu/configure_surface_pen_sensitivity.sh', 'reset']);
                // Restaurar valores en la interfaz
                pressureRow.set_value(5);
                velocityRow.set_value(10);
                generalSensitivityRow.set_value(5);
            });
        });
        
        resetRow.add_suffix(resetButton);
        resetRow.set_activatable_widget(resetButton);
        toolsGroup.add(resetRow);

        // Estado del sistema
        const statusRow = new Adw.ActionRow({
            title: _('Estado del Sistema'),
            subtitle: _('Ver información detallada del Surface Pen'),
        });
        
        const statusButton = new Gtk.Button({
            label: _('Ver Estado'),
            valign: Gtk.Align.CENTER,
        });
        
        statusButton.connect('clicked', () => {
            this._openTerminal('/home/arkantu/configure_surface_pen_sensitivity.sh show');
        });
        
        statusRow.add_suffix(statusButton);
        statusRow.set_activatable_widget(statusButton);
        toolsGroup.add(statusRow);

        // Conectar con las configuraciones
        const settings = this.getSettings();
        
        settings.bind('pressure-sensitivity', pressureRow, 'value', Gio.SettingsBindFlags.DEFAULT);
        settings.bind('cursor-velocity', velocityRow, 'value', Gio.SettingsBindFlags.DEFAULT);
        settings.bind('general-sensitivity', generalSensitivityRow, 'value', Gio.SettingsBindFlags.DEFAULT);
        settings.bind('auto-start-iptsd', autoStartRow, 'active', Gio.SettingsBindFlags.DEFAULT);
        settings.bind('show-notifications', notificationsRow, 'active', Gio.SettingsBindFlags.DEFAULT);
        settings.bind('update-interval', updateIntervalRow, 'value', Gio.SettingsBindFlags.DEFAULT);

        // Conectar cambios para aplicar configuraciones
        pressureRow.connect('notify::value', () => {
            this._executeCommand(['/home/arkantu/configure_surface_pen_sensitivity.sh', 'pressure', pressureRow.get_value().toString()]);
        });

        velocityRow.connect('notify::value', () => {
            this._executeCommand(['/home/arkantu/configure_surface_pen_sensitivity.sh', 'velocity', velocityRow.get_value().toString()]);
        });

        generalSensitivityRow.connect('notify::value', () => {
            this._executeCommand(['/home/arkantu/configure_surface_pen_sensitivity.sh', 'sensitivity', generalSensitivityRow.get_value().toString()]);
        });
    }

    _executeCommand(command) {
        try {
            const proc = Gio.Subprocess.new(
                command,
                Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE
            );
        } catch (e) {
            console.log('Error executing command:', e);
        }
    }

    _openTerminal(command) {
        try {
            Gio.Subprocess.new(
                ['gnome-terminal', '--', 'bash', '-c', `${command}; echo "Presiona Enter para continuar..."; read`],
                Gio.SubprocessFlags.NONE
            );
        } catch (e) {
            console.log('Error opening terminal:', e);
        }
    }

    _showResetDialog(parent, callback) {
        const dialog = new Adw.MessageDialog({
            transient_for: parent,
            modal: true,
            heading: _('Restaurar Configuración'),
            body: _('¿Estás seguro de que quieres restaurar la configuración del Surface Pen a los valores por defecto?'),
        });

        dialog.add_response('cancel', _('Cancelar'));
        dialog.add_response('reset', _('Restaurar'));
        dialog.set_response_appearance('reset', Adw.ResponseAppearance.DESTRUCTIVE);

        dialog.connect('response', (dialog, response) => {
            if (response === 'reset') {
                callback();
            }
            dialog.close();
        });

        dialog.present();
    }
}