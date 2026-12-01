# Makefile para Surface Pen Manager Extension

EXTENSION_UUID = surface-pen-manager@arkantu.local
EXTENSION_DIR = ~/.local/share/gnome-shell/extensions/$(EXTENSION_UUID)
SCHEMA_DIR = $(EXTENSION_DIR)/schemas

# Colores para output
GREEN = \033[0;32m
YELLOW = \033[1;33m
RED = \033[0;31m
NC = \033[0m # No Color

.PHONY: help install enable disable restart status clean compile-schemas

help: ## Mostrar esta ayuda
	@echo "$(GREEN)Surface Pen Manager Extension - Makefile$(NC)"
	@echo ""
	@echo "Comandos disponibles:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  $(GREEN)%-15s$(NC) %s\n", $$1, $$2}'

install: compile-schemas ## Instalar la extensión
	@echo "$(GREEN)Instalando Surface Pen Manager Extension...$(NC)"
	@if [ ! -d "$(EXTENSION_DIR)" ]; then \
		echo "$(RED)Error: Directorio de extensión no encontrado$(NC)"; \
		exit 1; \
	fi
	@echo "$(GREEN)✓ Extensión instalada en: $(EXTENSION_DIR)$(NC)"

compile-schemas: ## Compilar esquemas gschema
	@echo "$(YELLOW)Compilando esquemas...$(NC)"
	@if [ -d "$(SCHEMA_DIR)" ]; then \
		glib-compile-schemas $(SCHEMA_DIR); \
		echo "$(GREEN)✓ Esquemas compilados$(NC)"; \
	else \
		echo "$(RED)Error: Directorio de esquemas no encontrado$(NC)"; \
		exit 1; \
	fi

enable: ## Habilitar la extensión
	@echo "$(YELLOW)Habilitando extensión...$(NC)"
	@gnome-extensions enable $(EXTENSION_UUID) || echo "$(RED)Error habilitando extensión$(NC)"
	@sleep 2
	@make status

disable: ## Deshabilitar la extensión  
	@echo "$(YELLOW)Deshabilitando extensión...$(NC)"
	@gnome-extensions disable $(EXTENSION_UUID) || echo "$(RED)Error deshabilitando extensión$(NC)"
	@make status

restart: disable enable ## Reiniciar la extensión
	@echo "$(GREEN)Extensión reiniciada$(NC)"

status: ## Mostrar estado de la extensión
	@echo "$(YELLOW)Estado de la extensión:$(NC)"
	@gnome-extensions list | grep $(EXTENSION_UUID) || echo "$(RED)Extensión no encontrada$(NC)"
	@gnome-extensions info $(EXTENSION_UUID) 2>/dev/null || echo "$(RED)No se puede obtener información$(NC)"

logs: ## Mostrar logs de GNOME Shell
	@echo "$(YELLOW)Logs de GNOME Shell (Ctrl+C para salir):$(NC)"
	@journalctl -f -o cat /usr/bin/gnome-shell | grep -i "surface\|extension"

clean: ## Limpiar archivos compilados
	@echo "$(YELLOW)Limpiando archivos compilados...$(NC)"
	@rm -f $(SCHEMA_DIR)/gschemas.compiled
	@echo "$(GREEN)✓ Archivos limpiados$(NC)"

prefs: ## Abrir preferencias de la extensión
	@echo "$(YELLOW)Abriendo preferencias...$(NC)"
	@gnome-extensions prefs $(EXTENSION_UUID) || echo "$(RED)Error abriendo preferencias$(NC)"

test-script: ## Probar el script de configuración
	@echo "$(YELLOW)Probando script de configuración...$(NC)"
	@/home/arkantu/configure_surface_pen_sensitivity.sh show

check-dependencies: ## Verificar dependencias
	@echo "$(YELLOW)Verificando dependencias...$(NC)"
	@echo -n "xinput: "
	@which xinput >/dev/null 2>&1 && echo "$(GREEN)✓$(NC)" || echo "$(RED)✗$(NC)"
	@echo -n "bc: "
	@which bc >/dev/null 2>&1 && echo "$(GREEN)✓$(NC)" || echo "$(RED)✗$(NC)"
	@echo -n "glib-compile-schemas: "
	@which glib-compile-schemas >/dev/null 2>&1 && echo "$(GREEN)✓$(NC)" || echo "$(RED)✗$(NC)"
	@echo -n "gnome-extensions: "
	@which gnome-extensions >/dev/null 2>&1 && echo "$(GREEN)✓$(NC)" || echo "$(RED)✗$(NC)"
	@echo -n "iptsd: "
	@pgrep iptsd >/dev/null 2>&1 && echo "$(GREEN)✓ (ejecutándose)$(NC)" || echo "$(YELLOW)✗ (no ejecutándose)$(NC)"

install-dependencies: ## Instalar dependencias faltantes
	@echo "$(YELLOW)Instalando dependencias...$(NC)"
	@sudo apt update
	@sudo apt install -y xinput bc glib2.0-dev-bin
	@echo "$(GREEN)✓ Dependencias instaladas$(NC)"

package: ## Crear paquete zip de la extensión
	@echo "$(YELLOW)Creando paquete de extensión...$(NC)"
	@cd ~/.local/share/gnome-shell/extensions/ && \
	zip -r $(EXTENSION_UUID).zip $(EXTENSION_UUID)/ \
		-x "$(EXTENSION_UUID)/Makefile" "$(EXTENSION_UUID)/.git/*"
	@echo "$(GREEN)✓ Paquete creado: ~/.local/share/gnome-shell/extensions/$(EXTENSION_UUID).zip$(NC)"

debug: ## Modo debug (mostrar información detallada)
	@echo "$(YELLOW)Información de debug:$(NC)"
	@echo "UUID: $(EXTENSION_UUID)"
	@echo "Directorio: $(EXTENSION_DIR)"
	@echo "Esquemas: $(SCHEMA_DIR)"
	@echo ""
	@echo "$(YELLOW)Archivos de la extensión:$(NC)"
	@ls -la $(EXTENSION_DIR)/ 2>/dev/null || echo "$(RED)Directorio no encontrado$(NC)"
	@echo ""
	@echo "$(YELLOW)Estado GNOME Shell:$(NC)"
	@gnome-shell --version
	@echo ""
	@make check-dependencies

# Comando por defecto
all: compile-schemas enable status

# Instalación rápida
quick: compile-schemas enable
	@echo "$(GREEN)✓ Instalación rápida completada$(NC)"