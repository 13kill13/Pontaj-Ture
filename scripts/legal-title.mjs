// Reject a valid HTTP response when the portal returned a different act.
export function checkTitle(html, code) {
  const title = html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]
    ?.replace(/&nbsp;|&#160;/gi,' ').replace(/\s+/g,' ').toUpperCase().trim() || '';
  if(code==='HG 1391/2006' && /^REGULAMENT (?:[(]A[)] )?04[/]10[/]2006/.test(title) && /1[.]?391/.test(html)) return;
  if(code==="HG 1175/2007" && /^NORMA (?:[(]A[)] )?26[/]09[/]2007/.test(title) && /1[.]?175/.test(html)) return;
  if(code==='Legea 331/2024' && /^COD(UL)? SILVIC (?:[(]A[)] )?20[/]12[/]2024/.test(title)) return;
  const [,number,year] = code.match(/(\d+)\/(\d{4})/) || [];
  const kind = code.startsWith('OUG') ? /^(OUG|ORD.*URG)/ :
    code.startsWith('OG') ? /^(OG|ORD(?!.*URG))/ :
    code.startsWith('HG') ? /^(HG|HOT)/ :
    code.startsWith('Codul aerian') ? /^COD(UL)? AERIAN/ :
    code.startsWith('Codul Penal') ? /^COD(UL)? PENAL/ : /^LEGE/;
  const digits = title.match(/\d+/g) || [];
  if (!year || !kind.test(title) || !digits.includes(year) ||
      (!code.startsWith('Codul ') && digits[0] !== number)) {
    throw new Error('Titlu neconfirmat pentru ' + code + ' · ' + (title || 'fără titlu'));
  }
}
