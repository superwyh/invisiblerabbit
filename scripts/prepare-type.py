"""Optional local build, with fonttools[woff] and the OFL Noto Serif SC variable font."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
import sys

font = TTFont(sys.argv[1] if len(sys.argv) > 1 else r'C:\Windows\Fonts\NotoSerifSC-VF.ttf')
text = ''.join(p.read_text(encoding='utf-8') for p in Path('src').rglob('*.ts*') if '.test.' not in p.name)
opt = subset.Options()
opt.flavor = 'woff2'
opt.name_IDs += [13, 14]
sub = subset.Subsetter(options=opt)
sub.populate(text=text + ''.join(chr(c) for c in range(32,127)))
sub.subset(font)
font.flavor = 'woff2'
font.save('public/fonts/studio.woff2')
