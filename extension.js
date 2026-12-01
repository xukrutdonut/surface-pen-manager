/* extension.js
 *
 * Surface Pen Manager Extension
 * Control y configuración del Surface Pen para GNOME Shell
 */

import GObject from 'gi://GObject';
import St from 'gi://St';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Clutter from 'gi://Clutter';

import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

import {Extension, gettext as _} from 'resource:///org/gnome/shell/extensions/extension.js';

const SurfacePenIndicator = GObject.registerClass(
class SurfacePenIndicator extends PanelMenu.Button {
    _init() {
        super._init(0.0, _('Surface Pen Manager'));
        
        // Icono en el panel
        this.add_child(new St.Icon({
            icon_name: 'input-tablet-symbolic',
            style_class: 'system-status-icon',
        }));
        
        this._buildMenu();
        this._updatePenStatus();
        
        // Actualizar cada 5 segundos
        this._timeoutId = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 5, () => {
            this._updatePenStatus();
            return GLib.SOURCE_CONTINUE;
        });
    }
    
    _buildMenu() {
        // Estado del Surface Pen
        this._statusItem = new PopupMenu.PopupMenuItem(_('Verificando estado...'), {
            reactive: false,
        });
        this.menu.addMenuItem(this._statusItem);
        
        this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
        
        // Controles de sensibilidad
        let sensitivitySubmenu = new PopupMenu.PopupSubMenuMenuItem(_('Sensibilidad de Presión'));
        
        for (let i = 1; i <= 10; i++) {
            let item = new PopupMenu.PopupMenuItem(`Nivel ${i} ${i === 5 ? '(Normal)' : ''}`);
            item.connect('activate', () => {
                this._setPressureSensitivity(i);
            });
            sensitivitySubmenu.menu.addMenuItem(item);
        }
        this.menu.addMenuItem(sensitivitySubmenu);
        
        // Controles de velocidad
        let velocitySubmenu = new PopupMenu.PopupSubMenuMenuItem(_('Velocidad del Cursor'));
        
        for (let i = 1; i <= 10; i++) {
            let item = new PopupMenu.PopupMenuItem(`Velocidad ${i} ${i === 10 ? '(Normal)' : ''}`);
            item.connect('activate', () => {
                this._setCursorVelocity(i);
            });
            velocitySubmenu.menu.addMenuItem(item);
        }
        this.menu.addMenuItem(velocitySubmenu);
        
        this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
        
        // Calibración
        let calibrateItem = new PopupMenu.PopupMenuItem(_('Calibrar Surface Pen'));
        calibrateItem.connect('activate', () => {
            this._calibratePen();
        });
        this.menu.addMenuItem(calibrateItem);
        
        // Reset configuración
        let resetItem = new PopupMenu.PopupMenuItem(_('Restaurar Configuración'));
        resetItem.connect('activate', () => {
            this._resetConfiguration();
        });
        this.menu.addMenuItem(resetItem);
        
        this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
        
        // Iniciar/Detener iptsd
        this._toggleIptsdItem = new PopupMenu.PopupMenuItem(_('Iniciar iptsd'));
        this._toggleIptsdItem.connect('activate', () => {
            this._toggleIptsd();
        });
        this.menu.addMenuItem(this._toggleIptsdItem);
        
        // Abrir configuración avanzada
        let configItem = new PopupMenu.PopupMenuItem(_('Configuración Avanzada'));
        configItem.connect('activate', () => {
            this._openAdvancedConfig();
        });
        this.menu.addMenuItem(configItem);
    }
    
    _updatePenStatus() {
        // Verificar si iptsd está corriendo
        try {
            let proc = Gio.Subprocess.new(
                ['pgrep', 'iptsd'],
                Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE
            );
            
            proc.wait_async(null, (source, result) => {
                try {
                    let success = source.wait_finish(result);
                    if (success) {
                        this._statusItem.label.text = _('✅ Surface Pen Activo');
                        this._toggleIptsdItem.label.text = _('Detener iptsd');
                    } else {
                        this._statusItem.label.text = _('❌ Surface Pen Inactivo');
                        this._toggleIptsdItem.label.text = _('Iniciar iptsd');
                    }
                } catch (e) {
                    this._statusItem.label.text = _('❓ Estado desconocido');
                }
            });
        } catch (e) {
            this._statusItem.label.text = _('❌ Error verificando estado');
        }
        
        // Verificar dispositivos xinput
        this._checkXInputDevices();
    }
    
    _checkXInputDevices() {
        try {
            let proc = Gio.Subprocess.new(
                ['xinput', 'list'],
                Gio.SubprocessFlags.STDOUT_PIPE
            );
            
            proc.communicate_utf8_async(null, null, (source, result) => {
                try {
                    let [, stdout] = source.communicate_utf8_finish(result);
                    
                    if (stdout.includes('tablet stylus') || stdout.includes('tablet eraser')) {
                        // Dispositivo detectado
                        if (this._statusItem.label.text.includes('❌')) {
                            this._statusItem.label.text = _('⚠️ Surface Pen Detectado (iptsd inactivo)');
                        }
                    }
                } catch (e) {
                    console.log('Error checking xinput devices:', e);
                }
            });
        } catch (e) {
            console.log('Error running xinput:', e);
        }
    }
    
    _setPressureSensitivity(level) {
        this._executeScript('pressure', level.toString());
        Main.notify(_('Surface Pen Manager'), 
                   _(`Sensibilidad de presión configurada a nivel ${level}`));
    }
    
    _setCursorVelocity(level) {
        this._executeScript('velocity', level.toString());
        Main.notify(_('Surface Pen Manager'), 
                   _(`Velocidad del cursor configurada a nivel ${level}`));
    }
    
    _calibratePen() {
        this._executeScript('calibrate');
        Main.notify(_('Surface Pen Manager'), 
                   _('Iniciando calibración del Surface Pen...'));
    }
    
    _resetConfiguration() {
        this._executeScript('reset');
        Main.notify(_('Surface Pen Manager'), 
                   _('Configuración restaurada a valores por defecto'));
    }
    
    _toggleIptsd() {
        try {
            // Verificar si iptsd está corriendo
            let proc = Gio.Subprocess.new(
                ['pgrep', 'iptsd'],
                Gio.SubprocessFlags.STDOUT_PIPE
            );
            
            proc.wait_async(null, (source, result) => {
                try {
                    let success = source.wait_finish(result);
                    if (success) {
                        // iptsd está corriendo, detenerlo
                        this._executeCommand(['pkill', 'iptsd'], true);
                        Main.notify(_('Surface Pen Manager'), _('Deteniendo iptsd...'));
                    } else {
                        // iptsd no está corriendo, iniciarlo
                        this._executeCommand(['/home/arkantu/start_surface_pen.sh'], false);
                        Main.notify(_('Surface Pen Manager'), _('Iniciando iptsd...'));
                    }
                } catch (e) {
                    Main.notify(_('Surface Pen Manager'), _('Error al cambiar estado de iptsd'));
                }
                
                // Actualizar estado después de un momento
                GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 2, () => {
                    this._updatePenStatus();
                    return GLib.SOURCE_REMOVE;
                });
            });
        } catch (e) {
            Main.notify(_('Surface Pen Manager'), _('Error ejecutando comando'));
        }
    }
    
    _openAdvancedConfig() {
        try {
            // Abrir terminal con el script de configuración
            Gio.Subprocess.new(
                ['gnome-terminal', '--', 'bash', '-c', 
                 '/home/arkantu/configure_surface_pen_sensitivity.sh show; echo "Presiona Enter para continuar..."; read'],
                Gio.SubprocessFlags.NONE
            );
        } catch (e) {
            Main.notify(_('Surface Pen Manager'), 
                       _('Error abriendo configuración avanzada'));
        }
    }
    
    _executeScript(action, parameter = '') {
        let command = ['/home/arkantu/configure_surface_pen_sensitivity.sh', action];
        if (parameter) {
            command.push(parameter);
        }
        
        this._executeCommand(command, false);
    }
    
    _executeCommand(command, needsSudo = false) {
        try {
            if (needsSudo) {
                // Para comandos que necesitan sudo, usar pkexec
                command = ['pkexec'].concat(command);
            }
            
            let proc = Gio.Subprocess.new(
                command,
                Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE
            );
            
            proc.wait_async(null, (source, result) => {
                try {
                    source.wait_finish(result);
                } catch (e) {
                    console.log('Error executing command:', e);
                }
            });
        } catch (e) {
            console.log('Error creating subprocess:', e);
        }
    }
    
    destroy() {
        if (this._timeoutId) {
            GLib.source_remove(this._timeoutId);
            this._timeoutId = null;
        }
        super.destroy();
    }
});

export default class SurfacePenManagerExtension extends Extension {
    enable() {
        this._indicator = new SurfacePenIndicator();
        Main.panel.addToStatusArea(this.uuid, this._indicator);
    }

    disable() {
        if (this._indicator) {
            this._indicator.destroy();
            this._indicator = null;
        }
    }
}