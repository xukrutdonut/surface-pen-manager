#!/bin/bash

# Script de instalación para Surface Pen Manager Extension

EXTENSION_UUID="surface-pen-manager@arkantu.local"
EXTENSION_DIR="$HOME/.local/share/gnome-shell/extensions/$EXTENSION_UUID"

echo "🚀 Instalando Surface Pen Manager Extension..."
echo ""

# Verificar que estamos en el directorio correcto
if [ ! -f "metadata.json" ]; then
    echo "❌ Error: Ejecuta este script desde el directorio de la extensión"
    exit 1
fi

# Compilar esquemas
echo "📦 Compilando esquemas GSettings..."
if [ -d "schemas" ]; then
    glib-compile-schemas schemas/
    echo "✅ Esquemas compilados"
else
    echo "⚠️  No se encontraron esquemas"
fi

echo ""

# Verificar que la extensión está en el lugar correcto
echo "📁 Verificando instalación..."
echo "   Directorio: $EXTENSION_DIR"
echo "   UUID: $EXTENSION_UUID"

# Listar archivos de la extensión
echo ""
echo "📄 Archivos de la extensión:"
ls -la "$EXTENSION_DIR/"

echo ""

# Verificar GNOME Shell
GNOME_VERSION=$(gnome-shell --version 2>/dev/null)
echo "🖥️  $GNOME_VERSION"

# Verificar si la sesión es Wayland o X11
if [ "$XDG_SESSION_TYPE" = "wayland" ]; then
    echo "🌊 Sesión Wayland detectada"
    echo "⚠️  Para habilitar la extensión:"
    echo "   1. Cierra sesión y vuelve a entrar, O"
    echo "   2. Usa: gnome-extensions enable $EXTENSION_UUID"
elif [ "$XDG_SESSION_TYPE" = "x11" ]; then
    echo "🖱️  Sesión X11 detectada" 
    echo "💡 Puedes reiniciar GNOME Shell con Alt+F2 → r → Enter"
else
    echo "❓ Tipo de sesión desconocido: $XDG_SESSION_TYPE"
fi

echo ""
echo "🔧 Pasos para completar la instalación:"
echo ""
echo "1. Reiniciar GNOME Shell:"
if [ "$XDG_SESSION_TYPE" = "x11" ]; then
    echo "   • Presiona Alt + F2"
    echo "   • Escribe 'r' y presiona Enter"
elif [ "$XDG_SESSION_TYPE" = "wayland" ]; then
    echo "   • Cierra sesión y vuelve a entrar"
fi

echo ""
echo "2. Habilitar la extensión:"
echo "   gnome-extensions enable $EXTENSION_UUID"
echo ""
echo "   O usar la aplicación 'Extensiones' de GNOME"

echo ""
echo "3. Verificar que funciona:"
echo "   gnome-extensions list | grep surface-pen"

echo ""
echo "4. Abrir preferencias (opcional):"
echo "   gnome-extensions prefs $EXTENSION_UUID"

echo ""

# Mostrar script de configuración relacionado
if [ -f "/home/arkantu/configure_surface_pen_sensitivity.sh" ]; then
    echo "✅ Script de configuración encontrado: /home/arkantu/configure_surface_pen_sensitivity.sh"
else
    echo "⚠️  Script de configuración no encontrado: /home/arkantu/configure_surface_pen_sensitivity.sh"
    echo "   La extensión necesita este script para funcionar correctamente"
fi

echo ""

# Verificar iptsd
if pgrep iptsd > /dev/null; then
    echo "✅ iptsd está ejecutándose (Surface Pen activo)"
else
    echo "❌ iptsd no está ejecutándose"
    echo "   Ejecuta: /home/arkantu/start_surface_pen.sh"
fi

echo ""
echo "🎯 Una vez habilitada, encontrarás el icono del tablet en la barra superior"
echo "   Haz clic para acceder a las configuraciones rápidas del Surface Pen"

echo ""
echo "📚 Para más información, consulta el README.md"