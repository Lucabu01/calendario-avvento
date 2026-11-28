# -*- coding: utf-8 -*-
"""
Trasforma un modello 3D (STL binario) in una nuvola di punti leggera per l'albero che gira in ASCII.
Uso:   python strumenti/stl-a-punti.py  modello.stl  media/albero3d.bin  [numero_punti]  [numero_luci]
Servono Python 3 e numpy.

Il file prodotto (little endian):
  uint32  N                      numero di punti
  N x 3 x int16  posizioni       (x, y, z) normalizzate: z va da -1 a 1 (z = su), x e y centrate; unità = 1/16384
  N x 3 x int8   normali         (nx, ny, nz) in unità 1/127
  N x uint8      etichetta       0 = superficie, 1 = stella in cima, 2.. = luce colorata (2 + indice del colore)
"""
import struct
import sys

import numpy as np

STELLA_DA = 0.79     # la parte del modello più in alto di questa frazione dell'altezza è la stella
COLORI_LUCI = 6      # quanti colori diversi di luci (li definisce il gioco)


def leggi_stl(percorso):
    dt = np.dtype([('n', '<f4', 3), ('v', '<f4', (3, 3)), ('a', '<u2')])
    with open(percorso, 'rb') as f:
        dati = f.read()
    n = struct.unpack('<I', dati[80:84])[0]
    if 84 + 50 * n != len(dati):
        sys.exit('Questo non sembra uno STL binario (gli STL "testo" non sono supportati).')
    return np.frombuffer(dati[84:], dtype=dt)['v'].astype(np.float64)       # (T, 3, 3)


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    sorgente, uscita = sys.argv[1], sys.argv[2]
    punti = int(sys.argv[3]) if len(sys.argv) > 3 else 26000
    luci = int(sys.argv[4]) if len(sys.argv) > 4 else 260
    tri = leggi_stl(sorgente)
    rng = np.random.default_rng(2026)

    # campiona punti sulla superficie (probabilità proporzionale all'area del triangolo)
    a, b, c = tri[:, 0], tri[:, 1], tri[:, 2]
    croce = np.cross(b - a, c - a)
    area = np.linalg.norm(croce, axis=1)
    ok = area > 1e-12
    tri, croce, area = tri[ok], croce[ok], area[ok]
    scelti = rng.choice(len(area), size=punti, p=area / area.sum())
    r1, r2 = rng.random(punti), rng.random(punti)
    flip = r1 + r2 > 1
    r1[flip], r2[flip] = 1 - r1[flip], 1 - r2[flip]
    t = tri[scelti]
    p = t[:, 0] + r1[:, None] * (t[:, 1] - t[:, 0]) + r2[:, None] * (t[:, 2] - t[:, 0])
    nrm = croce[scelti] / area[scelti][:, None]

    # normalizza: centro in x/y, z da -1 (base) a 1 (cima)
    lo, hi = tri.reshape(-1, 3).min(0), tri.reshape(-1, 3).max(0)
    centro = (lo + hi) / 2
    S = (hi[2] - lo[2]) / 2
    q = (p - centro) / S
    stella = ((p[:, 2] - lo[2]) / (hi[2] - lo[2])) > STELLA_DA
    etich = np.zeros(punti, np.uint8)
    etich[stella] = 1

    # luci: punti sparsi sulla superficie (non sulla stella), distanziati tra loro
    cand = np.where(~stella)[0]
    rng.shuffle(cand)
    scelte = []
    dmin = 0.05
    for i in cand:
        if all(np.linalg.norm(q[i] - q[j]) > dmin for j in scelte):
            scelte.append(i)
            if len(scelte) >= luci:
                break
    for k, i in enumerate(scelte):
        etich[i] = 2 + (k % COLORI_LUCI)

    pos = np.clip(np.round(q * 16384), -32768, 32767).astype('<i2')
    nor = np.clip(np.round(nrm * 127), -127, 127).astype('<i1')
    with open(uscita, 'wb') as f:
        f.write(struct.pack('<I', punti))
        f.write(pos.tobytes())
        f.write(nor.tobytes())
        f.write(etich.tobytes())
    print(f'{punti} punti, {len(scelte)} luci, stella: {int(stella.sum())} punti -> {uscita} ({4 + punti * 10} byte)')
    print('estensione (unità normalizzate): x', q[:, 0].min().round(2), q[:, 0].max().round(2), ' y', q[:, 1].min().round(2), q[:, 1].max().round(2), ' z', q[:, 2].min().round(2), q[:, 2].max().round(2))


if __name__ == '__main__':
    main()
