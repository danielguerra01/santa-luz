# Santa Luz: editar textos (Pages CMS) y publicar solo (GitHub → Hostinger)

Cómo funciona, en una línea: **alguien edita un texto en Pages CMS → se guarda en GitHub → GitHub compila el sitio y lo sube a Hostinger solo (1–3 min).**

## Qué se edita desde el CMS y qué no
- **Sí:** textos, links de Vimeo, nombres, colores y fotos de póster de las películas (`src/content/films.json`); los textos de Services (`src/content/services.json`), los párrafos de About (`src/content/about.json`) los textos de Contact (`src/content/contact.json`: título, etiquetas del formulario, mensajes), los textos del Footer (`src/content/footer.json`) y las fotos de About y Contact.
- **No (se cambia en el código):** diseño, tamaños, animaciones, los íconos y logos, la animación del landing y sus títulos.
- **Videos:** son muy pesados para GitHub. Se suben a mano a `public_html/video` (File Manager o FileZilla). Después, en el CMS se escribe su nombre (`/video/nombre.mp4`).

- **Ojo con el email de Contact:** cambiarlo en el CMS cambia solo el que se *muestra* y el link `mailto:`. El correo que **recibe** los avisos del formulario está en `config.php` del servidor (`notify_email`) y se cambia ahí.

- **Fotos:** viven en `public/images/` (About y Contact) y los pósters en `public/video/`. En el CMS se sube una foto nueva y se elige. Conviene que pesen menos de 1 MB (JPG, unos 2000 px de ancho). El navegador guarda las fotos hasta 1 día, así que un cambio puede tardar en verse.
- **Newsletter del Footer:** guarda cada correo en la tabla `newsletter_subscribers` de la base de datos (un correo repetido no se duplica). Esa tabla se crea corriendo de nuevo `server/schema.sql` en phpMyAdmin (es seguro repetirlo). Para ver la lista: phpMyAdmin → la tabla → *Exportar* (CSV).

## Configuración inicial (una sola vez)
1. **GitHub:** crea una cuenta y un repositorio **privado** vacío (por ejemplo `santa-luz`). No marques "Add README".
2. **Subir el proyecto** (en la Terminal, dentro de la carpeta del proyecto; el repositorio local ya está listo):
   ```bash
   git remote add origin https://github.com/TU-USUARIO/santa-luz.git
   git push -u origin main
   ```
   GitHub pide iniciar sesión (usa un *Personal Access Token* como contraseña, o instala GitHub Desktop si lo prefieres).
3. **FTP de Hostinger:** hPanel → Archivos → **Cuentas FTP**. Anota *host*, *usuario* y la carpeta donde cae esa cuenta (normalmente la raíz de `public_html`). Usa una cuenta FTP creada solo para esto, con su propia contraseña.
4. **Secretos en GitHub:** repositorio → Settings → Secrets and variables → Actions → *New repository secret*. Crea cuatro:
   | Nombre | Valor |
   |---|---|
   | `FTP_SERVER` | el host FTP (por ejemplo `ftp.santaluzfilms.com` o la IP) |
   | `FTP_USERNAME` | el usuario FTP |
   | `FTP_PASSWORD` | la contraseña FTP |
   | `FTP_SERVER_DIR` | la carpeta del sitio terminando en `/`: `./` si la cuenta FTP ya cae dentro de `public_html`, o `/public_html/` si cae en la raíz |
   Las credenciales **no se escriben en ningún archivo**: solo viven en GitHub.
5. **Primer despliegue:** pestaña Actions → "Deploy to Hostinger" → *Run workflow*. Si queda en verde, el sitio ya se actualizó. Si falla, el error casi siempre es el host o `FTP_SERVER_DIR`.
6. **Pages CMS:** entra a https://app.pagescms.org con GitHub, instala la app de Pages CMS en tu cuenta (elige solo este repositorio) y abre el proyecto. Verás "Films" y "Services". Si el repositorio privado no apareciera, revisa los permisos de la instalación en GitHub (Settings → Applications).
7. **Dar acceso al cliente:** invítalo como colaborador del repositorio (Settings → Collaborators, con permiso de escritura) o crea la invitación desde Pages CMS. Él inicia sesión con su GitHub.

## Uso diario
- **Cliente:** Pages CMS → Films o Services → edita → *Save*. En 1–3 minutos aparece en el sitio (si no ves el cambio, recarga sin caché).
- **Tú, cambios de código:** se editan en la carpeta (con Claude Code o VS Code), y se publican con:
  ```bash
  git add -A
  git commit -m "describe el cambio"
  git push
  ```
  El despliegue se dispara solo.
- **Antes de empezar a editar código**, trae lo que el cliente haya cambiado: `git pull`.

## Cosas a saber
- `server/config.php` (contraseñas de base de datos y correo) **nunca** va a GitHub; sigue viviendo solo en el servidor. El despliegue no lo toca.
- La carpeta `video/` del servidor tampoco la toca el despliegue.
- Los respaldos manuales en `backups/` no se suben; ahora el historial de versiones lo lleva Git.
- Si se edita algo con formato inválido en el CMS, el sitio podría no compilar: el despliegue fallaría y el sitio publicado se queda como estaba (no se rompe). Se ve en la pestaña Actions.
