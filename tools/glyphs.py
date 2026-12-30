from PIL import Image, ImageFont, ImageDraw
from pathlib import Path
root=Path('src/common')
out=root/'glyph'
out.mkdir(parents=True,exist_ok=True)
font=ImageFont.truetype(str(root/'ru.ttf'),18)
for prefix,color in [('d','#202234'),('b','#145ac4'),('w','#ffffff')]:
    for n in list(range(32,127))+list(range(0x400,0x500)):
        im=Image.new('RGBA',(13,24),(0,0,0,0))
        dr=ImageDraw.Draw(im)
        dr.text((6.5,12),chr(n),font=font,fill=color,anchor='mm')
        im.save(out/f'{prefix}{n}.png',optimize=True)
for name,label in {'back':'‹ Назад','forward':'Вперёд ›','reload':'↻ Обнов.','menu':'≡ Меню','home':'Домой','address':'Адрес','js':'JS тест','clear':'Очистить','cancel':'Отмена','space':'Пробел','more':'Ещё','ru':'RU / EN'}.items():
    im=Image.new('RGBA',(150,40),(0,0,0,0))
    ImageDraw.Draw(im).text((75,20),label,font=font,fill='white',anchor='mm')
    im.save(out/f'{name}.png',optimize=True)
