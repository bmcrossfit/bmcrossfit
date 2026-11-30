# BM-Fitness

Panel de gestión de clientes y rutinas para el gimnasio, con acceso para clientes.
React 19 + Vite + Firebase (Firestore y Authentication).

## Puesta en marcha

1. Crear `.env` en la raíz con los datos de la app web de Firebase:

   ```env
   VITE_FIREBASE_API_KEY=
   VITE_FIREBASE_AUTH_DOMAIN=
   VITE_FIREBASE_PROJECT_ID=
   VITE_FIREBASE_STORAGE_BUCKET=
   VITE_FIREBASE_MESSAGING_SENDER_ID=
   VITE_FIREBASE_APP_ID=
   ```

2. `npm install` y `npm run dev`.

## Roles y acceso

La app tiene dos vistas según quién inicia sesión:

| Rol | Cómo se reconoce | Qué ve |
|---|---|---|
| **Admin** | Existe el documento `admins/{uid}` | El panel completo: clientes, rutinas, catálogo |
| **Cliente** | Su ficha en `usuarios` tiene `authUid` = su uid | Su vencimiento y su rutina asignada |

### Configuración inicial (una sola vez, en la consola de Firebase)

Hacelo **en este orden**: si publicás las reglas antes de crear el admin, nadie va a poder entrar al panel.

1. **Habilitar el login con email**: *Authentication → Sign-in method → Correo electrónico/contraseña → Habilitar*.
2. **Crear la cuenta del admin**: *Authentication → Users → Add user* (email y contraseña). Copiá el **User UID** que aparece en la lista.
3. **Marcarla como admin**: *Firestore Database → Iniciar colección* `admins` → ID del documento = el **User UID** copiado → agregá un campo cualquiera, por ejemplo `nombre: "Tu nombre"` (string).
4. **Publicar las reglas**: *Firestore Database → Reglas* → pegá el contenido de [`firestore.rules`](firestore.rules) → *Publicar*.
5. Entrá a la app con la cuenta del admin.

Para sumar otro admin, repetí los pasos 2 y 3.

### Dar acceso a un cliente

En la tabla de clientes, botón **Acceso** → email del cliente + contraseña inicial (se sugiere una) → **Crear acceso**. Pasale los datos al cliente; puede cambiar la contraseña desde su cuenta.
El botón queda en verde cuando el cliente ya tiene acceso; desde ahí se le puede mandar un correo para restablecer la contraseña.

La rutina que ve el cliente se elige en **Editar** (o al crearlo) → *Rutina asignada*.

### Datos que agrega este módulo

- `usuarios/{id}`: `email`, `authUid`, `rutinaId` (todos opcionales; las fichas viejas siguen funcionando).
- `admins/{uid}`: colección nueva, un documento por admin.

### Limitaciones conocidas

- **Borrar un cliente no borra su cuenta de acceso.** La cuenta queda sin ficha y, si alguien entra con ella, ve "Cuenta sin acceso". Para borrarla: *Authentication → Users*.
- **Rutinas**: cualquier usuario logueado puede leer cualquier rutina (no solo la suya). Restringirlo requiere una colección extra con la asignación cliente → rutina.
- El admin no puede ver ni cambiar la contraseña de un cliente; solo enviarle un correo de restablecimiento.
