# -*- coding: utf-8 -*-
"""Print the DD-254 Interactive user manual. Dependency: reportlab.

Run python build.py beside content.py; it writes DD254_User_Manual.pdf there.
Bahnschrift, which ships with Windows, is embedded where it is installed. Any
other machine, or --fallback, prints with the standard PDF faces instead.
"""
from pathlib import Path
import argparse
import html
import os
import re
import runpy
import struct
import warnings

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph

HERE = Path(__file__).resolve().parent
SOURCE = HERE / 'content.py'
DEFAULT = 'DD254_User_Manual.pdf'
src = runpy.run_path(str(SOURCE))
DOC, TITLE, SUB, VER = (src[k] for k in ('DOC', 'TITLE', 'SUB', 'VER'))
W, H = letter
L = 38
R = W-L
BW = R-L
TOP, END = 90, 731
NAVY, DEEP, INK, MUT = '#1B2A41', '#14273D', '#16191E', '#4B5563'
RED, BLUE, GREEN, AMBER, SLATE = '#C8362F', '#2B6CB0', '#237A4B', '#C26A1B', '#4B5563'
LINE, ICE, MIST, WHITE = '#CDD5DE', '#E5EBF3', '#F6F9FD', '#FFFFFF'
ACC = [SLATE, RED, BLUE, GREEN, AMBER, SLATE, BLUE, GREEN, RED, AMBER, BLUE, SLATE]
BOLD = 'Helvetica-Bold'
BODY = 'Helvetica'
TONE = {'warn':('#FDF0EE','#9C251F','WARNING'), 'note':('#FFF4E7','#82400D','NOTE')}

def faces(fallback):
    """Use only the Windows system installation and the reviewed editable flag.
    Do not package a font, extract instances or accept unverified font paths.
    """
    global BODY
    BODY = 'Helvetica'
    if not fallback and os.name == 'nt':
        font = Path(os.environ.get('WINDIR',r'C:\Windows'))/'Fonts'/'bahnschrift.ttf'
        if font.is_file():
            try:
                raw = font.read_bytes()
                n = struct.unpack_from('>H',raw,4)[0]
                tables = dict((tag,offset) for tag,_,offset,_ in
                              (struct.unpack_from('>4sIII',raw,12+16*i) for i in range(n)))
                flag = struct.unpack_from('>H',raw,tables[b'OS/2']+8)[0]
                if flag != 8 or 'Bahnschrift'.encode('utf-16-be') not in raw:
                    raise ValueError('Unverified font or embedding rights')
                tt = TTFont('Bahnschrift',str(font))
                if tt.face.name not in (b'Bahnschrift', 'Bahnschrift'):
                    raise ValueError('Unexpected PostScript name')
                fm.registerFont(tt)
                BODY = 'Bahnschrift'
                fm.registerFontFamily(BODY,normal=BODY,bold=BOLD,italic='Helvetica-Oblique',
                                      boldItalic='Helvetica-BoldOblique')
            except Exception as e:
                warnings.warn('Using Helvetica: '+str(e))
    print('Body and display face:', BODY)

def safe(s):
    # Four source symbols in v3.5.3. The arrows are navigation delimiters.
    s = str(s).replace('\u2192','\u203a').replace('\u2715','\u00d7')
    html.unescape(s).encode('cp1252')   # fail instead of silently losing glyphs
    return s

def plain(s):
    return html.unescape(re.sub('<[^>]*>','',safe(s)))

def col(c):
    return colors.HexColor(c)

def width(t,f,z):
    return fm.stringWidth(safe(t),f,z)

DESTINATIONS={}
for _i,(_kind,_label) in enumerate(DOC):
    if _kind in ('h1','h2') and re.match(r'^\d+\.',_label):
        DESTINATIONS[_label.split(' ',1)[0].rstrip('.')]='d'+str(_i)

def crosslinks(t):
    """Link only the cross-references in the introductory route, never dates,
    versions, form items or examples in the rest of the manual."""
    def sub(m):
        key=DESTINATIONS.get(m.group(1))
        if not key:return m.group(0)
        return '<link href="#%s" color="#174C79"><u>%s</u></link>'%(key,m.group(0))
    t=re.sub(r'\b(\d+\.\d+)\b(?!\.[\da-z])',sub,t)
    return re.sub(r'\bchapter (\d+)\b',sub,t,flags=re.I)

def para(t,w,z=10.9,ld=14.35,face=None,ink=INK):
    st=ParagraphStyle('manual',fontName=face or BODY,fontSize=z,leading=ld,
                      textColor=col(ink),allowWidows=0,allowOrphans=0,
                      spaceBefore=0,spaceAfter=0,splitLongWords=1)
    # Literal ampersands such as IR&D must not become unknown XML entities.
    t=re.sub(r'&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[\da-fA-F]+;)', '&amp;', safe(t))
    p=Paragraph(t,st)
    p.wrap(w,10000)
    return p

# Page primitives use coordinates in points, measured from the top left.
class Sheet:
    def __init__(self,c):
        self.c=c

    def box(self,x,y,w,h,ink,r=0):
        self.c.setFillColor(col(ink))
        if r:
            self.c.roundRect(x,H-y-h,w,h,r,fill=1,stroke=0)
        else:
            self.c.rect(x,H-y-h,w,h,fill=1,stroke=0)

    def disk(self,x,y,r,ink):
        self.c.setFillColor(col(ink))
        self.c.circle(x,H-y,r,fill=1,stroke=0)

    def line(self,x,y,u,v,ink=LINE,lw=.65):
        self.c.setLineWidth(lw)
        self.c.setStrokeColor(col(ink))
        self.c.line(x,H-y,u,H-v)

    def poly(self,coords,ink):
        p=self.c.beginPath()
        p.moveTo(coords[0][0],H-coords[0][1])
        for x,y in coords[1:]:
            p.lineTo(x,H-y)
        p.close()
        self.c.setFillColor(col(ink))
        self.c.drawPath(p,stroke=0,fill=1)

    def txt(self,x,y,s,z=10,ink=NAVY,f=None,align='left',heavy=False,mw=None):
        f=f or BODY
        s=safe(s)
        if heavy and f=='Helvetica':
            f=BOLD
        w=width(s,f,z)
        if mw is not None and w>mw+.1:
            raise ValueError('Too wide by %.1f: %s'%(w-mw,s))
        if align=='mid': x-=w*.5
        if align=='right': x-=w
        c=self.c
        c.saveState()
        c.setFillColor(col(ink))
        if heavy and f==BODY and BODY!='Helvetica':
            c.setStrokeColor(col(ink))
            c.setLineWidth(.022*z)
            t=c.beginText(x,H-y)
            t.setFont(f,z)
            t.setTextRenderMode(2)
            t.textOut(s)
            t.setTextRenderMode(0)
            c.drawText(t)
        else:
            c.setFont(f,z)
            c.drawString(x,H-y,s)
        c.restoreState()

    def flow(self,p,x,y):
        p.drawOn(self.c,x,H-y-p.height)

    def jump(self,key,x,y,w,h):
        self.c.linkRect('',key,(x,H-y-h,x+w,H-y),relative=0,thickness=0)

    def anchor(self,key,y,title,level=0,closed=False):
        self.c.bookmarkPage(key,fit='XYZ',left=0,top=H if y<=TOP else H-y+15,zoom=0)
        self.c.addOutlineEntry(plain(title),key,level,closed=closed)

    def badge(self,x,y,t,ink=NAVY,r=10):
        self.disk(x,y,r,ink)
        self.txt(x,y+3.55,str(t),10.3,WHITE,BOLD,'mid')

    def arrow(self,x,y,w,ink=BLUE):
        self.box(x,y-1.4,w-4,2.8,ink)
        self.poly([(x+w-6,y-5.2),(x+w+1,y),(x+w-6,y+5.2)],ink)

    def running(self,n,total,chapter,title,area):
        # The band identifies the first body section on this page. Section
        # dividers below it show transitions on pages with more than one chapter.
        self.box(L-6,25,BW+12,47,NAVY,4)
        self.box(L-6,31,5,35,ACC[chapter])
        self.txt(L+10,43,area,9.3, '#D4E1F1',BOLD,mw=392)
        self.txt(L+10,62,title,15.2,WHITE,heavy=True,mw=415)
        self.line(R-92,36,R-92,61,'#8393A8',.65)
        for j in range(3):
            self.box(R-80,43+j*5,2.2,2,WHITE)
            self.box(R-76,43+j*5,8,2,WHITE)
        self.txt(R-2,52,'Contents' if n!=2 else 'Cover',10.4,WHITE,BOLD,'right')
        self.jump('contents' if n!=2 else 'cover',R-88,27,94,43)
        self.footer(n,total)

    def footer(self,n,total):
        self.line(L,744,R,744)
        self.txt(L,762,TITLE,9.6,MUT,heavy=True)
        self.txt(R-51,762,VER,9.35,MUT,align='right',mw=267)
        self.box(R-38,748,38,21,NAVY,10)
        self.txt(R-19,762.6,str(n),11,WHITE,BOLD,'mid')

    def cover(self,pages,keys):
        self.anchor('cover',0,TITLE)
        # One compact graphic echoes the deck's checklists. All lettering is text.
        self.box(L-6,29,BW+12,297,NAVY,7)
        self.box(L-6,29,7,297,BLUE)
        self.txt(L+19,68,'DD FORM 254',11.5,'#D6E4F3',BOLD)
        self.line(L+19,84,R-19,84,'#718399',.65)
        self.txt(L+17,148,'DD-254 Interactive',36,WHITE,heavy=True,mw=360)
        self.txt(L+17,203,'User Manual',45,WHITE,heavy=True,mw=352)
        self.txt(L+19,246,SUB,13.4,WHITE,mw=479)
        self.txt(L+19,294,VER,11.5,'#D6E4F3')
        x=R-124
        self.box(x+8,112,91,110,'#35516D',6)
        self.box(x,104,91,110,WHITE,5)
        self.box(x+12,119,51,6,NAVY)
        for k,color in enumerate((RED,BLUE,GREEN,AMBER)):
            y=143+k*17
            self.disk(x+18,y,5.6,color)
            self.line(x+15,y,x+17,y+2,WHITE,1.3)
            self.line(x+17,y+2,x+21,y-2,WHITE,1.3)
            self.box(x+31,y-1.5,44-7*(k%2),3,'#556B82')
        self.txt(L,377,'New to the tool?',23,NAVY,heavy=True)
        self.txt(R,376,'Contents     2',11,BLUE,BOLD,'right')
        self.jump('contents',R-98,349,100,39)
        for i,(num,name) in enumerate([('2.6','The repositories'),('2.7','Setting up the repositories'),('2.8','The process, start to finish')]):
            y=398+i*62
            dest=keys[num]
            self.box(L,y,BW,52,MIST,5)
            self.box(L,y+5,4,42,BLUE)
            self.badge(L+32,y+26,num,BLUE,16)
            self.txt(L+61,y+32,name,16,NAVY,heavy=True)
            self.txt(R-42,y+31,str(pages[dest]),14,BLUE,BOLD,'right')
            self.arrow(R-31,y+26,16)
            self.jump(dest,L,y,BW,52)
        self.line(L,679,R,679)
        self.txt(L,706,'Runs entirely in your browser. No server, no network, no login.',11,MUT)
        self.txt(L,725,'All data is local to this machine and this browser profile.',11,MUT)
        self.box(R-38,705,38,21,NAVY,10)
        self.txt(R-19,719,'1',11,WHITE,BOLD,'mid')

    def contents(self,plan):
        self.anchor('contents',0,'Contents')
        self.running(2,len(plan.pages)+3,0,'Contents','DD-254 INTERACTIVE   /   USER MANUAL')
        self.txt(L,110,'Chapters',19,NAVY,heavy=True)
        self.txt(R,109,'PAGE',9.2,MUT,BOLD,'right')
        y=118
        self.box(L,y,BW,29,ICE,3)
        self.txt(L+9,y+19,'Dashboard and form index',11.7,NAVY,BOLD)
        self.txt(R-4,y+19,'3',12,NAVY,BOLD,'right')
        self.jump('tasks',L,y,BW,29)
        y+=32
        for k,name,dest in plan.chapters+[(0,'Earlier releases','history')]:
            self.line(L,y,R,y)
            self.box(L,y+5,29,21,ACC[k] if k!=4 and k!=9 else '#934605',4)
            self.txt(L+14.5,y+19.7,('%02d'%k) if k else 'R',10.4,WHITE,BOLD,'mid')
            self.txt(L+43,y+20,name,12.8,NAVY,heavy=True,mw=430)
            self.txt(R-4,y+20,str(plan.index[dest]),12,NAVY,BOLD,'right')
            self.jump(dest,L,y,BW,30)
            y+=30
        self.line(L,y,R,y)
        y+=13
        self.anchor('current',y,DOC[0][1])
        self.box(L,y,BW,END-y,MIST,5)
        self.box(L,y,4,END-y,BLUE)
        self.txt(L+17,y+25,plain(DOC[0][1]),15,NAVY,heavy=True)
        y+=39
        for i in range(1,plan.older):
            kind,s=DOC[i]
            p=para(crosslinks(s) if not re.search(r'\bv\d+\.',s) else s,BW-55,10.55,13.5)
            if kind=='n':
                self.badge(L+22,y+6,plan.numbers[i],BLUE,8)
            else:
                self.disk(L+22,y+6,2.5,BLUE)
            self.flow(p,L+39,y)
            y+=p.height+8
        if y>END+4:raise ValueError('New release summary exceeds contents panel')

    def tasks(self,plan):
        self.anchor('tasks',0,'Dashboard and form index')
        self.running(3,len(plan.pages)+3,0,'Dashboard and form index','DD-254 INTERACTIVE   /   USER MANUAL')
        w=(BW-18)/2
        for ch,x,title in ((3,L,'The dashboard'),(4,L+w+18,'The form')):
            shade=ink_for(ch)
            self.box(x,TOP,w,37,NAVY,3)
            self.box(x,TOP+3,4,31,ACC[ch])
            self.txt(x+13,TOP+24,title,15,WHITE,heavy=True)
            self.txt(x+w-8,TOP+23,'PAGE',9,WHITE,BOLD,'right')
            data=[]
            for num,key in plan.keys.items():
                if num.split('.')[0]!=str(ch):continue
                label=DOC[int(key[1:])][1].split(' ',1)[1]
                p=para(label,w-66,10.5,12.55)
                data.append((num,key,p))
            space=END-TOP-42
            gap=(space-sum(p.height for _,_,p in data))/len(data)
            if gap<3:raise ValueError('Add an index column for new sections')
            y=TOP+41
            for j,(num,key,p) in enumerate(data):
                h=p.height+gap
                if j%2==0:self.box(x,y,w,h,MIST)
                self.txt(x+5,y+h/2+3.6,num,10.1,shade,BOLD)
                self.flow(p,x+35,y+gap/2)
                self.txt(x+w-7,y+h/2+3.6,str(plan.index[key]),10.4,NAVY,BOLD,'right')
                self.line(x,y+h,x+w,y+h)
                self.jump(key,x,y,w,h)
                y+=h

    def links(self,y):
        # Directed rows use printed labels, arrowheads and position, never
        # color alone. Data paths are summaries of the two source tables.
        labels=['SOURCE','USED BY','OUTPUT']
        rows=[
            ('CSO','Facility and Performance/Sub','Items 6c, 7c and 8c'),
            ('Certifier','Facility, or the form','Item 17'),
            ('Facility','The form','Item 6, and Item 17 by its link'),
            ('Performance/Sub','The form','Items 7 and 8'),
            ('Security Managers','Templates and each DD-254','Program choices and CC list'),
            ('Requesters','New Solicitation or Original','Requester name and e-mail'),
            ('DD-254 Template Language','New DD-254, card or form','Items 10 to 16 and 18'),
            ('Contract Type','New DD-254, card or form','Items 10 to 16 and 18'),
            ('Standard Language','The form','Item 13'),
            ('Security Classification Guides','The form','Item 13 and attachment list')]
        assert MAP_HEIGHT>=16+23*len(rows)+8
        offsets=[0,180,364]
        spans=[155,159,172]
        for j,lbl in enumerate(labels):
            self.txt(L+offsets[j]+spans[j]/2,y+9,lbl,9.1,MUT,BOLD,'mid')
        for i,row in enumerate(rows):
            top=y+16+i*23
            for j,text in enumerate(row):
                x=L+offsets[j]
                w=spans[j]
                self.box(x,top,w,20,[NAVY,ICE,MIST][j],3)
                self.txt(x+w/2,top+13.7,text,10.25,WHITE if j==0 else NAVY,align='mid',
                         heavy=(j==0),mw=w-5)
                if j<2:self.arrow(x+w+5,top+10,14)
        return MAP_HEIGHT-10

    def process(self,y,half):
        for k,lab in enumerate(('1–3   Start','4–6   Complete','7–8   Check','9–11   Issue')):
            x=L+k*(BW/4)
            active=k//2==half
            self.poly([(x,y),(x+BW/4-12,y),(x+BW/4-1,y+15),
                       (x+BW/4-12,y+30),(x,y+30),(x+10,y+15)],
                      NAVY if active else ICE)
            self.txt(x+BW/8,y+19,lab,11.2,WHITE if active else NAVY,align='mid',heavy=True)

def ink_for(k):
    # Deck orange is decorative. Dark umber carries small text or white digits.
    return '#934605' if k in (4,9) else ACC[k]

def table_widths(head):
    if len(head)==2:
        if head[0].startswith('In the government'):return (.5,.5)
        if head[0] in ('In the backup','What arrives','Export','Button','Where you are'):
            return (.34,.66)
        return (.276,.724)
    first=head[0]
    return {'Repository':(.205,.32,.475),'Library':(.225,.411,.364),
            'Step':(.235,.495,.27),'Box':(.16,.46,.38),
            'Where you are':(.245,.415,.34)}.get(first,(.265,.38,.355))

# Ten repository rows under the 2.6 introduction.
MAP_HEIGHT = 256


class Book:
    """Measure text once. Bind a heading and the next block before pagination.
    Each table splits *between* rows and reuses its real header on a new page.
    No manual page numbers or absolute source positions are needed.
    """
    def __init__(self):
        self.first=next(i for i,(k,x) in enumerate(DOC) if k=='h1' and x.startswith('1. '))
        self.older=next(i for i,(k,x) in enumerate(DOC) if k=='h2')
        self.chapters=[]
        self.pages=[]
        self.index={}
        self.keys={}
        self.numbers={}
        self.history=False
        self.ch=0
        self.sec=''
        self.name=''
        self.y=END
        self.pending=[]
        self.page=None
        self.section=''
        self.number_lists()
        for i in range(self.first,len(DOC)):
            self.ingest(i)
        self.section=''
        self.ch=0
        self.history=True
        self.name='Earlier releases'
        self.sec=''
        self.newpage()
        self.index['history']=len(self.pages)+3
        self.add(('history',34,None))
        for i in range(self.older,self.first):
            self.ingest(i)
        assert not self.pending
        for n,p in enumerate(self.pages,4):
            assert p['items'] and p['bottom']<=END+.02,(n,p['bottom'])
            if VERBOSE:
                print('%3d  Ch %2d   %s to %s    %.0f free'%(n,p['ch'],p['items'][0][1][2],
                      p['items'][-1][1][2],END-p['bottom']))

    def number_lists(self):
        # A list runs on through a callout or a typed sample. Any heading,
        # paragraph, bullet or table ends it. A list of one prints as a bullet.
        runs=[]
        run=[]
        for i,(k,s) in enumerate(DOC):
            if k=='n':
                run.append(i)
            elif k not in TONE and not (k=='p' and str(s).startswith("<font face='Courier'>")):
                runs.append(run)
                run=[]
        runs.append(run)
        for run in runs:
            if len(run)==1:
                DOC[run[0]]=('b',DOC[run[0]][1])
            for count,i in enumerate(run,1):
                self.numbers[i]=count

    def newpage(self):
        self.page={'ch':self.ch,'title':self.name,'sec':self.sec,'items':[],'bottom':TOP}
        self.pages.append(self.page)
        self.y=TOP

    def add(self,b):
        kind,ht,i=b[:3]
        assert self.y+ht<=END+.05,(kind,i,self.y,ht)
        if kind in ('h1','h2','h3'):
            self.index['d'+str(i)]=len(self.pages)+3
        self.page['items'].append((self.y,b))
        self.y+=ht
        self.page['bottom']=self.y

    def room(self,height,force=False):
        want=height+sum(b[1] for b in self.pending)
        if self.page is None or self.y+want>END or (force and self.page['items']):
            self.newpage()
        for block in self.pending:self.add(block)
        self.pending.clear()

    def ingest(self,i):
        k,v=DOC[i]
        old=self.history
        if k=='h1':
            a,name=v.split('. ',1)
            self.name=name
            self.ch=int(a)
            self.sec=''
            self.section=''
            self.chapters.append((self.ch,name,'d'+str(i)))
            p=para(name,BW-56,19.1,23,BOLD,NAVY)
            self.pending.append((k,22+p.height,i,p,self.ch))
        elif k=='h2':
            prefix='' if old else v.split(' ',1)[0]
            self.section=prefix
            if prefix:self.keys[prefix]='d'+str(i)
            self.sec=prefix
            if prefix=='2.8' and self.page and self.page['items']:
                self.newpage()
            name=v if old else v[len(prefix)+1:]
            p=para(name,BW-(0 if old else 50),12 if old else 13.5,
                   14.7 if old else 16.4,BOLD,NAVY)
            self.pending.append((k,p.height+(9 if old else 15),i,p,self.ch,prefix))
        elif k=='h3' or (k=='p' and re.fullmatch('<b>[^<>]+</b>',v)):
            p=para(v,BW-14,11.6,14.5,BOLD,NAVY)
            self.pending.append((k if k=='h3' else 'sub',p.height+9,i,p,self.ch))
        elif k=='tbl':
            self.table(i,v)
        elif k in ('p','n','b','warn','note'):
            call=k in TONE
            rail=self.section=='2.7' and k=='n'
            inset=84 if call else 34 if rail else 30 if k=='n' else 17 if k=='b' else 0
            size=10.15 if old else 10.65 if call else 10.9
            leading=12.8 if old else 13.8 if call else 14.35
            if self.section=='2.7':
                size,leading=10.25,13.4
            if self.section in ('2.6','2.7','2.8') or v.startswith('New to the tool?'):
                v=crosslinks(v)
            pp=para(v,BW-inset-(11 if call else 0),size,leading)
            ht=pp.height+(23 if call else 9 if rail else 4.75 if old else 7)
            drawmap=self.section=='2.6' and DOC[i-1][0]=='h2'
            self.room(ht+(MAP_HEIGHT if drawmap else 0))
            self.add((k,ht,i,pp,self.ch,inset,rail))
            if drawmap:self.add(('map',MAP_HEIGHT,i))
        else:
            raise ValueError('Unhandled source kind '+k)

    def table(self,i,rows):
        widths=[BW*x for x in table_widths(rows[0])]
        if rows[0][0]=='Repository' and rows[1][0]!='CSO':
            widths=[96,190,250]
        process=rows[0][0]=='Step' and self.section=='2.8'
        repo=rows[0][0]=='Repository'
        assert abs(sum(widths)-BW)<.01
        def row(a):
            ps=[]
            for j,s in enumerate(rows[a]):
                if self.section in ('2.6','2.8') and a and j:s=crosslinks(s)
                if process and a and not j:
                    s=re.sub(r'^\d+\.\s*','',s)
                z=10.1 if not a or not j else 10.25
                f=BOLD if not a else BODY
                pad=14+(25 if process and a and j==0 else 0)
                if repo:pad=12
                ld=12.35 if repo else 12.85
                if process and a:
                    z,ld=(11,14.3) if a<=6 else (10.55,13.4)
                    if not j:z=10.6
                p=para(s,widths[j]-pad,z,ld,f,
                       WHITE if not a else NAVY if j==0 else INK)
                ps.append(p)
            height=max(p.height for p in ps)+(10 if a==0 or not repo else 8)
            if process and a:
                height=max(height+(9 if a<=6 else 2),72 if a<=6 else 48)
            if rows[0][0]=='Setting' and a:height+=6
            return ('row',height,i,ps,self.ch,widths,a,process)
        hh=row(0)
        body=[row(a) for a in range(1,len(rows))]
        for k,b in enumerate(body):
            split=process and k==6
            if not k or split or self.y+b[1]>END:
                keep=0
                if not k and sum(t[1] for t in body)+hh[1]<=240:
                    keep=sum(t[1] for t in body[1:])
                if not process and k and self.y+b[1]>END:
                    self.newpage()
                self.room(b[1]+hh[1]+(38 if process else 0)+keep,force=split)
                if process:self.add(('path',38,i,1 if k>=6 else 0))
                self.add(hh)
            self.add(b)
        self.y+=8

    def print_on(self,c):
        s=Sheet(c)
        s.cover(self.index,self.keys)
        c.showPage()
        s.contents(self)
        c.showPage()
        s.tasks(self)
        c.showPage()
        for n,pg in enumerate(self.pages,4):
            ch=pg['ch']
            area=('CHAPTER %02d'%ch if ch else 'RELEASE HISTORY')
            if pg['sec']:area+='   /   '+pg['sec']
            s.running(n,len(self.pages)+3,ch,pg['title'],area)
            for y,b in pg['items']:
                self.paint(s,y,b)
            c.showPage()

    def paint(self,s,y,b):
        k,ht,i=b[:3]
        if k=='history':
            s.anchor('history',y,'Earlier releases',0,True)
            s.txt(L,y+21,'Earlier releases',20,NAVY,heavy=True)
            return
        if k=='map':
            s.links(y+2)
            return
        if k=='path':
            s.process(y,b[3])
            return
        p,ch=b[3:5]
        tone=ink_for(ch)
        if k in ('h1','h2','h3'):
            s.anchor('d'+str(i),y,DOC[i][1],int(k[1])-1,True)
        if k=='h1':
            s.line(L,y+3,R,y+3)
            s.badge(L+17,y+ht/2+1,str(ch)+'.',tone,15)
            s.flow(p,L+46,y+12)
        elif k=='h2':
            prefix=b[5]
            if prefix:
                s.box(L,y+5.5,40,20.5,tone,4)
                s.txt(L+20,y+19.9,prefix,10.5,WHITE,BOLD,'mid')
                s.flow(p,L+49,y+7.35)
            else:
                s.line(L,y+1,R,y+1)
                s.flow(p,L,y+5)
        elif k in ('h3','sub'):
            s.box(L,y+4,4,p.height,ACC[ch])
            s.flow(p,L+11,y+4)
        elif k in TONE:
            bg,bar,tag=TONE[k]
            s.box(L,y+1,BW,ht-7,bg,3)
            s.box(L,y+1,4,ht-7,bar)
            s.txt(L+10,y+20,tag,10,bar,BOLD)
            s.flow(p,L+b[5],y+9)
        elif k in ('p','n','b'):
            indent,rail=b[5:7]
            if k=='n':
                x=L+(15 if rail else 11)
                if rail and DOC[i+1][0]=='n':
                    s.line(x,y+10,x,y+ht+8,'#849AB5',2.5)
                s.badge(x,y+(9 if rail else 7),self.numbers[i],tone,10.3 if rail else 9.25)
            if k=='b':
                s.disk(L+5,y+6.6,2.4,ACC[ch])
            s.flow(p,L+indent,y+(2 if rail else 0))
        elif k=='row':
            widths,idx,process=b[5:]
            s.box(L,y,BW,ht,NAVY if not idx else WHITE if idx%2 else MIST)
            if idx:
                s.box(L,y,widths[0],ht,'#EDF2F8' if idx%2 else ICE)
                s.line(L,y+ht,R,y+ht,LINE,.55)
            elif not process:
                s.box(L,y,3,ht,ACC[ch])
            x=L
            for j,(w,cell) in enumerate(zip(widths,p)):
                if j:s.line(x,y+3,x,y+ht-3,LINE if idx else '#758DA7',.6)
                shift=6 if DOC[i][1][0][0]=='Repository' else 7
                if process and idx and j==0:
                    mid=y+ht/2
                    if idx not in (1,7):s.line(x+15,y,x+15,mid,'#768FA8',2)
                    if idx not in (6,11):s.line(x+15,mid,x+15,y+ht,'#768FA8',2)
                    s.badge(x+15,mid,str(idx)+'.',BLUE,10.5)
                    shift+=25
                s.flow(cell,x+shift,y+((ht-cell.height)/2 if not idx or j==0 or process or DOC[i][1][0][0]=='Setting' else
                                       4 if DOC[i][1][0][0]=='Repository' else 5))
                x+=w

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--output',type=Path,default=HERE/DEFAULT)
    ap.add_argument('--fallback',action='store_true')
    ap.add_argument('--verbose',action='store_true')
    opts=ap.parse_args()
    global VERBOSE
    VERBOSE=opts.verbose
    faces(opts.fallback)
    layout=Book()
    canvas=Canvas(str(opts.output),pagesize=letter,invariant=1,pageCompression=1,
                  initialFontName=BODY,initialFontSize=10)
    canvas.setTitle(TITLE)
    canvas.setAuthor('DD-254 Interactive')
    canvas.setSubject(VER)
    canvas.setCreator('DD-254 Interactive manual builder')
    layout.print_on(canvas)
    canvas.save()
    print(len(layout.pages)+3,'pages written to',opts.output)

VERBOSE=False
if __name__=='__main__':
    main()

