# Builds overview.html for RULES-MANAGEMENT-OVERVIEW.pdf. Run: python3 -I build.py (from this folder).
import html, os

C = {  # fill, stroke, title colour per kind
    'ai': ('#e6f4ef', '#1f8a70', '#176b57'),
    'tool': ('#e8f1fb', '#3f7cac', '#2b4c7e'),
    'human': ('#fdf3e3', '#c47f17', '#9a6212'),
    'stop': ('#fbeaea', '#b03a2e', '#8f2d24'),
    'file': ('#f3ecf8', '#8e44ad', '#6c3483'),
}
_mid = [0]

def svg(w, h, body, cap=None):
    _mid[0] += 1
    m = f'm{_mid[0]}'
    s = (f'<svg class="diagram" viewBox="0 0 {w} {h}" font-family="Helvetica, Arial, sans-serif">'
         f'<defs><marker id="{m}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">'
         f'<path d="M0,0L10,5L0,10z" fill="#5b6577"/></marker></defs>'
         + body.replace('MARK', f'url(#{m})') + '</svg>')
    if cap:
        s += f'<p class="src" style="margin-top:-2mm">{cap}</p>'
    return s

def person(x, y, col):
    return (f'<circle cx="{x}" cy="{y}" r="4.2" fill="{col}"/>'
            f'<path d="M{x-7} {y+13} q7 -11 14 0z" fill="{col}"/>')

def box(x, y, w, h, kind, title, *lines):
    f, s, t = C[kind]
    out = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="{f}" stroke="{s}" stroke-width="{2 if kind=="human" else 1.2}"/>'
    cx = x + w / 2
    ty = y + 18 + (h - 30 - 13 * len(lines)) / 2
    if kind == 'human':
        out += person(x + 13, y + 10, s)
        out += f'<text x="{x+w-6}" y="{y+12}" text-anchor="end" font-size="8" font-weight="700" fill="{s}" letter-spacing="1">HUMAN</text>'
        ty += 4
    out += f'<text x="{cx}" y="{ty}" text-anchor="middle" font-weight="700" font-size="12.5" fill="{t}">{html.escape(title)}</text>'
    for i, ln in enumerate(lines):
        out += f'<text x="{cx}" y="{ty+15+13*i}" text-anchor="middle" font-size="10" fill="#4a5568">{html.escape(ln)}</text>'
    return out

def arrow(d, dash=False, col='#5b6577'):
    return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="1.6" marker-end="MARK"{" stroke-dasharray=\"5 4\"" if dash else ""}/>'

def label(x, y, txt, size=9.5, col='#5b6577', anchor='middle', bold=False):
    return f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" fill="{col}"{" font-weight=\"700\"" if bold else ""}>{html.escape(txt)}</text>'

def legend(y):
    o = ''
    items = [('ai', 'AI agent'), ('tool', 'script or check'), ('file', 'file'), ('human', 'person decides'), ('stop', 'stop')]
    x = 10
    for k, t in items:
        f, s, _ = C[k]
        o += f'<rect x="{x}" y="{y}" width="14" height="10" rx="2" fill="{f}" stroke="{s}"/>' + label(x + 19, y + 9, t, 9, anchor='start')
        x += 30 + len(t) * 5.6
    return o

# Diagram 1: the setup process START-HERE drives
d1 = ''
xs = [5, 125, 245, 365, 485, 605]
specs = [
    ('ai', '1 Take stock', 'read only', 'find rules, gate,', 'auth, secrets'),
    ('ai', '2 Analyze', 'three lenses:', 'rules engine,', 'security, speed'),
    ('file', '3 Assessment', 'scorecard per rule', 'secrets: place only', 'risks first'),
    ('human', '4 Interview', 'login? firewall?', 'then rounds of 3,', 'each recommended'),
    ('human', '5 Approve plan', 'small changes,', 'security first;', 'nothing built before'),
    ('ai', '6 Build + keep', 'one change at a time', 'every fail a rule', 'rerun quarterly'),
]
for x, sp in zip(xs, specs):
    d1 += box(x, 30, 110, 92, *sp)
for x in xs[:-1]:
    d1 += arrow(f'M{x+110} 76H{x+123}')
d1 += box(365, 150, 230, 40, 'file', 'DECISIONS.md and RULES-PLAN.md')
d1 += arrow('M420 122V148', dash=True) + arrow('M540 122V148', dash=True)
d1 += arrow('M660 122 V215 H60 V124', dash=True)
d1 += label(360, 228, 'quarterly, or on the owner\'s schedule: assess again and compare')
d1 += label(5, 16, 'The owner rotates any exposed secret; the AI only names where it is.', 9.5, '#9a6212', 'start', True)
d1 += legend(240)
D1 = svg(720, 256, d1)

# Diagram 2: reading order
d2 = ''
d2 += box(5, 30, 120, 70, 'file', 'Entry file', 'short; pointers,', 'not rule text')
d2 += box(150, 30, 130, 70, 'file', 'INDEX.md lines', 'only the areas', 'the task touches')
d2 += box(305, 30, 130, 70, 'file', 'Full rule text', 'only the rules', 'that apply')
d2 += box(460, 30, 110, 70, 'ai', 'Do the work', 'with evidence')
d2 += box(595, 30, 120, 70, 'ai', 'Done checklist', 'every task')
for a, b in [(125, 148), (280, 303), (435, 458), (570, 593)]:
    d2 += arrow(f'M{a} 65H{b}')
d2 += box(150, 128, 285, 50, 'tool', 'Rules engine (optional)', 'names the rules that apply to this change, and why')
d2 += arrow('M292 128V102', dash=True)
d2 += box(460, 128, 255, 50, 'human', 'Owner answers each ASK', 'goal, money, production, no undo')
d2 += arrow('M435 153H458')
d2 += label(360, 202, 'Security areas (A, M, C, S) are always read in full when a change touches sign-in, accounts, sessions, secrets or the gate.')
D2 = svg(720, 212, d2)

# Diagram 3: the life of a rule
d3 = ''
d3 += box(5, 20, 120, 64, 'stop', 'A fail or a fix', 'red check, crash,', 'rejected release')
d3 += box(145, 20, 130, 64, 'file', 'new/<ID>.md', 'in the same change', 'as the fix (W-7)')
d3 += box(295, 20, 120, 64, 'human', 'Review', 'reviewer reads', 'the new rule')
d3 += box(435, 20, 125, 64, 'tool', 'Scheduled fold', 'into RULES.md;', 'INDEX.md rebuilt')
d3 += box(580, 20, 135, 64, 'tool', 'rules-check.mjs', 'ids, tags, 1,600', 'cap, index current')
for a, b in [(125, 143), (275, 293), (415, 433), (560, 578)]:
    d3 += arrow(f'M{a} 52H{b}')
d3 += box(80, 120, 150, 60, 'tool', 'Mechanical', 'becomes a check or', 'an engine row')
d3 += box(250, 120, 150, 60, 'tool', 'Trigger', 'engine row says', 'STEP or ASK')
d3 += box(420, 120, 140, 60, 'ai', 'Judgement', 'stays a document;', 'a reviewer holds it')
d3 += box(580, 120, 135, 60, 'human', 'Promote / retire', 'owner approves each;', 'security: owner only')
d3 += arrow('M647 84V104 H155 V118') + arrow('M325 104V118') + arrow('M490 104V118')
d3 += arrow('M560 150H578')
d3 += label(360, 202, 'Before adding, search: a rule that already covers it gets a dated "Seen again" line instead of a twin.')
D3 = svg(720, 212, d3)

# Diagram 4: the RHE engine
d4 = ''
d4 += box(5, 20, 110, 56, 'tool', 'Event', 'push, label, red,', 'new rule, week')
d4 += box(135, 20, 110, 56, 'tool', 'Facts', 'read only: files,', 'lines, branch, tree')
d4 += box(265, 20, 120, 56, 'tool', 'Tables', 'rows, hit policy,', 'otherwise')
d4 += arrow('M115 48H133') + arrow('M245 48H263')
d4 += box(420, 5, 135, 38, 'ai', 'STEP / READ', 'the agent does it')
d4 += box(420, 52, 135, 38, 'human', 'ASK', '')
d4 += box(420, 99, 135, 38, 'stop', 'REFUSE', 'the agent stops')
d4 += arrow('M385 40H418') + arrow('M385 60 L418 71') + arrow('M385 70 L418 116')
d4 += box(580, 52, 135, 38, 'human', 'Decides', '')
d4 += arrow('M555 71H578')
d4 += box(580, 99, 135, 38, 'human', 'Clears it', '')
d4 += arrow('M555 118H578')
d4 += box(5, 160, 150, 50, 'tool', 'Measure', 'each row: fired,', 'overridden, time')
d4 += box(175, 160, 150, 50, 'human', 'Weekly score', 'a person reads it')
d4 += box(345, 160, 160, 50, 'ai', 'Propose rows', 'from misses, ranked by', 'driving statements')
d4 += box(525, 160, 190, 50, 'human', 'Review, then promote', 'second reviewer near the gate')
d4 += arrow('M155 185H173') + arrow('M325 185H343') + arrow('M505 185H523')
d4 += arrow('M290 76 V110 H80 V158', dash=True)
d4 += label(185, 104, 'every row is measured', 9)
d4 += arrow('M620 160 V150 H330 V78', dash=True)
d4 += label(360, 232, 'Dashed line up: promoted rows return to the tables as a small, reviewed change with its own rollback')
D4 = svg(720, 248, d4)

# Diagram 5: the resulting everyday flow
d5 = ''
r1 = [('human', 'Ask + goal', 'owner seed,', 'driving statements'),
      ('tool', 'Which rules?', 'index or engine', 'STEP READ ASK'),
      ('ai', 'Build', 'one change;', 'evidence graded'),
      ('tool', 'Precheck', 'own machine; security', 'always; lint rules'),
      ('human', 'Receipt + label', 'GREEN on this exact', 'commit, then label')]
r2 = [('tool', 'Gate', 'paid, once;', 'reuse only proven'),
      ('human', 'Merge', 'owner for production', 'and no-undo steps'),
      ('tool', 'Live', 'four lights', 'green = done'),
      ('human', 'Measure', 'weekly score;', 'owner reads it'),
      ('ai', 'Learn', 'every fail and fix', 'becomes a rule')]
for i, sp in enumerate(r1):
    d5 += box(5 + i * 143, 22, 130, 70, *sp)
    if i < 4:
        d5 += arrow(f'M{135+i*143} 57H{146+i*143}')
for i, sp in enumerate(r2):
    x = 5 + (4 - i) * 143
    d5 += box(x, 130, 130, 70, *sp)
    if i < 4:
        d5 += arrow(f'M{x} 165H{x-11}')
d5 += arrow('M637 92V128')
d5 += arrow('M70 130V94', dash=True)
d5 += label(78, 116, 'rules grow', 9, anchor='start')
d5 += box(155, 222, 410, 36, 'stop', 'A red anywhere: fix it, prove it locally, push once (P-6)')
d5 += arrow('M642 200 V240 H567', dash=True) + arrow('M155 240 H70 V202', dash=True)
d5 += legend(270)
D5 = svg(720, 286, d5)


# Diagram 6: RHE enhancement process, change loop and learning loop
d6 = ''
d6 += label(5, 12, 'THE CHANGE LOOP: every change, milliseconds', 9, '#2b4c7e', 'start', True)
d6 += box(5, 20, 100, 56, 'tool', 'Event', 'push, label,', 'red, new rule')
d6 += box(120, 20, 100, 56, 'tool', 'Facts', 'read only', 'git and files')
d6 += box(235, 20, 110, 56, 'tool', 'Tables', 'hit policy, case,', 'otherwise')
d6 += arrow('M105 48H118') + arrow('M220 48H233')
d6 += box(370, 4, 130, 38, 'ai', 'STEP / READ', 'the agent does it')
d6 += box(370, 49, 130, 38, 'human', 'ASK', 'a person decides')
d6 += box(370, 94, 130, 38, 'stop', 'REFUSE', 'a person or fix clears')
d6 += arrow('M345 38L368 23') + arrow('M345 48H368') + arrow('M345 60L368 110')
d6 += box(530, 40, 185, 56, 'tool', 'Record', 'per row: fired, overridden,', 'ASK wait time')
d6 += arrow('M500 23L528 58') + arrow('M500 68H528') + arrow('M500 113L528 80')
d6 += label(5, 172, 'THE LEARNING LOOP: weekly, where the harness improves', 9, '#2b4c7e', 'start', True)
d6 += box(5, 180, 130, 56, 'human', 'Score', 'a person reads', 'the week')
d6 += box(150, 180, 130, 56, 'ai', 'Propose rows', 'from misses, ranked', 'by driving statements')
d6 += box(295, 180, 130, 56, 'human', 'Review', 'approve, change, drop;', '2nd reviewer near gate')
d6 += box(440, 180, 130, 56, 'tool', 'Promote', 'one small change', 'with a rollback')
d6 += box(585, 180, 130, 56, 'human', 'Retire', 'never fires or mostly', 'overridden; owner only')
d6 += arrow('M135 208H148') + arrow('M280 208H293') + arrow('M425 208H438') + arrow('M570 208H583')
d6 += arrow('M715 68 H719 V252 H70 V238', dash=True)
d6 += label(395, 264, 'the week\'s records feed the score', 9)
d6 += arrow('M505 180 V160 H290 V78', dash=True)
d6 += label(400, 156, 'approved rows return to the tables', 9)
d6 += legend(276)
D6 = svg(722, 292, d6)

# Diagram 7: updates, offered and decided
d7 = ''
sp7 = [('tool', 'New version', 'VERSION and', 'RELEASE-NOTES.md'),
       ('ai', 'Compare + offer', 'one line per', 'improvement'),
       ('human', 'Owner decides', 'apply, skip', 'or later'),
       ('file', 'Record', 'UPDATE-DECISIONS.md', 'kept for next time'),
       ('ai', 'Apply approved', 'own change each,', 'one-revert rollback')]
for i, sp in enumerate(sp7):
    d7 += box(5 + i * 143, 10, 130, 66, *sp)
    if i < 4:
        d7 += arrow(f'M{135+i*143} 43H{146+i*143}')
d7 += arrow('M642 76 V104 H70 V78', dash=True)
d7 += label(356, 118, 'next version: offered again, skipped and later answers included', 9)
d7 += legend(130)
D7 = svg(720, 146, d7)

# Diagram 8: adding RHE to a harness that already exists
d8 = ''
sp8 = [('tool', '1 Install beside', 'own folder rhe/,', 'nothing replaced'),
       ('tool', '2 Scan + map', 'your roles, rules,', 'checks: Yours or Gap'),
       ('human', '3 Ask', 'three questions: roles,', 'gaps, conflicts'),
       ('ai', '4 Add', 'one small change', 'at a time'),
       ('tool', '5 Prove', 'KEPT: every role', 'is still there')]
for i, sp in enumerate(sp8):
    d8 += box(5 + i * 143, 10, 130, 66, *sp)
    if i < 4:
        d8 += arrow(f'M{135+i*143} 43H{146+i*143}')
d8 += legend(92)
D8 = svg(720, 108, d8)

def page(name):
    return open(os.path.join(os.path.dirname(os.path.abspath(__file__)), name)).read()

out = page('overview.tpl.html')

# Version and rule counts come from the repository, never typed by hand (rule D-1; scripts/drift-check.mjs checks).
import glob, re, datetime
_root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
_pkg = os.path.join(_root, 'rules-package')
_version = open(os.path.join(_root, 'VERSION')).read().split()[0]
_date = re.search(r'^## ' + re.escape(_version) + r', (\d{4}-\d{2}-\d{2})', open(os.path.join(_root, 'RELEASE-NOTES.md')).read(), re.M).group(1)

def _rules(path):
    n = sec = checks = 0
    area = ''
    text = open(path).read()
    for block in re.split(r'\n(?=- \*\*[A-Z][A-Z0-9]*-\d+\. |## )', text):
        h = re.match(r'## ([A-Z])\. ', block)
        if block.startswith('## '):
            area = h.group(1) if h else ''
            continue
        if re.match(r'- \*\*[A-Z][A-Z0-9]*-\d+\. ', block):
            n += 1
            sec += area in ('A', 'M', 'C', 'S')
            checks += bool(re.search(r'\*Holds it:\*\s*\[check\]', block))
    return n, sec, checks

_core = _rules(os.path.join(_pkg, 'GENERIC-RULES.md'))
_areas = len(re.findall(r'^## [A-Z]\. ', open(os.path.join(_pkg, 'GENERIC-RULES.md')).read(), re.M))
_packs = [_rules(p) for p in sorted(glob.glob(os.path.join(_pkg, 'packs', '*', 'RULES.md')))]
_facts = {
    '{{VERSION}}': _version,
    '{{MONTH}}': datetime.date.fromisoformat(_date).strftime('%B %Y'),
    '{{CORE}}': str(_core[0]),
    '{{SEC}}': str(_core[1]),
    '{{AREAS}}': str(_areas),
    '{{PACKS}}': str(sum(p[0] for p in _packs)),
    '{{ALL}}': str(_core[0] + sum(p[0] for p in _packs)),
    '{{CHECKS}}': str(_core[2] + sum(p[2] for p in _packs)),
}
for k, v in _facts.items():
    out = out.replace(k, v)
for k, v in {'{{D1}}': D1, '{{D2}}': D2, '{{D3}}': D3, '{{D4}}': D4, '{{D5}}': D5, '{{D6}}': D6, '{{D7}}': D7, '{{D8}}': D8}.items():
    out = out.replace(k, v)
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'overview.html'), 'w').write(out)
print('overview.html written')
