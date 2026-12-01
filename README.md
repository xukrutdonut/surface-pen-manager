# Surface Pen Manager - Extensión GNOME Shell

Extensión GNOME Shell para gestionar y configurar el Surface Pen en Linux con Ubuntu.

## Características

### 🎯 Control de Sensibilidad
- **Sensibilidad de Presión**: Ajusta la respuesta a la presión del stylus (1-10)
- **Velocidad del Cursor**: Controla la velocidad de movimiento (1-10)
- **Sensibilidad General**: Configuración global del dispositivo (1-10)

### 🔧 Herramientas
- **Inicio/Parada de iptsd**: Control del driver Surface Pen
- **Calibración**: Herramientas de calibración del área de trabajo
- **Reset**: Restaurar configuración a valores por defecto
- **Estado del Sistema**: Información detallada del dispositivo

### 📊 Panel de Estado
- Indicador en la barra superior de GNOME
- Estado en tiempo real del Surface Pen
- Menú rápido para ajustes comunes

## Instalación

### Automática
La extensión se instala automáticamente en:
`~/.local/share/gnome-shell/extensions/surface-pen-manager@arkantu.local/`

### Manual
1. Reinicia GNOME Shell: `Alt + F2` → escribir `r` → Enter
2. Habilita la extensión:
   ```bash
   gnome-extensions enable surface-pen-manager@arkantu.local
   ```

### Verificar Instalación
```bash
gnome-extensions list | grep surface-pen
gnome-extensions info surface-pen-manager@arkantu.local
```

## Uso

### Desde el Panel
1. Haz clic en el icono del tablet en la barra superior
2. Selecciona la configuración deseada:
   - **Sensibilidad de Presión**: Niveles 1-10
   - **Velocidad del Cursor**: Niveles 1-10
   - **Calibrar Surface Pen**: Abrir herramienta de calibración
   - **Restaurar Configuración**: Reset a valores por defecto

### Desde Preferencias
1. Abre **Extensiones** en Configuración de GNOME
2. Busca "Surface Pen Manager"
3. Haz clic en el engranaje para abrir preferencias
4. Ajusta configuraciones con controles deslizantes

### Estados del Indicador
- **✅ Surface Pen Activo**: iptsd corriendo y dispositivo detectado
- **❌ Surface Pen Inactivo**: iptsd no está corriendo
- **⚠️ Surface Pen Detectado**: Dispositivo encontrado pero iptsd inactivo
- **❓ Estado desconocido**: No se puede determinar el estado

## Configuración Avanzada

### Scripts Relacionados
La extensión utiliza el script: `/home/arkantu/configure_surface_pen_sensitivity.sh`

Comandos disponibles:
```bash
# Ajustar sensibilidad de presión
./configure_surface_pen_sensitivity.sh pressure 8

# Ajustar velocidad del cursor  
./configure_surface_pen_sensitivity.sh velocity 7

# Calibrar dispositivo
./configure_surface_pen_sensitivity.sh calibrate

# Ver estado actual
./configure_surface_pen_sensitivity.sh show

# Restaurar configuración
./configure_surface_pen_sensitivity.sh reset
```

### Configuraciones Guardadas
Las configuraciones se guardan en GSettings:
- `org.gnome.shell.extensions.surface-pen-manager.pressure-sensitivity`
- `org.gnome.shell.extensions.surface-pen-manager.cursor-velocity`
- `org.gnome.shell.extensions.surface-pen-manager.general-sensitivity`

## Requisitos

### Sistema
- GNOME Shell 45 o 46
- Ubuntu con soporte Surface Pen
- iptsd (driver Surface Pen)

### Dependencias
- `xinput` - Control de dispositivos de entrada
- `bc` - Cálculos matemáticos
- `gnome-terminal` - Terminal para configuración avanzada

## Solución de Problemas

### Surface Pen no detectado
1. Verifica que iptsd esté instalado:
   ```bash
   which iptsd
   ```

2. Inicia manualmente iptsd:
   ```bash
   ./start_surface_pen.sh
   ```

3. Verifica dispositivos xinput:
   ```bash
   xinput list | grep -i tablet
   ```

### Extensión no aparece
1. Reinicia GNOME Shell: `Alt + F2` → `r` → Enter
2. Verifica logs:
   ```bash
   journalctl -f -o cat /usr/bin/gnome-shell
   ```

3. Habilita modo debug:
   ```bash
   gnome-extensions enable surface-pen-manager@arkantu.local
   ```

### Configuraciones no se aplican
1. Verifica permisos del script:
   ```bash
   chmod +x /home/arkantu/configure_surface_pen_sensitivity.sh
   ```

2. Ejecuta manualmente para verificar errores:
   ```bash
   ./configure_surface_pen_sensitivity.sh show
   ```

## Desarrollo

### Estructura de Archivos
```
surface-pen-manager@arkantu.local/
├── extension.js          # Código principal de la extensión
├── prefs.js             # Interfaz de preferencias
├── metadata.json        # Metadatos de la extensión
├── schemas/
│   └── *.gschema.xml    # Esquema de configuración
└── README.md           # Esta documentación
```

### Debug
```bash
# Ver logs de la extensión
journalctl -f -o cat /usr/bin/gnome-shell | grep -i "surface"

# Reiniciar GNOME Shell en Wayland
gnome-session-quit --logout
```

## Licencia

GPL-3.0 - Ver archivo LICENSE para detalles.

## Contribuir

1. Fork el repositorio
2. Crea una rama feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## Autor

**arkantu** - Surface Pen Manager Extension

## Agradecimientos

- Equipo de desarrollo de iptsd
- Comunidad GNOME Shell Extensions
- Usuarios de Surface en Linux