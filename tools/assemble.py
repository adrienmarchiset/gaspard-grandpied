#!/usr/bin/env python3
"""Assemble src/ en une seule page : dist/ et docs/ (web, GitHub Pages) et app/assets/index.html (Android)."""
import base64, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def lis(n, m='r'):
    with open(os.path.join(R, 'src', n), m, **({} if 'b' in m else {'encoding': 'utf-8'})) as f: return f.read()
ORDRE = ['gfx', 'heros', 'ennemis', 'boss', 'niveaux', 'moteur', 'combats', 'decor', 'rendu', 'audio', 'jeu']
pol = ''.join("@font-face{font-family:%s;font-weight:%s;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (n, w, base64.b64encode(lis(f, 'rb')).decode())
              for n, w, f in [('Creepster', 400, 'creepster-latin-400-normal.woff2'), ('Nunito', 800, 'nunito-latin-800-normal.woff2')])
code = '\n'.join('// ---- %s.js ----\n%s' % (f, lis(f + '.js')) for f in ORDRE)
page = lis('page.html').replace('/*POLICES*/', pol).replace('/*CODE*/', code)
for d in ('dist', 'docs', 'app/assets'):
    os.makedirs(os.path.join(R, d), exist_ok=True)
    with open(os.path.join(R, d, 'index.html'), 'w', encoding='utf-8') as f: f.write(page)
print('page assemblée :', len(page.encode()) // 1024, 'Ko')
