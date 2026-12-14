# Santiago Alférez · Academic website

[English](https://santialferez.github.io/) · [Castellano](https://santialferez.github.io/es.html)

La web se publica desde `main`, carpeta `/docs`, en GitHub Pages. Las páginas, las tipografías, las imágenes y las presentaciones son archivos estáticos. No hay analítica ni peticiones a servicios externos al abrir la página.

## Actualización

- El perfil y la investigación están en `src/home.html`. La trayectoria y los enlaces de los perfiles se comparten desde `src/build.py`.
- Las dos versiones del CV se generan desde `src/cv.html`. Los documentos originales de las convocatorias no forman parte del proyecto.
- Para añadir un artículo, introduce la referencia en `src/publications.json` en orden cronológico inverso, con `year`, `title`, `authors`, `venue` y `doi` o `url`. El campo opcional `selected` lo incluye en la selección inicial. Usa `data` para el enlace a los datos y `preprint` para los manuscritos sin revisión por pares.
- Las métricas de Scholar se actualizaron el 14 de diciembre de 2026. Para cambiarlas, edita las cifras y la fecha en `src/papers.html`.
- Los títulos de las diapositivas están en `src/slides.json`, el visor en `src/talk.html` y las imágenes numeradas en `docs/assets/slides`. La presentación corresponde a la conferencia invitada de HemaRAI en MICCAI 2026. Esta edición pública conserva las 34 diapositivas y oculta los identificadores de archivo en la diapositiva 23.
- Los estilos y los scripts se editan directamente en `docs/style.css`, `docs/graphics.js` y `docs/site.js`.

## Generación local

Con Python 3.12 y las bibliotecas de sistema de WeasyPrint, desde la raíz del repositorio se puede ejecutar

```bash
uv venv /tmp/alferez-web --python 3.12
uv pip install --python /tmp/alferez-web/bin/python -r src/requirements.txt
/tmp/alferez-web/bin/python src/build.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Comprueba las páginas en [localhost](http://127.0.0.1:8000/) y revisa ambos PDF antes de subir los cambios de `src` y `docs` a `main`. El sitio funciona también abriendo `docs/index.html` en un navegador.

## Créditos

- Micrografías con recorte circular en la web. A. Acevedo, A. Merino, S. Alférez, Á. Molina, L. Boldú y J. Rodellar (2020). [Mendeley Data, v1](https://doi.org/10.17632/snkd93bnjr.1), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Las diapositivas contienen sus propias referencias y agradecimientos. La tipografía y los tonos de la página retoman el diseño de la conferencia.
- Instrument Sans y Newsreader se distribuyen bajo la SIL Open Font License 1.1. Los textos de las licencias acompañan a los archivos en `docs/assets/fonts`.
