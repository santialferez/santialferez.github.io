"""Regenerate both static pages and their public one-page CVs."""
import hashlib
import json
from pathlib import Path
from jinja2 import Environment, FileSystemLoader, StrictUndefined
from weasyprint import HTML

ROOT = Path(__file__).resolve().parent
SITE = ROOT.parent / "docs"
BASE = "https://santialferez.github.io/"
GROUP = "https://codalab.upc.edu/en/welcome2026"
MAILBOX, DOMAIN = "santiago.alferez", "upc.edu"
env = Environment(loader=FileSystemLoader(ROOT), autoescape=True, undefined=StrictUndefined,
                  trim_blocks=True, lstrip_blocks=True)

def asset(path):
    """Keep the contact markup and the script that reads it in sync across cached visits."""
    digest = hashlib.sha256((SITE / path).read_bytes()).hexdigest()[:10]
    return f"{path}?v={digest}"

env.globals["asset"] = asset
papers = json.loads((ROOT / "publications.json").read_text())
slides = json.loads((ROOT / "slides.json").read_text())
for p in papers:
    if 'doi' in p:
        p['url'] = 'https://doi.org/' + p['doi']
assert len({p['url'] for p in papers}) == len(papers)
assert all((SITE / f'assets/slides/{i:02}.webp').exists() for i in range(1,len(slides)+1))
profiles = {
    'scholar':'https://scholar.google.es/citations?user=nv-dqI8AAAAJ&hl=en',
    'orcid':'https://orcid.org/0000-0001-8661-1096',
    'github':'https://github.com/santialferez',
    'linkedin':'https://www.linkedin.com/in/santiagoalferez/',
    'futur':'https://futur.upc.edu/EdwinSantiagoAlferezBaquero',
}
for lang in ['en','es']:
    def t(en,es):
        return en if lang=='en' else es
    title=t('Santiago Alférez, PhD · Biomedical AI & Computer Vision | UPC',
            'Santiago Alférez, PhD · IA biomédica y visión por computador | UPC')
    desc=t('Santiago Alférez is an assistant professor at the Universitat Politècnica de Catalunya. Explore his research on blood cell imaging, explainable AI and marine computer vision.',
           'Santiago Alférez es profesor lector de la Universitat Politècnica de Catalunya. Investiga en morfología celular, IA explicable y visión por computador en ecosistemas marinos.')
    nav=dict(profile=t('Profile','Perfil'),research=t('Research','Investigación'),publications=t('Publications','Publicaciones'),
             experience=t('Experience','Trayectoria'),teaching=t('Teaching','Docencia'))
    career=[
        ('2025 – '+t('Present','Actualidad'), t('Assistant Professor','Profesor lector'), 'Universitat Politècnica de Catalunya · Barcelona',
         t('Department of Mathematics, Barcelona East School of Engineering (EEBE). I lead xAI-HEALTH and the UPC team in the BlueOcean doctoral network.',
           'Departamento de Matemáticas, Escuela de Ingeniería de Barcelona Este (EEBE). Dirijo xAI-HEALTH y el equipo de la UPC en la red doctoral BlueOcean.')),
        ('2022 – 2025',t('María Zambrano Postdoctoral Researcher','Investigador posdoctoral María Zambrano'),'Universitat Politècnica de Catalunya · Barcelona',
         t('I returned to CoDAlab to work with Hospital Clínic de Barcelona on blood cell recognition across laboratories.',
           'Volví a CoDAlab para trabajar con el Hospital Clínic de Barcelona en el reconocimiento de células sanguíneas en imágenes de distintos laboratorios.')),
        ('2022',t('Assistant Professor','Profesor asistente'),'Pontificia Universidad Javeriana · Bogotá',''),
        ('2019 – 2022',t('Assistant Professor','Profesor asistente'),'Universidad del Rosario · Bogotá',
         t('I directed the doctoral program in Engineering, Science and Technology.',
           'Dirigí el Doctorado en Ingeniería, Ciencia y Tecnología.')),
        ('2017 – 2025',t('Collaborating Lecturer','Profesor colaborador'),'Universitat Oberta de Catalunya',''),
        ('2014 – 2019',t('Research and teaching positions','Investigación y docencia'),'CIMNE · Universitat Politècnica de Catalunya · Barcelona',
         t('Research at CIMNE, followed by postdoctoral work and adjunct teaching at UPC.',
           'Investigador en el CIMNE y, posteriormente, investigador posdoctoral y profesor asociado en la UPC.')),
    ]
    degrees=[
        ('2015',t('PhD in Biomedical Engineering','Doctorado en Ingeniería Biomédica'),'Universitat Politècnica de Catalunya'),
        ('2010',t('MSc in Electronic Engineering','Maestría en Ingeniería Electrónica'),'Universidad Industrial de Santander'),
        ('2006',t('Degrees in Physics and Electronic Engineering','Física e Ingeniería Electrónica'),'Universidad Industrial de Santander'),
    ]
    info=dict(lang=lang,t=t,base=BASE,title=title,description=desc,profiles=profiles,nav=nav,career=career,degrees=degrees,papers=papers,slides=slides,
              group=GROUP,mailbox=MAILBOX,domain=DOMAIN,cv='Santiago-Alferez-CV-'+lang.upper()+'.pdf',name='Santiago Alférez')
    page=env.get_template("home.html").render(**info)
    address = f"{MAILBOX}@{DOMAIN}"
    assert address not in page and 'mailto:' not in page, "Keep the plain address out of the web pages"
    (SITE/t("index.html","es.html")).write_text(page)
    doc=HTML(string=env.get_template("cv.html").render(email=address, **info),base_url=str(SITE)+'/').render()
    assert len(doc.pages)==1, f"CV overflow ({lang})"
    doc.write_pdf(SITE/'assets'/info['cv'])
    print(f'{lang} · {len(papers)} entries · {len(slides)} slides · CV generated')
