# task-cli

Gestor de tareas personal desde la terminal. Guarda todo en una base de datos SQLite local (`~/.task-cli/tasks.db`) que se crea sola al primer uso. Sin servidores, sin cuentas, sin internet.

## Requisitos

- [Node.js](https://nodejs.org/) v20 o superior

Comprueba tu versión con:
```bash
node --version
```

---

## Instalación

```bash
# 1. Clona el repo
git clone https://github.com/SergioLucasLopez/cli_tareas_speckit_SDD.git
cd cli_tareas_speckit_SDD

# 2. Instala dependencias
npm install

# 3. Registra el comando `task` globalmente
npm link
```

Después de `npm link`, el comando `task` estará disponible desde cualquier directorio de tu terminal.

---

## Comandos disponibles

### Crear una tarea

```bash
task add "Preparar presentación"
task add "Revisar PR" --priority high
task add "Comprar leche" --priority low --description "Sin lactosa"
```

Las prioridades posibles son: `high`, `medium` (por defecto), `low`.

---

### Listar tareas

```bash
task list                          # todas las tareas
task list --status todo            # solo las pendientes
task list --status in-progress     # solo las que están en curso
task list --priority high          # solo las de alta prioridad
task list --status todo --priority high   # combinando filtros
```

La tabla muestra ID, título, estado, prioridad y fecha de creación.

---

### Cambiar el estado de una tarea

```bash
task status 1 in-progress   # pasa de todo → in-progress
task status 1 done          # pasa de in-progress → done
task status 1 todo          # vuelve a todo desde in-progress
```

Las transiciones válidas son:

```
todo  ──►  in-progress  ──►  done
            ◄──────────────────
```

Si intentas un salto inválido (p. ej. `todo → done`) obtendrás un error que te indica qué transiciones están permitidas.

---

### Actualizar una tarea

```bash
task update 1 --title "Nuevo título"
task update 1 --priority low
task update 1 --description "Texto actualizado"
task update 1 --description ""         # borra la descripción
task update 1 --title "X" --priority high   # varios campos a la vez
```

Solo se modifican los campos que indiques; el resto no se toca.

---

### Eliminar una tarea

```bash
task delete 1            # pide confirmación antes de borrar
task delete 1 --force    # borra directamente sin preguntar
```

---

## Flujo de ejemplo completo

```bash
# Crear tres tareas
task add "Diseñar la pantalla de login" --priority high
task add "Escribir los tests" --priority medium
task add "Actualizar el README" --priority low

# Ver todas
task list

# Empezar la primera
task status 1 in-progress

# Terminarla
task status 1 done

# Corregir el título de la segunda
task update 2 --title "Escribir tests unitarios"

# Borrar la tercera sin confirmación
task delete 3 --force

# Ver el estado final
task list
```

---

## Ayuda rápida

```bash
task --help           # lista todos los comandos
task add --help       # opciones del comando add
task update --help    # opciones del comando update
```
