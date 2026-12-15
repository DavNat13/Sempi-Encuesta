"""Contraste WCAG (luminancia relativa) para los pares de docs/07-diseno.md."""
C = {"azul": "022BC1", "marino": "222752", "oliva": "637600", "fucsia": "FA4078",
     "periwinkle": "879AFF", "rosa": "FFBCD0", "lima": "E7F6A2", "blanco": "FFFFFF"}


def lum(h):
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    f = lambda v: v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)


def ratio(a, b):
    la, lb = sorted((lum(C[a]), lum(C[b])), reverse=True)
    return (la + 0.05) / (lb + 0.05)


PARES = [("azul", "blanco"), ("azul", "lima"), ("azul", "rosa"),
         ("marino", "blanco"), ("marino", "lima"), ("marino", "rosa"),
         ("marino", "fucsia"), ("marino", "periwinkle"),
         ("oliva", "blanco"), ("oliva", "lima"), ("oliva", "rosa"),
         ("fucsia", "blanco"), ("blanco", "azul"), ("blanco", "marino"),
         ("blanco", "fucsia"), ("blanco", "periwinkle")]

if __name__ == "__main__":
    for t, f in PARES:
        r = ratio(t, f)
        print(f"{t:10} sobre {f:10} {r:5.2f}  AA normal={'si' if r >= 4.5 else 'no'}  AA grande={'si' if r >= 3 else 'no'}")
