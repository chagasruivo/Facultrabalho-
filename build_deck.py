"""Build the Magalu BP/DRE academic presentation."""
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.oxml.ns import qn
from pptx.chart.data import CategoryChartData
from pptx.enum.chart import XL_CHART_TYPE, XL_LEGEND_POSITION, XL_LABEL_POSITION
from copy import deepcopy
from lxml import etree

# ---------- Design tokens ----------
PRIMARY      = RGBColor(0x0F, 0x3D, 0x91)
PRIMARY_DARK = RGBColor(0x0A, 0x2A, 0x66)
ACCENT       = RGBColor(0xFF, 0xCB, 0x05)
ACCENT_SOFT  = RGBColor(0xFF, 0xF4, 0xC2)
N900         = RGBColor(0x0E, 0x11, 0x16)
N600         = RGBColor(0x4B, 0x55, 0x63)
N300         = RGBColor(0xD1, 0xD5, 0xDB)
N100         = RGBColor(0xF5, 0xF6, 0xF8)
WHITE        = RGBColor(0xFF, 0xFF, 0xFF)
POSITIVE     = RGBColor(0x05, 0x96, 0x69)
NEGATIVE     = RGBColor(0xDC, 0x26, 0x26)

FONT = "Calibri"

# 16:9 widescreen
SLIDE_W = Inches(13.333)
SLIDE_H = Inches(7.5)

prs = Presentation()
prs.slide_width = SLIDE_W
prs.slide_height = SLIDE_H

BLANK = prs.slide_layouts[6]

# ---------- Helpers ----------
def add_rect(slide, x, y, w, h, fill=None, line=None, line_w=None, shape=MSO_SHAPE.RECTANGLE):
    s = slide.shapes.add_shape(shape, x, y, w, h)
    s.shadow.inherit = False
    if fill is None:
        s.fill.background()
    else:
        s.fill.solid()
        s.fill.fore_color.rgb = fill
    if line is None:
        s.line.fill.background()
    else:
        s.line.color.rgb = line
        if line_w is not None:
            s.line.width = line_w
    return s

def add_text(slide, x, y, w, h, text, *, font=FONT, size=14, bold=False, color=N900,
             align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, italic=False, spacing=None,
             line_spacing=None):
    tb = slide.shapes.add_textbox(x, y, w, h)
    tf = tb.text_frame
    tf.margin_left = tf.margin_right = Emu(0)
    tf.margin_top = tf.margin_bottom = Emu(0)
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    if isinstance(text, str):
        text = [text]
    for i, line in enumerate(text):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        if line_spacing:
            p.line_spacing = line_spacing
        r = p.add_run()
        r.text = line
        r.font.name = font
        r.font.size = Pt(size)
        r.font.bold = bold
        r.font.italic = italic
        r.font.color.rgb = color
        if spacing is not None:
            rPr = r._r.get_or_add_rPr()
            rPr.set("spc", str(spacing))
    return tb

def add_runs(slide, x, y, w, h, runs, *, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP):
    """runs: list of dicts {text, size, bold, color, font, italic}"""
    tb = slide.shapes.add_textbox(x, y, w, h)
    tf = tb.text_frame
    tf.margin_left = tf.margin_right = Emu(0)
    tf.margin_top = tf.margin_bottom = Emu(0)
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    p = tf.paragraphs[0]
    p.alignment = align
    for i, r_def in enumerate(runs):
        r = p.add_run()
        r.text = r_def["text"]
        r.font.name = r_def.get("font", FONT)
        r.font.size = Pt(r_def.get("size", 14))
        r.font.bold = r_def.get("bold", False)
        r.font.italic = r_def.get("italic", False)
        r.font.color.rgb = r_def.get("color", N900)
    return tb

def add_line(slide, x1, y1, x2, y2, color=N300, weight=0.75):
    line = slide.shapes.add_connector(1, x1, y1, x2, y2)
    line.line.color.rgb = color
    line.line.width = Pt(weight)
    return line

def add_footer(slide, page_num):
    # Left: brand mark
    add_text(slide, Inches(0.5), Inches(7.1), Inches(4), Inches(0.3),
             "MAGALU · ANÁLISE CONTÁBIL 2025", size=9, color=N600, spacing=200)
    # Right: slide number
    add_text(slide, Inches(12.0), Inches(7.1), Inches(0.8), Inches(0.3),
             f"{page_num} / 14", size=9, color=N600, align=PP_ALIGN.RIGHT)
    # Top hairline
    add_line(slide, Inches(0.5), Inches(7.05), Inches(12.83), Inches(7.05),
             color=N300, weight=0.5)

def slide_title(slide, title, subtitle=None, *, top=Inches(0.5)):
    add_text(slide, Inches(0.5), top, Inches(12.5), Inches(0.7),
             title, size=28, bold=True, color=PRIMARY)
    if subtitle:
        add_text(slide, Inches(0.5), top + Inches(0.65), Inches(12.5), Inches(0.45),
                 subtitle, size=14, color=N600)

def fill_slide_bg(slide, color):
    bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, SLIDE_W, SLIDE_H)
    bg.shadow.inherit = False
    bg.fill.solid()
    bg.fill.fore_color.rgb = color
    bg.line.fill.background()
    # send to back
    spTree = bg._element.getparent()
    spTree.remove(bg._element)
    spTree.insert(2, bg._element)
    return bg

# ============================================================
# SLIDE 1 — CAPA
# ============================================================
s1 = prs.slides.add_slide(BLANK)
fill_slide_bg(s1, PRIMARY_DARK)

# Top right tag
add_text(s1, Inches(9.5), Inches(0.45), Inches(3.4), Inches(0.3),
         "PUCPR · CONTABILIDADE · 2026", size=10, color=WHITE,
         align=PP_ALIGN.RIGHT, spacing=300)

# Eyebrow
add_text(s1, Inches(0.9), Inches(2.4), Inches(8), Inches(0.4),
         "ANÁLISE CONTÁBIL", size=12, bold=True, color=ACCENT, spacing=400)

# Title
add_text(s1, Inches(0.9), Inches(2.85), Inches(11.5), Inches(1.2),
         "Magazine Luiza S.A.", size=54, bold=True, color=WHITE)

# Subtitle
add_text(s1, Inches(0.9), Inches(4.05), Inches(11.5), Inches(0.7),
         "Balanço Patrimonial e Demonstração do Resultado · Exercício 2025",
         size=22, color=WHITE)

# Yellow accent line
add_rect(s1, Inches(0.9), Inches(5.0), Inches(0.8), Pt(4), fill=ACCENT)

# Presented by
add_text(s1, Inches(0.9), Inches(5.3), Inches(11.5), Inches(0.4),
         "Apresentado por: [NOME 1] · [NOME 2] · [NOME 3]",
         size=14, color=WHITE)

# Bottom hint
add_text(s1, Inches(0.9), Inches(6.7), Inches(11.5), Inches(0.4),
         "Disciplina de Contabilidade · Curso de Marketing",
         size=11, color=WHITE, italic=True)

# ============================================================
# SLIDE 2 — A EMPRESA
# ============================================================
s2 = prs.slides.add_slide(BLANK)
slide_title(s2, "Quem é a Magalu",
            "De uma loja de presentes em Franca/SP a uma das maiores plataformas de varejo do Brasil")

# Left timeline
timeline_x = Inches(0.7)
timeline_top = Inches(1.8)
# Vertical line through markers
add_rect(s2, timeline_x + Inches(0.25), timeline_top, Pt(2), Inches(4.7),
         fill=N300)

milestones = [
    ("1957", "Casal Luiza Trajano Donato e Pelegrino José Donato fundam \"A Cristaleira\" em Franca/SP."),
    ("1966", "Loja é rebatizada \"Magazine Luiza\" após votação popular em rádio local."),
    ("1991", "Luiza Helena Trajano (sobrinha) assume a gestão e profissionaliza a empresa."),
    ("2011", "IPO na B3 (segmento Novo Mercado), ticker MGLU3."),
    ("2016", "Frederico Trajano assume como CEO e lidera a virada digital."),
]
ms_h = Inches(0.95)
for i, (year, desc) in enumerate(milestones):
    y = timeline_top + ms_h * i
    # Dot
    dot = add_rect(s2, timeline_x + Inches(0.10), y + Inches(0.12),
                   Inches(0.32), Inches(0.32),
                   fill=ACCENT, shape=MSO_SHAPE.OVAL)
    # Year
    add_text(s2, timeline_x + Inches(0.7), y, Inches(1.0), Inches(0.4),
             year, size=18, bold=True, color=PRIMARY)
    # Description
    add_text(s2, timeline_x + Inches(1.7), y + Inches(0.05), Inches(5.4), Inches(0.85),
             desc, size=12, color=N600, line_spacing=1.15)

# Right card: Identidade
card_x = Inches(8.4)
card_y = Inches(1.8)
card_w = Inches(4.4)
card_h = Inches(4.7)
add_rect(s2, card_x, card_y, card_w, card_h, fill=N100)
# Accent strip
add_rect(s2, card_x, card_y, Inches(0.12), card_h, fill=ACCENT)

add_text(s2, card_x + Inches(0.4), card_y + Inches(0.3), card_w - Inches(0.6), Inches(0.4),
         "IDENTIDADE", size=11, bold=True, color=PRIMARY, spacing=300)

identity = [
    ("Razão social",  "Magazine Luiza S.A."),
    ("Sede",          "Franca – SP"),
    ("Ticker B3",     "MGLU3 (Novo Mercado)"),
    ("CEO",           "Frederico Trajano"),
    ("Conselho",      "Luiza Helena Trajano"),
    ("Auditor",       "Ernst & Young"),
]
row_y = card_y + Inches(0.95)
for label, value in identity:
    add_text(s2, card_x + Inches(0.4), row_y, card_w - Inches(0.6), Inches(0.25),
             label.upper(), size=9, color=N600, spacing=200)
    add_text(s2, card_x + Inches(0.4), row_y + Inches(0.22), card_w - Inches(0.6), Inches(0.35),
             value, size=14, bold=True, color=N900)
    row_y += Inches(0.6)

add_footer(s2, 2)

# ============================================================
# SLIDE 3 — ESTRUTURA OPERACIONAL E CONCORRENTES
# ============================================================
s3 = prs.slides.add_slide(BLANK)
slide_title(s3, "Operação e cenário competitivo",
            "Magalu em números e o tabuleiro do varejo brasileiro")

# 4 KPI cards
kpis = [
    ("1.246",       "Lojas físicas no Brasil"),
    ("21",          "Centros de distribuição"),
    ("~35 mil",     "Colaboradores"),
    ("R$ 38,7 bi",  "Receita líquida 2025"),
]
kpi_y = Inches(1.8)
kpi_h = Inches(1.7)
gap = Inches(0.2)
total_w = Inches(13.333) - Inches(1.0) - gap * 3
kpi_w = total_w / 4
for i, (val, lbl) in enumerate(kpis):
    x = Inches(0.5) + (kpi_w + gap) * i
    add_rect(s3, x, kpi_y, kpi_w, kpi_h, fill=N100)
    add_text(s3, x, kpi_y + Inches(0.3), kpi_w, Inches(0.9),
             val, size=36, bold=True, color=PRIMARY, align=PP_ALIGN.CENTER)
    add_text(s3, x, kpi_y + Inches(1.2), kpi_w, Inches(0.4),
             lbl, size=12, color=N600, align=PP_ALIGN.CENTER)

# Row 2 — Segment + competitors
row2_y = Inches(3.9)
# Left: Segmento
add_text(s3, Inches(0.5), row2_y, Inches(6.0), Inches(0.4),
         "SEGMENTO DE ATUAÇÃO", size=11, bold=True, color=PRIMARY, spacing=300)
add_text(s3, Inches(0.5), row2_y + Inches(0.45), Inches(6.0), Inches(2.5),
         "Varejo multicanal (lojas físicas, e-commerce e SuperApp) com forte componente "
         "de tecnologia e logística. Atua também em logística (Magalu Log), serviços "
         "financeiros (Magalupay, Luizacred), tecnologia (Luizalabs), consórcios (LAC) "
         "e food delivery (AiQfome).",
         size=13, color=N600, line_spacing=1.3)

# Right: Competitors as pills
add_text(s3, Inches(7.0), row2_y, Inches(5.8), Inches(0.4),
         "PRINCIPAIS CONCORRENTES", size=11, bold=True, color=PRIMARY, spacing=300)
competitors = ["Mercado Livre", "Amazon Brasil", "Grupo Casas Bahia",
               "Shopee", "AliExpress", "Americanas"]
pill_x_start = Inches(7.0)
pill_y = row2_y + Inches(0.55)
cx = pill_x_start
cy = pill_y
row_max = Inches(12.83)
for name in competitors:
    # estimate width
    pw = Inches(0.35 + 0.10 * len(name))
    if cx + pw > row_max:
        cx = pill_x_start
        cy += Inches(0.55)
    pill = add_rect(s3, cx, cy, pw, Inches(0.42), fill=N100,
                    shape=MSO_SHAPE.ROUNDED_RECTANGLE)
    pill.adjustments[0] = 0.5
    add_text(s3, cx, cy + Inches(0.06), pw, Inches(0.32),
             name, size=12, bold=True, color=PRIMARY, align=PP_ALIGN.CENTER)
    cx += pw + Inches(0.12)

# Note about Americanas
add_text(s3, Inches(7.0), row2_y + Inches(2.0), Inches(5.8), Inches(0.4),
         "* Americanas atualmente também atua como parceira marketplace.",
         size=10, italic=True, color=N600)

add_footer(s3, 3)

# ============================================================
# SLIDE 4 — ESTRUTURA CONCEITUAL DO BP
# ============================================================
s4 = prs.slides.add_slide(BLANK)
slide_title(s4, "Como o Balanço Patrimonial é estruturado",
            "BP = fotografia da posição patrimonial e financeira da empresa em uma data")

# T diagram
t_top = Inches(1.9)
t_h = Inches(4.6)
t_left_x = Inches(1.0)
t_right_x = Inches(7.2)
side_w = Inches(5.1)

# Left side header
add_rect(s4, t_left_x, t_top, side_w, Inches(0.55), fill=PRIMARY)
add_text(s4, t_left_x, t_top + Inches(0.1), side_w, Inches(0.4),
         "ATIVO   ·   onde a empresa aplicou recursos",
         size=14, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
# Left body
add_rect(s4, t_left_x, t_top + Inches(0.55), side_w, t_h - Inches(0.55),
         fill=WHITE, line=N300, line_w=Pt(0.75))

# ATIVO content
ax = t_left_x + Inches(0.4)
ay = t_top + Inches(0.85)
add_text(s4, ax, ay, side_w - Inches(0.8), Inches(0.4),
         "ATIVO CIRCULANTE", size=14, bold=True, color=PRIMARY)
add_text(s4, ax + Inches(0.2), ay + Inches(0.4), side_w - Inches(1.0), Inches(0.45),
         "Caixa · Contas a receber · Estoques · Tributos a recuperar",
         size=11, color=N600)
# Divider
add_line(s4, ax, ay + Inches(0.95), t_left_x + side_w - Inches(0.4), ay + Inches(0.95),
         color=N300)
add_text(s4, ax, ay + Inches(1.10), side_w - Inches(0.8), Inches(0.4),
         "ATIVO NÃO CIRCULANTE", size=14, bold=True, color=PRIMARY)
ay2 = ay + Inches(1.55)
for line in ["• Realizável a longo prazo",
             "• Investimentos",
             "• Imobilizado",
             "• Intangível"]:
    add_text(s4, ax + Inches(0.2), ay2, side_w - Inches(1.0), Inches(0.32),
             line, size=11, color=N600)
    ay2 += Inches(0.32)

# Right side header
add_rect(s4, t_right_x, t_top, side_w, Inches(0.55), fill=PRIMARY)
add_text(s4, t_right_x, t_top + Inches(0.1), side_w, Inches(0.4),
         "PASSIVO + PL   ·   de onde vieram os recursos",
         size=14, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
# Right body
add_rect(s4, t_right_x, t_top + Inches(0.55), side_w, t_h - Inches(0.55),
         fill=ACCENT_SOFT, line=N300, line_w=Pt(0.75))

bx = t_right_x + Inches(0.4)
by = t_top + Inches(0.85)
add_text(s4, bx, by, side_w - Inches(0.8), Inches(0.4),
         "PASSIVO CIRCULANTE", size=14, bold=True, color=N900)
add_text(s4, bx + Inches(0.2), by + Inches(0.4), side_w - Inches(1.0), Inches(0.45),
         "Fornecedores · Empréstimos CP · Salários · Tributos",
         size=11, color=N600)
add_line(s4, bx, by + Inches(0.95), t_right_x + side_w - Inches(0.4), by + Inches(0.95),
         color=N300)
add_text(s4, bx, by + Inches(1.05), side_w - Inches(0.8), Inches(0.35),
         "PASSIVO NÃO CIRCULANTE", size=14, bold=True, color=N900)
add_text(s4, bx + Inches(0.2), by + Inches(1.4), side_w - Inches(1.0), Inches(0.45),
         "Empréstimos LP · Arrendamentos · Provisões",
         size=11, color=N600)
add_line(s4, bx, by + Inches(1.95), t_right_x + side_w - Inches(0.4), by + Inches(1.95),
         color=N300)
add_text(s4, bx, by + Inches(2.05), side_w - Inches(0.8), Inches(0.35),
         "PATRIMÔNIO LÍQUIDO", size=14, bold=True, color=N900)
add_text(s4, bx + Inches(0.2), by + Inches(2.4), side_w - Inches(1.0), Inches(0.45),
         "Capital social · Reservas · Ajuste de avaliação patrimonial",
         size=11, color=N600)

# Caption
add_runs(s4, Inches(0.7), Inches(6.6), Inches(12.0), Inches(0.4), [
    {"text": "O lado esquerdo (Ativo) mostra ", "size": 11, "color": N600},
    {"text": "onde a empresa aplicou recursos", "size": 11, "color": N900, "bold": True},
    {"text": ". O lado direito (Passivo + PL) mostra ", "size": 11, "color": N600},
    {"text": "de onde esses recursos vieram", "size": 11, "color": N900, "bold": True},
    {"text": ". Os dois lados sempre se equivalem.", "size": 11, "color": N600},
], align=PP_ALIGN.CENTER)

add_footer(s4, 4)

# ============================================================
# SLIDE 5 — BP ATIVO
# ============================================================
def draw_table(slide, x, y, w, headers, rows, *, header_color=PRIMARY,
               row_h=Inches(0.32), col_widths=None, num_align=PP_ALIGN.RIGHT,
               first_col_align=PP_ALIGN.LEFT):
    """Draw a clean table with horizontal hairlines only."""
    n_cols = len(headers)
    if col_widths is None:
        col_widths = [w / n_cols] * n_cols

    cur_y = y
    # Header
    for i, h in enumerate(headers):
        cx = x + sum(col_widths[:i])
        align = first_col_align if i == 0 else num_align
        add_text(slide, cx, cur_y, col_widths[i], Inches(0.36),
                 h, size=10, bold=True, color=header_color, align=align,
                 spacing=200)
    cur_y += Inches(0.36)
    add_line(slide, x, cur_y, x + w, cur_y, color=PRIMARY, weight=1.0)

    for row_def in rows:
        cells = row_def["cells"]
        bold = row_def.get("bold", False)
        color_override = row_def.get("color")
        bg = row_def.get("bg")
        if bg is not None:
            add_rect(slide, x, cur_y, w, row_h, fill=bg)
        for i, cell in enumerate(cells):
            cx = x + sum(col_widths[:i])
            align = first_col_align if i == 0 else num_align
            cell_color = color_override or (PRIMARY if bold else N900)
            # Allow per-cell color override
            if isinstance(cell, tuple):
                txt, c = cell
                add_text(slide, cx + Inches(0.05), cur_y + Inches(0.04),
                         col_widths[i] - Inches(0.1), row_h,
                         txt, size=11, bold=bold, color=c, align=align)
            else:
                add_text(slide, cx + Inches(0.05), cur_y + Inches(0.04),
                         col_widths[i] - Inches(0.1), row_h,
                         cell, size=11, bold=bold, color=cell_color, align=align)
        cur_y += row_h
        add_line(slide, x, cur_y, x + w, cur_y, color=N300, weight=0.5)
    return cur_y

s5 = prs.slides.add_slide(BLANK)
slide_title(s5, "Ativo da Magalu — 31/12/2025",
            "Valores consolidados em R$ milhões")

ativo_rows = [
    {"cells": ["Ativo Circulante", "19.839", "19.551"], "bold": True},
    {"cells": ["   Caixa e equivalentes", "1.576", "1.827"]},
    {"cells": ["   Contas a receber", "5.609", "5.834"]},
    {"cells": ["   Estoques", "7.181", "7.611"]},
    {"cells": ["   Demais contas", "5.473", "4.279"]},
    {"cells": ["Ativo Não Circulante", "18.072", "17.761"], "bold": True},
    {"cells": ["   Imobilizado", "1.895", "1.835"]},
    {"cells": ["   Intangível", "4.555", "4.482"]},
    {"cells": ["   Direito de uso (arrendamentos)", "3.220", "3.235"]},
    {"cells": ["   Demais contas", "8.402", "8.209"]},
]
table_w = Inches(7.6)
draw_table(s5, Inches(0.5), Inches(1.85), table_w,
           ["Conta", "2025", "2024"],
           ativo_rows,
           col_widths=[Inches(4.6), Inches(1.5), Inches(1.5)])

# Right card
cx = Inches(8.6)
cy = Inches(1.85)
cw = Inches(4.2)
ch = Inches(3.6)
add_rect(s5, cx, cy, cw, ch, fill=PRIMARY)
add_text(s5, cx, cy + Inches(0.5), cw, Inches(0.4),
         "TOTAL DO ATIVO", size=11, bold=True, color=ACCENT,
         align=PP_ALIGN.CENTER, spacing=300)
add_text(s5, cx, cy + Inches(1.0), cw, Inches(1.4),
         "R$ 37,9 bi", size=58, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
add_text(s5, cx, cy + Inches(2.4), cw, Inches(0.4),
         "Consolidado · 31/12/2025", size=12, color=WHITE, align=PP_ALIGN.CENTER)
# Variation badge
add_rect(s5, cx + Inches(1.2), cy + Inches(2.95), Inches(1.8), Inches(0.4),
         fill=ACCENT, shape=MSO_SHAPE.ROUNDED_RECTANGLE)
add_text(s5, cx + Inches(1.2), cy + Inches(3.0), Inches(1.8), Inches(0.3),
         "▲ +1,6% vs. 2024", size=11, bold=True, color=N900,
         align=PP_ALIGN.CENTER)

# Reading note
add_rect(s5, Inches(8.6), Inches(5.7), Inches(4.2), Inches(0.85), fill=N100)
add_text(s5, Inches(8.75), Inches(5.78), Inches(4.0), Inches(0.3),
         "LEITURA RÁPIDA", size=9, bold=True, color=PRIMARY, spacing=300)
add_text(s5, Inches(8.75), Inches(6.05), Inches(4.0), Inches(0.5),
         "Estoques (R$ 7,18 bi) e contas a receber (R$ 5,61 bi) concentram a maior parte do AC.",
         size=10, color=N600, line_spacing=1.2)

# Source footer
add_text(s5, Inches(0.5), Inches(6.6), Inches(8), Inches(0.3),
         "Fonte: DFP Magazine Luiza 31/12/2025 (auditado por EY).",
         size=9, italic=True, color=N600)

add_footer(s5, 5)

# ============================================================
# SLIDE 6 — BP PASSIVO + PL
# ============================================================
s6 = prs.slides.add_slide(BLANK)
slide_title(s6, "Passivo + Patrimônio Líquido — 31/12/2025",
            "De onde vêm os R$ 37,9 bi de recursos da empresa")

passivo_rows = [
    {"cells": ["Passivo Circulante", "17.183", "16.711"], "bold": True},
    {"cells": ["   Fornecedores", "8.143", "7.183"]},
    {"cells": ["   Fornecedores – convênio", "3.356", "3.100"]},
    {"cells": ["   Empréstimos e financiamentos", "998", "1.402"]},
    {"cells": ["   Arrendamento mercantil", "454", "453"]},
    {"cells": ["   Demais contas", "4.232", "4.573"]},
    {"cells": ["Passivo Não Circulante", "9.450", "9.282"], "bold": True},
    {"cells": ["   Empréstimos e financiamentos", "3.946", "3.180"]},
    {"cells": ["   Arrendamento mercantil", "3.130", "3.081"]},
    {"cells": ["   Provisão para riscos", "1.364", "1.857"]},
    {"cells": ["   Demais contas", "1.010", "1.164"]},
    {"cells": ["Patrimônio Líquido", "11.278", "11.319"], "bold": True},
]
draw_table(s6, Inches(0.5), Inches(1.85), Inches(7.6),
           ["Conta", "2025", "2024"],
           passivo_rows,
           col_widths=[Inches(4.6), Inches(1.5), Inches(1.5)])

# Right side: 2 stacked cards
cx = Inches(8.6)
cw = Inches(4.2)

# Card 1 — Capital de Terceiros
y1 = Inches(1.85)
add_rect(s6, cx, y1, cw, Inches(2.15), fill=PRIMARY)
add_text(s6, cx, y1 + Inches(0.25), cw, Inches(0.4),
         "CAPITAL DE TERCEIROS", size=10, bold=True, color=ACCENT,
         align=PP_ALIGN.CENTER, spacing=300)
add_text(s6, cx, y1 + Inches(0.65), cw, Inches(1.1),
         "R$ 26,6 bi", size=46, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
add_text(s6, cx, y1 + Inches(1.7), cw, Inches(0.35),
         "Passivo Total (PC + PNC)", size=11, color=WHITE, align=PP_ALIGN.CENTER)

# Card 2 — Capital Próprio
y2 = Inches(4.15)
add_rect(s6, cx, y2, cw, Inches(2.15), fill=ACCENT)
add_text(s6, cx, y2 + Inches(0.25), cw, Inches(0.4),
         "CAPITAL PRÓPRIO", size=10, bold=True, color=PRIMARY,
         align=PP_ALIGN.CENTER, spacing=300)
add_text(s6, cx, y2 + Inches(0.65), cw, Inches(1.1),
         "R$ 11,3 bi", size=46, bold=True, color=N900, align=PP_ALIGN.CENTER)
add_text(s6, cx, y2 + Inches(1.7), cw, Inches(0.35),
         "Patrimônio Líquido", size=11, color=N900, align=PP_ALIGN.CENTER)

# Source footer
add_text(s6, Inches(0.5), Inches(6.6), Inches(8), Inches(0.3),
         "Fonte: DFP Magazine Luiza 31/12/2025 (auditado por EY).",
         size=9, italic=True, color=N600)

add_footer(s6, 6)

# ============================================================
# SLIDE 7 — CCL
# ============================================================
s7 = prs.slides.add_slide(BLANK)
slide_title(s7, "Capital Circulante Líquido (CCL)",
            "Mede a folga financeira de curto prazo da empresa")

# Formula row
formula_y = Inches(2.5)
card_h = Inches(1.9)
small_w = Inches(3.2)
big_w = Inches(3.8)
op_w = Inches(0.5)

# Positions
total_w = small_w * 2 + big_w + op_w * 2
start_x = (SLIDE_W - total_w) / 2

# AC card
x = start_x
add_rect(s7, x, formula_y, small_w, card_h, fill=N100)
add_text(s7, x, formula_y + Inches(0.25), small_w, Inches(0.4),
         "ATIVO CIRCULANTE", size=11, bold=True, color=PRIMARY,
         align=PP_ALIGN.CENTER, spacing=300)
add_text(s7, x, formula_y + Inches(0.7), small_w, Inches(0.9),
         "R$ 19,84 bi", size=32, bold=True, color=PRIMARY, align=PP_ALIGN.CENTER)
add_text(s7, x, formula_y + Inches(1.5), small_w, Inches(0.35),
         "obrigações que viram caixa em até 12 meses",
         size=9, italic=True, color=N600, align=PP_ALIGN.CENTER)
# minus
x += small_w
add_text(s7, x, formula_y + Inches(0.65), op_w, Inches(0.6),
         "−", size=44, bold=True, color=N900, align=PP_ALIGN.CENTER)
# PC card
x += op_w
add_rect(s7, x, formula_y, small_w, card_h, fill=N100)
add_text(s7, x, formula_y + Inches(0.25), small_w, Inches(0.4),
         "PASSIVO CIRCULANTE", size=11, bold=True, color=PRIMARY,
         align=PP_ALIGN.CENTER, spacing=300)
add_text(s7, x, formula_y + Inches(0.7), small_w, Inches(0.9),
         "R$ 17,18 bi", size=32, bold=True, color=PRIMARY, align=PP_ALIGN.CENTER)
add_text(s7, x, formula_y + Inches(1.5), small_w, Inches(0.35),
         "dívidas vencendo nos próximos 12 meses",
         size=9, italic=True, color=N600, align=PP_ALIGN.CENTER)
# equals
x += small_w
add_text(s7, x, formula_y + Inches(0.65), op_w, Inches(0.6),
         "=", size=44, bold=True, color=N900, align=PP_ALIGN.CENTER)
# CCL card
x += op_w
add_rect(s7, x, formula_y - Inches(0.15), big_w, card_h + Inches(0.3), fill=ACCENT)
add_text(s7, x, formula_y + Inches(0.15), big_w, Inches(0.4),
         "CCL", size=12, bold=True, color=PRIMARY,
         align=PP_ALIGN.CENTER, spacing=400)
add_text(s7, x, formula_y + Inches(0.6), big_w, Inches(1.2),
         "R$ 2,66 bi", size=54, bold=True, color=N900, align=PP_ALIGN.CENTER)
add_text(s7, x, formula_y + Inches(1.65), big_w, Inches(0.35),
         "folga de curto prazo",
         size=10, italic=True, color=N900, align=PP_ALIGN.CENTER)

# Interpretation box
ix = Inches(1.5)
iy = Inches(5.2)
iw = Inches(10.3)
ih = Inches(1.4)
add_rect(s7, ix, iy, iw, ih, fill=N100)
add_rect(s7, ix, iy, Inches(0.12), ih, fill=POSITIVE)
add_text(s7, ix + Inches(0.4), iy + Inches(0.18), iw - Inches(0.6), Inches(0.35),
         "INTERPRETAÇÃO  ·  LIQUIDEZ SAUDÁVEL", size=10, bold=True, color=POSITIVE,
         spacing=300)
add_runs(s7, ix + Inches(0.4), iy + Inches(0.55), iw - Inches(0.6), Inches(0.8), [
    {"text": "CCL positivo de R$ 2,66 bilhões. ", "size": 13, "bold": True, "color": N900},
    {"text": "A Magalu tem ativos de curto prazo suficientes para cobrir todas as obrigações imediatas, com folga. Indica capacidade de honrar fornecedores, salários e empréstimos vencendo no próximo ano.",
     "size": 13, "color": N600},
])

add_footer(s7, 7)

# ============================================================
# SLIDE 8 — COMPOSIÇÃO DO ENDIVIDAMENTO
# ============================================================
s8 = prs.slides.add_slide(BLANK)
slide_title(s8, "Composição do Endividamento",
            "Quem financia os ativos da Magalu?")

# Donut chart
chart_data = CategoryChartData()
chart_data.categories = ["Capital de Terceiros", "Capital Próprio"]
chart_data.add_series("Composição", (70.25, 29.75))

chart_x = Inches(0.7)
chart_y = Inches(1.7)
chart_w = Inches(5.5)
chart_h = Inches(5.0)
chart_shape = s8.shapes.add_chart(
    XL_CHART_TYPE.DOUGHNUT, chart_x, chart_y, chart_w, chart_h, chart_data
)
chart = chart_shape.chart
chart.has_title = False
chart.has_legend = False

plot = chart.plots[0]
plot.has_data_labels = False

# Style each slice
points = plot.series[0].points
fills = [PRIMARY, ACCENT]
for i, point in enumerate(points):
    point.format.fill.solid()
    point.format.fill.fore_color.rgb = fills[i]
    point.format.line.color.rgb = WHITE
    point.format.line.width = Pt(2)

# Set hole size on donut (XML)
plot_xml = plot._element
# doughnutHoleSize
holesize = plot_xml.find(qn('c:holeSize'))
if holesize is None:
    holesize = etree.SubElement(plot_xml, qn('c:holeSize'))
holesize.set('val', '60')

# Center label on donut
add_text(s8, chart_x + Inches(1.4), chart_y + Inches(2.0), Inches(2.7), Inches(0.5),
         "R$ 37,9 bi", size=24, bold=True, color=N900, align=PP_ALIGN.CENTER)
add_text(s8, chart_x + Inches(1.4), chart_y + Inches(2.5), Inches(2.7), Inches(0.4),
         "TOTAL", size=11, color=N600, align=PP_ALIGN.CENTER, spacing=400)

# Right: data list
dx = Inches(7.2)
dy = Inches(2.0)
# Row 1
add_rect(s8, dx, dy, Inches(0.32), Inches(0.32), fill=PRIMARY)
add_text(s8, dx + Inches(0.55), dy - Inches(0.05), Inches(5.5), Inches(0.5),
         "70,25%  ·  Capital de Terceiros", size=20, bold=True, color=PRIMARY)
add_text(s8, dx + Inches(0.55), dy + Inches(0.45), Inches(5.5), Inches(0.4),
         "Passivo Total · R$ 26,63 bilhões", size=13, color=N600, italic=True)

# Row 2
dy2 = dy + Inches(1.4)
add_rect(s8, dx, dy2, Inches(0.32), Inches(0.32), fill=ACCENT)
add_text(s8, dx + Inches(0.55), dy2 - Inches(0.05), Inches(5.5), Inches(0.5),
         "29,75%  ·  Capital Próprio", size=20, bold=True, color=PRIMARY)
add_text(s8, dx + Inches(0.55), dy2 + Inches(0.45), Inches(5.5), Inches(0.4),
         "Patrimônio Líquido · R$ 11,28 bilhões", size=13, color=N600, italic=True)

# Interpretation box
ix = Inches(0.7)
iy = Inches(5.95)
iw = Inches(12.0)
ih = Inches(0.85)
add_rect(s8, ix, iy, iw, ih, fill=N100)
add_rect(s8, ix, iy, Inches(0.12), ih, fill=PRIMARY)
add_runs(s8, ix + Inches(0.3), iy + Inches(0.18), iw - Inches(0.5), Inches(0.55), [
    {"text": "Alta alavancagem", "size": 12, "bold": True, "color": N900},
    {"text": ", padrão comum no varejo (forte uso de fornecedores como fonte de financiamento). 70% dos ativos vêm de terceiros — exige gestão cuidadosa do caixa em cenário de juros altos.",
     "size": 12, "color": N600},
])

add_footer(s8, 8)

# ============================================================
# SLIDE 9 — DECISÕES A PARTIR DO BP
# ============================================================
def decision_card(slide, x, y, w, h, tag, title, body):
    add_rect(slide, x, y, w, h, fill=WHITE, line=N300, line_w=Pt(0.75))
    # Top accent bar
    add_rect(slide, x, y, w, Inches(0.1), fill=ACCENT)
    # Tag pill
    pill_w = Inches(0.5 + 0.10 * len(tag))
    pill = add_rect(slide, x + Inches(0.4), y + Inches(0.35),
                    pill_w, Inches(0.36), fill=ACCENT,
                    shape=MSO_SHAPE.ROUNDED_RECTANGLE)
    add_text(slide, x + Inches(0.4), y + Inches(0.4), pill_w, Inches(0.3),
             tag, size=9, bold=True, color=N900, align=PP_ALIGN.CENTER, spacing=300)
    # Title
    add_text(slide, x + Inches(0.4), y + Inches(0.95), w - Inches(0.8), Inches(0.9),
             title, size=20, bold=True, color=PRIMARY, line_spacing=1.1)
    # Body
    add_text(slide, x + Inches(0.4), y + Inches(2.05), w - Inches(0.8), h - Inches(2.2),
             body, size=12, color=N600, line_spacing=1.35)

s9 = prs.slides.add_slide(BLANK)
slide_title(s9, "3 decisões possíveis a partir do Balanço Patrimonial",
            "Cada perfil de leitor extrai um movimento diferente do mesmo BP")

card_y = Inches(1.95)
card_h = Inches(4.7)
gap = Inches(0.3)
total_w = Inches(13.333) - Inches(1.0) - gap * 2
cw = total_w / 3

decisions_bp = [
    ("GESTOR FINANCEIRO", "Acelerar o giro de estoques",
     "Com R$ 7,18 bi parados em estoques (36% do AC) e R$ 998 mi em empréstimos vencendo no curto prazo, o CFO pode promover campanhas de liquidação e renegociar prazos com fornecedores para liberar caixa e reduzir o custo financeiro."),
    ("INVESTIDOR", "Reavaliar exposição ao papel",
     "Com 70% de capital de terceiros e PL praticamente estável, o investidor avalia se a alavancagem alta justifica o risco. A leitura conjunta com o resultado guia a decisão de manter, aumentar ou reduzir posição em MGLU3."),
    ("BANCO / FORNECEDOR", "Definir condições de crédito",
     "Bancos avaliando concessão de crédito olham CCL positivo + R$ 1,58 bi em caixa + endividamento de 70%. Podem oferecer linhas com garantia em recebíveis (Magalu já tem R$ 5,13 bi cedidos) em vez de crédito limpo."),
]
for i, (tag, title, body) in enumerate(decisions_bp):
    x = Inches(0.5) + (cw + gap) * i
    decision_card(s9, x, card_y, cw, card_h, tag, title, body)

add_footer(s9, 9)

# ============================================================
# SLIDE 10 — DRE CONCEITUAL
# ============================================================
s10 = prs.slides.add_slide(BLANK)
slide_title(s10, "Como a Demonstração do Resultado é estruturada",
            "DRE = filme do desempenho da empresa ao longo do exercício")

# Cascade — 11 lines, alternating subtotal vs. deduction
dre_steps = [
    ("Receita Bruta de Vendas", True, False),
    ("(−) Deduções (impostos, devoluções, descontos)", False, True),
    ("= Receita Líquida", True, False),
    ("(−) Custo das Mercadorias Vendidas (CMV)", False, True),
    ("= Lucro Bruto", True, False),
    ("(−) Despesas Operacionais (vendas, G&A, depreciação)", False, True),
    ("= Lucro Operacional (antes do resultado financeiro)", True, False),
    ("(±) Resultado Financeiro (receitas − despesas financeiras)", False, True),
    ("= Lucro antes do IR/CSLL", True, False),
    ("(−) IR e CSLL", False, True),
    ("= LUCRO LÍQUIDO DO EXERCÍCIO", True, True),  # final highlight
]

start_y = Inches(1.7)
row_h = Inches(0.4)
# Funnel parameters
top_w = Inches(11.0)
bot_w = Inches(6.5)
n = len(dre_steps)

for i, (txt, is_subtotal, is_deduction) in enumerate(dre_steps):
    frac = i / (n - 1)
    w = top_w - (top_w - bot_w) * frac
    x = (SLIDE_W - w) / 2
    y = start_y + row_h * i
    is_final = (i == n - 1)
    if is_final:
        add_rect(s10, x, y, w, row_h - Emu(20000), fill=ACCENT)
        color = N900
        size = 14
        bold = True
    elif is_subtotal:
        add_rect(s10, x, y, w, row_h - Emu(20000), fill=PRIMARY)
        color = WHITE
        size = 13
        bold = True
    else:
        add_rect(s10, x, y, w, row_h - Emu(20000), fill=N100)
        color = N600
        size = 12
        bold = False
    add_text(s10, x, y + Inches(0.04), w, row_h - Inches(0.05),
             txt, size=size, bold=bold, color=color, align=PP_ALIGN.CENTER)

# Caption
add_text(s10, Inches(0.7), Inches(6.55), Inches(12.0), Inches(0.5),
         "Companhias listadas (como a Magalu) costumam publicar a DRE partindo da Receita Líquida. "
         "A Receita Bruta aparece na DVA — Demonstração do Valor Adicionado.",
         size=10, italic=True, color=N600, align=PP_ALIGN.CENTER, line_spacing=1.3)

add_footer(s10, 10)

# ============================================================
# SLIDE 11 — DRE MAGALU
# ============================================================
s11 = prs.slides.add_slide(BLANK)
slide_title(s11, "DRE da Magalu — Exercício 2025",
            "Valores consolidados em R$ milhões")

dre_rows = [
    {"cells": ["Receita Líquida", "38.703", "38.038",
               ("+1,8%", POSITIVE)], "bold": True},
    {"cells": ["   (−) CMV", "(27.149)", "(26.411)",
               ("+2,8%", NEGATIVE)]},
    {"cells": ["= Lucro Bruto", "11.555", "11.627",
               ("−0,6%", NEGATIVE)], "bold": True},
    {"cells": ["   (−) Despesas operacionais", "(9.636)", "(10.065)",
               ("−4,3%", POSITIVE)]},
    {"cells": ["= Lucro Operacional", "1.919", "1.562",
               ("+22,8%", POSITIVE)], "bold": True},
    {"cells": ["   (±) Resultado financeiro", "(2.044)", "(1.475)",
               ("+38,6%", NEGATIVE)]},
    {"cells": ["= LAIR", "(125)", "87",
               ("—", N600)], "bold": True},
    {"cells": ["   (+) IR / CSLL", "330", "361",
               ("—", N600)]},
    {"cells": ["= Lucro Líquido", "205", "449",
               ("−54,4%", NEGATIVE)], "bold": True},
]
draw_table(s11, Inches(0.5), Inches(1.85), Inches(8.0),
           ["Conta", "2025", "2024", "Δ"],
           dre_rows,
           col_widths=[Inches(3.6), Inches(1.5), Inches(1.5), Inches(1.4)])

# KPI cards on right
cx = Inches(9.0)
cw = Inches(3.8)

# Card 1
y1 = Inches(1.85)
add_rect(s11, cx, y1, cw, Inches(2.05), fill=PRIMARY)
add_text(s11, cx, y1 + Inches(0.3), cw, Inches(0.4),
         "RECEITA LÍQUIDA 2025", size=10, bold=True, color=ACCENT,
         align=PP_ALIGN.CENTER, spacing=300)
add_text(s11, cx, y1 + Inches(0.7), cw, Inches(1.1),
         "R$ 38,7 bi", size=42, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
add_text(s11, cx, y1 + Inches(1.65), cw, Inches(0.35),
         "+1,8% vs. 2024", size=11, color=WHITE, align=PP_ALIGN.CENTER)

# Card 2
y2 = Inches(4.1)
add_rect(s11, cx, y2, cw, Inches(2.45), fill=ACCENT)
add_text(s11, cx, y2 + Inches(0.3), cw, Inches(0.4),
         "LUCRO LÍQUIDO 2025", size=10, bold=True, color=PRIMARY,
         align=PP_ALIGN.CENTER, spacing=300)
add_text(s11, cx, y2 + Inches(0.7), cw, Inches(1.1),
         "R$ 205 mi", size=42, bold=True, color=N900, align=PP_ALIGN.CENTER)
add_text(s11, cx, y2 + Inches(1.65), cw, Inches(0.35),
         "vs. R$ 449 mi em 2024", size=11, color=N900, align=PP_ALIGN.CENTER)
add_text(s11, cx, y2 + Inches(1.95), cw, Inches(0.35),
         "▼ −54%", size=12, bold=True, color=NEGATIVE, align=PP_ALIGN.CENTER)

# Source
add_text(s11, Inches(0.5), Inches(6.6), Inches(8), Inches(0.3),
         "Fonte: DFP Magazine Luiza 31/12/2025 (auditado por EY).",
         size=9, italic=True, color=N600)

add_footer(s11, 11)

# ============================================================
# SLIDE 12 — MARGENS
# ============================================================
s12 = prs.slides.add_slide(BLANK)
slide_title(s12, "Margens e indicadores principais",
            "A operação melhorou — o resultado financeiro pesou")

def margin_card(slide, x, y, w, h, label, value, prev, formula, badge_text, badge_color):
    add_rect(slide, x, y, w, h, fill=WHITE, line=N300, line_w=Pt(0.75))
    add_rect(slide, x, y, w, Inches(0.1), fill=PRIMARY)
    # Label
    add_text(slide, x + Inches(0.4), y + Inches(0.4), w - Inches(0.8), Inches(0.4),
             label, size=11, bold=True, color=N600, spacing=400)
    # Big number
    add_text(slide, x + Inches(0.4), y + Inches(0.95), w - Inches(0.8), Inches(1.4),
             value, size=58, bold=True, color=PRIMARY)
    # 2024 line
    add_text(slide, x + Inches(0.4), y + Inches(2.5), w - Inches(0.8), Inches(0.35),
             prev, size=12, color=N600)
    # Formula
    add_text(slide, x + Inches(0.4), y + Inches(2.85), w - Inches(0.8), Inches(0.35),
             formula, size=10, italic=True, color=N600)
    # Badge
    bw = Inches(0.5 + 0.13 * len(badge_text))
    add_rect(slide, x + Inches(0.4), y + h - Inches(0.7), bw, Inches(0.4),
             fill=badge_color, shape=MSO_SHAPE.ROUNDED_RECTANGLE)
    add_text(slide, x + Inches(0.4), y + h - Inches(0.65), bw, Inches(0.3),
             badge_text, size=11, bold=True, color=WHITE, align=PP_ALIGN.CENTER)

card_y = Inches(1.85)
card_h = Inches(3.6)
gap = Inches(0.3)
total_w = Inches(13.333) - Inches(1.0) - gap * 2
cw = total_w / 3

margins = [
    ("MARGEM BRUTA",      "29,85%", "2024: 30,57%",
     "Lucro Bruto / Receita Líquida", "▼  −0,72 p.p.", NEGATIVE),
    ("MARGEM OPERACIONAL", "4,96%",  "2024: 4,11%",
     "Lucro Operacional / Receita Líquida", "▲  +0,85 p.p.", POSITIVE),
    ("MARGEM LÍQUIDA",     "0,53%",  "2024: 1,18%",
     "Lucro Líquido / Receita Líquida", "▼  −0,65 p.p.", NEGATIVE),
]
for i, (lbl, val, prev, fmla, badge, color) in enumerate(margins):
    x = Inches(0.5) + (cw + gap) * i
    margin_card(s12, x, card_y, cw, card_h, lbl, val, prev, fmla, badge, color)

# Reading box
ix = Inches(0.5)
iy = Inches(5.7)
iw = Inches(12.33)
ih = Inches(0.95)
add_rect(s12, ix, iy, iw, ih, fill=N100)
add_rect(s12, ix, iy, Inches(0.12), ih, fill=ACCENT)
add_text(s12, ix + Inches(0.4), iy + Inches(0.15), iw - Inches(0.6), Inches(0.3),
         "LEITURA ANALÍTICA", size=10, bold=True, color=PRIMARY, spacing=400)
add_runs(s12, ix + Inches(0.4), iy + Inches(0.45), iw - Inches(0.6), Inches(0.5), [
    {"text": "A operação está mais eficiente", "size": 13, "bold": True, "color": N900},
    {"text": " (Margem Operacional subiu 0,85 p.p.), mas o resultado financeiro negativo de R$ 2,04 bi (impactado pela Selic alta) consumiu o ganho operacional e derrubou a margem líquida.",
     "size": 13, "color": N600},
])

add_footer(s12, 12)

# ============================================================
# SLIDE 13 — DECISÕES DRE
# ============================================================
s13 = prs.slides.add_slide(BLANK)
slide_title(s13, "3 decisões possíveis a partir da DRE",
            "Onde cada perfil de gestor age após ler o resultado de 2025")

card_y = Inches(1.95)
card_h = Inches(4.7)
gap = Inches(0.3)
total_w = Inches(13.333) - Inches(1.0) - gap * 2
cw = total_w / 3

decisions_dre = [
    ("DIRETOR COMERCIAL", "Reposicionar mix de produtos",
     "Margem Bruta caiu de 30,57% para 29,85%. O gestor pode aumentar o peso do marketplace 3P e do Magalu Ads — ambos com margem muito superior à venda 1P — e cortar SKUs de baixa rentabilidade."),
    ("CFO", "Reestruturar a dívida",
     "Despesas financeiras saltaram +28% (R$ 2,20 → R$ 2,82 bi), zerando o ganho operacional. Pode refinanciar dívidas caras, alongar prazos via debêntures ou planejar novo aumento de capital para desalavancar."),
    ("ACIONISTA", "Decidir manter ou realocar capital",
     "ROE de 1,81% e Margem Líquida de 0,53% são baixos. Mas a Margem Operacional cresceu — o problema está no financeiro, que tende a melhorar com queda da Selic. Decisão: vender ou apostar na recuperação."),
]
for i, (tag, title, body) in enumerate(decisions_dre):
    x = Inches(0.5) + (cw + gap) * i
    decision_card(s13, x, card_y, cw, card_h, tag, title, body)

add_footer(s13, 13)

# ============================================================
# SLIDE 14 — ENCERRAMENTO
# ============================================================
s14 = prs.slides.add_slide(BLANK)
fill_slide_bg(s14, PRIMARY_DARK)

# Eyebrow
add_text(s14, Inches(0.5), Inches(1.7), Inches(12.33), Inches(0.4),
         "OBRIGADO", size=14, bold=True, color=ACCENT,
         align=PP_ALIGN.CENTER, spacing=600)
# Title
add_text(s14, Inches(0.5), Inches(2.25), Inches(12.33), Inches(1.0),
         "Análise concluída.", size=48, bold=True, color=WHITE,
         align=PP_ALIGN.CENTER)
# Subtitle
add_text(s14, Inches(0.5), Inches(3.35), Inches(12.33), Inches(0.5),
         "Magazine Luiza S.A.  ·  BP e DRE  ·  Exercício 2025",
         size=18, color=WHITE, align=PP_ALIGN.CENTER)
# Yellow line
line_w = Inches(1.2)
add_rect(s14, (SLIDE_W - line_w) / 2, Inches(4.1), line_w, Pt(4), fill=ACCENT)

# Sources
add_text(s14, Inches(0.5), Inches(4.5), Inches(12.33), Inches(0.4),
         "FONTES", size=10, bold=True, color=ACCENT,
         align=PP_ALIGN.CENTER, spacing=500)
sources = [
    "Demonstrações Financeiras Consolidadas Magazine Luiza, 31/12/2025 (auditadas por Ernst & Young)",
    "Relatório da Administração Magazine Luiza 2025",
    "Informações disponíveis em: ri.magazineluiza.com.br",
]
sy = Inches(4.95)
for src in sources:
    add_text(s14, Inches(0.5), sy, Inches(12.33), Inches(0.32),
             src, size=11, color=WHITE, align=PP_ALIGN.CENTER)
    sy += Inches(0.32)

# Apresentado por
add_text(s14, Inches(0.5), Inches(6.5), Inches(12.33), Inches(0.4),
         "Apresentado por: [NOME 1]  ·  [NOME 2]  ·  [NOME 3]",
         size=12, color=WHITE, align=PP_ALIGN.CENTER)

# ---------- Save ----------
out_path = "/mnt/user-data/outputs/magalu-bp-dre.pptx"
prs.save(out_path)
print(f"Saved: {out_path}")
print(f"Slides: {len(prs.slides)}")
