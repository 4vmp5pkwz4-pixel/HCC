#!/bin/bash
# get.sh ID NAME START STOP STEP TYPE [CENTRE] : elements (TYPE ELEMENTS) or places (VECTORS) against the Sun (10) or the Earth (399),
# ecliptic and equinox J2000, from JPL Horizons (DE441), into $EPHEMERIS_WORK/NAME.txt
mkdir -p "${EPHEMERIS_WORK:-work}" && cd "${EPHEMERIS_WORK:-work}" || exit 1
[ -s "$2.txt" ] && grep -q '\$\$EOE' "$2.txt" && { echo "$2 there"; exit 0; }
curl -sS --max-time 100 -G 'https://ssd.jpl.nasa.gov/api/horizons.api' --data-urlencode "format=text" --data-urlencode "COMMAND='$1'" --data-urlencode "OBJ_DATA='NO'" --data-urlencode "MAKE_EPHEM='YES'" --data-urlencode "EPHEM_TYPE='$6'" --data-urlencode "CENTER='500@${7:-10}'" --data-urlencode "START_TIME='$3'" --data-urlencode "STOP_TIME='$4'" --data-urlencode "STEP_SIZE='$5'" --data-urlencode "REF_PLANE='ECLIPTIC'" --data-urlencode "REF_SYSTEM='ICRF'" --data-urlencode "OUT_UNITS='AU-D'" --data-urlencode "CSV_FORMAT='YES'" --data-urlencode "TP_TYPE='ABSOLUTE'" -o "$2.txt"; grep -c "^[0-9]" "$2.txt"; ls -la "$2.txt" | awk '{print $5}'
