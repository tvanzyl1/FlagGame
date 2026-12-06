// ISO 3166-1 alpha-2 list for the 195-country starter set (193 UN members + Holy See + Palestine).
// Names come from the browser's built-in English locale data; flags are bundled locally.
const ISO_CODES = `
AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW PS
`.trim().split(/\s+/);

const displayName = new Intl.DisplayNames(["en"], { type: "region" });

export const COUNTRIES = ISO_CODES.map((code) => ({
  code: code.toLowerCase(),
  name: displayName.of(code),
  flagPath: `./assets/flags/${code.toLowerCase()}.svg`,
})).sort((a, b) => a.name.localeCompare(b.name, "en"));

export function flagEmoji(code) {
  return String.fromCodePoint(...code.toUpperCase().split("").map((letter) => 127397 + letter.charCodeAt(0)));
}
