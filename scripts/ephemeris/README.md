# Where the bodies of the Solar System stand: how the tables were made

The page carries two tables: `ephemeris.bin` (30 KB, 9950 BC to AD 9950) and `deep.bin` (429 KB, twenty million years
each way), both as text inside `index.html`. This folder holds the programs that made them. Nothing here runs when the
atlas runs, and nothing here is needed to use it.

Everything works in one folder, `$EPHEMERIS_WORK` (default `work`). Needed: Python with numpy, `pyerfa` for the axis of
the Earth, a C compiler and a processor with AVX-512 for `sol.c`.

## Twenty thousand years: a theory fitted to JPL's DE441

1. `get.sh ID NAME START STOP STEP TYPE [CENTRE]` asks JPL Horizons for one table. Three were taken of every body: `a_` in
   12,000 steps and `b_` in 17,041 steps from B.C. 9950-Jan-01 to A.D. 9950-Jan-01 for the fit, and `c_` in 5,003 steps from
   B.C. 9948-Mar-11 to A.D. 9947-Jul-21, which the fit never sees and which only tests it. Names: mer ven emb mar jup sat ura
   nep plu against the Sun (`ELEMENTS`, centre 10, barycentres 1 to 9), bura bnep bplu the same against the barycentre of the
   Solar System (centre 0), moon against the Earth (`VECTORS`, centre 399). Please leave a few seconds between two requests.
2. `load.py` turns the tables into numbers, `mean.py` finds the mean motions and their slow bend.
3. `fit.py PLANET THRESHOLD MOST` finds the waves one after another: products of the mean longitudes and of the two slow
   angles g5 and g6, each times a power of the time. `refine.py PLANET` fits all of them together and prints what the third
   table says.
4. `moon.py`, `moonfit.py 9`: the main problem of the lunar theory as Chapront and Meeus print it, with its arguments and
   amplitudes fitted anew, in the plane of the ecliptic of date.
5. `pack.py` writes `ephemeris.bin`.

Worst place in the third table, seen from the Sun, in seconds of arc: Mercury 9.6, Venus 5.7, Earth and Moon 5.5, Mars
17.5, Jupiter 18.0, Saturn 16.7, Uranus 13.7, Neptune 11.3, Pluto 44.1; the Moon seen from the Earth 8.7.

## Twenty million years each way: an integration of its own

1. `sol.c` moves the eight planets and Pluto in Jacobi coordinates with the scheme SABA3 of Laskar and Robutel (2001), with
   Einstein's term, the oblateness of the Sun, the pair of Earth and Moon and the mass that the Sun loses. `state.txt` is the
   state of DE441 at J2000, `kv.txt` the change of the speeds (a few parts in a hundred million) that gives the mean motions
   of DE441; so the mean motions are no test of the integration. `QM` is the strength of the pair of Earth and Moon, set so
   that the ellipse of the Earth turns as in DE441.

       gcc -O3 -march=native -ffp-contract=fast -fno-math-errno -Wno-psabi -o sol sol.c -lm
       cp state.txt kv.txt work/ && cd work && QM=.8538 ../sol state.txt past.bin -20200000 12 && QM=.8538 ../sol state.txt future.bin 20200000 12

2. `lines.py` and `deep.py` take the motion apart, `spin.py` moves the axis of the Earth (two numbers of its law are fitted to
   the solution of Laskar and others, 2004), `axes.py` those of Venus, Mars, Jupiter and Saturn.
3. `pack_deep.py 20` writes `deep.bin`. A second run gave the same table but for rounding: 655 of its 181,187 numbers
   differ, by 3 parts in a thousand million at most. `ephemeris.bin` and the clock come out byte for byte.

Against the published solutions La2004 and La2010a the eccentricity of the Earth differs by 0.3 to 1.8 parts in ten thousand
(rms, over twenty million years); the two solutions differ from each other by 0.1 to 2.1.

## The lag of the clock

`lag.py` joins the table S15.2020 of Stephenson, Morrison and Hohenkerk (720 BC to 1962), the measured series EOP 20 C04 of
the IERS (1962 to 2026) and their long parabola, and writes the function that the page carries.

The check of all this is `docs/verify-the-sky-keeps-its-time.mjs`.
