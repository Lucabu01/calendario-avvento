# -*- coding: utf-8 -*-
"""
Crea un Live Photo (coppia JPG + MOV) a partire da una cartella di fotogrammi PNG.
Uso:   python strumenti/crea-live-photo.py  cartella_fotogrammi  cartella_uscita  [nome]  [fps]
Servono Python 3, Pillow e ffmpeg (nel PATH).

Un Live Photo è fatto da due file collegati da uno stesso identificatore (UUID):
  - il JPG (la foto) con l'UUID nel "MakerNote" Apple dentro l'EXIF
  - il MOV (il video) con lo stesso UUID in  com.apple.quicktime.content.identifier
Il primo fotogramma diventa la foto. Il video è H.264 con una traccia audio muta, come quelli dell'iPhone.
"""
import io
import os
import struct
import subprocess
import sys
import uuid

from PIL import Image


def exif_con_content_id(identificatore, larghezza, altezza):
    """EXIF (big endian) con Make='Apple' e MakerNote che contiene il Content Identifier (tag 0x0011)."""
    be = lambda fmt, *a: struct.pack('>' + fmt, *a)
    uid = identificatore.encode('ascii') + b'\x00'

    # --- MakerNote: "Apple iOS\0" + 0x0001 + "MM" + IFD con un solo campo (offset relativi all'inizio del MakerNote) ---
    inizio_ifd = 14
    voce = be('HHII', 0x0011, 2, len(uid), inizio_ifd + 2 + 12 + 4)       # tag, tipo ASCII, conteggio, offset del testo
    maker = b'Apple iOS\x00' + be('H', 1) + b'MM' + be('H', 1) + voce + be('I', 0) + uid
    # (header: 10 byte "Apple iOS\0" + 2 byte versione + 2 byte "MM" = 14 -> l'IFD parte a 14)

    # --- TIFF: IFD0 (Make, ExifIFD) -> ExifIFD (MakerNote, dimensioni) ---
    make = b'Apple\x00'
    n0 = 3
    off_ifd0 = 8
    off_make = off_ifd0 + 2 + n0 * 12 + 4
    off_exif = off_make + len(make) + (len(make) % 2)
    ifd0 = be('H', n0)
    ifd0 += be('HHII', 0x010F, 2, len(make), off_make)                     # Make
    ifd0 += be('HHII', 0x0112, 3, 1, 0x00010000)                           # Orientation = 1
    ifd0 += be('HHII', 0x8769, 4, 1, off_exif)                             # puntatore all'ExifIFD
    ifd0 += be('I', 0)
    n1 = 3
    off_maker = off_exif + 2 + n1 * 12 + 4
    exif = be('H', n1)
    exif += be('HHII', 0x927C, 7, len(maker), off_maker)                   # MakerNote
    exif += be('HHII', 0xA002, 4, 1, larghezza)                            # PixelXDimension
    exif += be('HHII', 0xA003, 4, 1, altezza)                              # PixelYDimension
    exif += be('I', 0)
    tiff = b'MM' + be('HI', 42, off_ifd0) + ifd0 + make + (b'\x00' if len(make) % 2 else b'') + exif + maker
    return b'Exif\x00\x00' + tiff


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    cart, uscita = sys.argv[1], sys.argv[2]
    nome = sys.argv[3] if len(sys.argv) > 3 else 'albero-live'
    fps = int(sys.argv[4]) if len(sys.argv) > 4 else 30
    os.makedirs(uscita, exist_ok=True)
    png = sorted(f for f in os.listdir(cart) if f.lower().endswith('.png'))
    if not png:
        sys.exit('Nessun PNG nella cartella.')
    ident = str(uuid.uuid4()).upper()

    # foto = primo fotogramma
    im = Image.open(os.path.join(cart, png[0])).convert('RGB')
    jpg = os.path.join(uscita, nome + '.jpg')
    im.save(jpg, 'JPEG', quality=95, subsampling=0, exif=exif_con_content_id(ident, im.width, im.height))

    # video: H.264 + audio muto, con l'identificatore nei metadati
    mov = os.path.join(uscita, nome + '.mov')
    cmd = ['ffmpeg', '-y', '-loglevel', 'error',
           '-framerate', str(fps), '-i', os.path.join(cart, 'f_%03d.png'),
           '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono',
           '-shortest', '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
           '-tag:v', 'avc1', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
           '-c:a', 'aac', '-b:a', '64k',
           '-movflags', '+faststart+use_metadata_tags',
           '-metadata', 'com.apple.quicktime.content.identifier=' + ident,
           '-metadata', 'com.apple.quicktime.make=Apple',
           mov]
    subprocess.run(cmd, check=True)
    print('Live Photo creato:', jpg, mov, 'UUID', ident)


if __name__ == '__main__':
    main()
