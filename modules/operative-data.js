/* Pontaj Ture — Baza de date operativă 100% OFFLINE:
   Modele PV pe arme (inclusiv IGPF exact după PV Contraventie.pdf), catalog fapte contravenționale
   cu detalii complete (competență, cuantum, minor, măsuri complementare, sursă oficială),
   proceduri operative pe arme și hub de verificări oficiale.
   NOTĂ: Informații orientative (actualizat decembrie 2026). Nu înlocuiesc actele oficiale din Monitorul Oficial. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OperativeData = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var UPDATED_AT = '2026-12-10';
  var POINT_VALUE_DEFAULT = 216.25; // 5% din salariul minim brut 4.325 lei (HG 146/2026 / OUG 195/2002 art. 98)

  var BRANCHES = [
    { id: 'all',     icon: '⚖️', name: 'Toate armele' },
    { id: 'igpf',    icon: '🛂', name: 'Poliția de Frontieră (IGPF)' },
    { id: 'rutiera', icon: '🚔', name: 'Poliția Rutieră (IGPR)' },
    { id: 'op',      icon: '🛡️', name: 'Ordine Publică (IGPR)' },
    { id: 'igjr',    icon: '⚔️', name: 'Jandarmeria Română (IGJR)' },
    { id: 'igsu',    icon: '🚒', name: 'ISU / Pompieri (IGSU)' },
    { id: 'anp',     icon: '🔒', name: 'ANP / Penitenciare' },
    { id: 'general', icon: '🏛️', name: 'General / Poliția Locală (OG 2/2001)' }
  ];

  /* ---------- Modele oficiale de Proces-Verbal pe arme & fapte speciale ---------- */
  var PV_MODELS = {
    igpf: {
      id: 'igpf',
      name: 'Poliția de Frontieră · IGPF',
      distinctNote: 'Include rubricile specifice IGPF: părinți, reședință/punct de lucru, cetățenie/naționalitate, traducător, confiscare, despăgubiri civile, Înștiințare + Dovadă poștală.',
      headerTop: 'ROMÂNIA\nMINISTERUL AFACERILOR INTERNE\nINSPECTORATUL GENERAL AL POLIȚIEI DE FRONTIERĂ',
      title: 'PROCES-VERBAL',
      defaultSeries: 'K',
      hasAutoBlock: false,
      hasRadarBlock: false,
      hasSilvicBlock: false,
      hasOpBlock: false,
      hasIgjrBlock: false,
      hasIsuBlock: false,
      hasCompanyBlock: true,
      hasTranslatorBlock: true,
      hasConfiscationBlock: true,
      hasDamagesBlock: true,
      hasDovadaInlocuitoare: false,
      exemplars: 3,
      handoverAgent: [
        'Exemplarul nr. 1 semnat de agent, contravenient (sau martor asistent) — rămâne la dosarul unității / se înaintează spre evidență și executare.',
        'DOVADA de primire (detașabilă de jos, de pe Exemplarul nr. 2), semnată de contravenient că a primit PV-ul și Înștiințarea de plată (sau se comunică prin poștă cu confirmare de primire / afișare în max. 2 luni — OG 2/2001 art. 25–27).',
        'Exemplarul nr. 3 — rămâne la cotorul carnetului / evidența structurii.',
        'Dacă s-au confiscat bunuri: Procesul-verbal anexat de ridicare/confiscare + bunurile predate la camera de corpuri delicte.'
      ],
      handoverOffender: [
        'Exemplarul nr. 2 al Procesului-Verbal (fără talonul detașabil „DOVADĂ” de jos, care rămâne la agent dacă se înmânează pe loc).',
        'ÎNȘTIINȚAREA DE PLATĂ (talonul detașabil de jos, de pe Exemplarul nr. 1) cu suma, contul de trezorerie și termenul de plată (15 zile pentru ½ din minimul legal, OG 2/2001 art. 28).',
        'Copia procesului-verbal de confiscare (dacă s-au ridicat/confiscat bunuri).'
      ]
    },
    rutiera: {
      id: 'rutiera',
      name: '🚔 Poliția Rutieră (OUG 195/2002) — Vehicul, Radar/Etilotest, Puncte & Dovadă',
      distinctNote: 'Include bloc Vehicul & Permis, rubrici mijloc tehnic omologat (Radar / Etilotest, serie, verificare metrologică, valoare măsurată), puncte penalizare și Dovadă înlocuitoare.',
      headerTop: 'ROMÂNIA\nMINISTERUL AFACERILOR INTERNE\nINSPECTORATUL GENERAL AL POLIȚIEI ROMÂNE · DIRECȚIA RUTIERĂ',
      title: 'PROCES-VERBAL DE CONSTATARE A CONTRAVENȚIEI (RUTIERĂ)',
      defaultSeries: 'PR',
      hasAutoBlock: true,
      hasRadarBlock: true,
      hasSilvicBlock: false,
      hasOpBlock: false,
      hasIgjrBlock: false,
      hasIsuBlock: false,
      hasCompanyBlock: false,
      hasTranslatorBlock: true,
      hasConfiscationBlock: false,
      hasDamagesBlock: false,
      hasDovadaInlocuitoare: true,
      exemplars: 3,
      handoverAgent: [
        'Exemplarul nr. 1 (original) — rămâne la agent / serviciul rutier pentru implementare în evidență.',
        'DOVADA de înmânare semnată (sau comunicare în max. 2 luni prin poștă/afișare).',
        'Exemplarul nr. 3 — la cotor.',
        'Documentele reținute (permis de conducere / certificat de înmatriculare / plăcuțe) — se predau la serviciul rutier cu dovada înlocuitoare eliberată.'
      ],
      handoverOffender: [
        'Exemplarul nr. 2 (copia procesului-verbal) + ÎNȘTIINȚAREA DE PLATĂ (plata ½ din minim în 15 zile — ghișeul.ro / trezorerie).',
        'DOVADA ÎNLOCUITOARE (cu drept de circulație 15 zile sau FĂRĂ drept de circulație, după caz), dacă s-a reținut permisul sau certificatul de înmatriculare.'
      ]
    },
    silvic: {
      id: 'silvic',
      name: '🌲 Contravenții Silvice / Materiale Lemnoase (Legea 171/2010 — SUMAL 2.0)',
      distinctNote: 'Formular distinct pentru fapte silvice (L. 171/2010): cod aviz SUMAL 2.0, specie lemn, sortiment, volum (m³), prejudiciu estimat, confiscare fizică/valorică, reținere vehicul și custode / Ocol Silvic!',
      headerTop: 'ROMÂNIA\nMINISTERUL AFACERILOR INTERNE / GARDA FORESTIERĂ\nPROCES-VERBAL DE CONSTATARE A CONTRAVENȚIILOR SILVICE (LEGEA 171/2010)',
      title: 'PROCES-VERBAL DE CONSTATARE ȘI SANCȚIONARE A CONTRAVENȚIILOR SILVICE',
      defaultSeries: 'CS',
      hasAutoBlock: true,
      hasRadarBlock: false,
      hasSilvicBlock: true,
      hasOpBlock: false,
      hasIgjrBlock: false,
      hasIsuBlock: false,
      hasCompanyBlock: true,
      hasTranslatorBlock: false,
      hasConfiscationBlock: true,
      hasDamagesBlock: true,
      hasDovadaInlocuitoare: false,
      exemplars: 3,
      handoverAgent: [
        'Exemplarul nr. 1 semnat + anexa de inventariere / cubaj material lemnos (SUMAL 2.0) — rămâne la agent / unitate.',
        'DOVADA de primire semnată de contravenient / conducător auto (sau comunicare poștală/afișare).',
        'Proces-verbal de predare în custodie a materialului lemnos confiscat (și a vehiculului reținut, după caz) către Ocolul Silvic / custode.',
        'Exemplarul nr. 3 — la cotor.'
      ],
      handoverOffender: [
        'Exemplarul nr. 2 al Procesului-Verbal silvic + ÎNȘTIINȚAREA DE PLATĂ (½ din minim în 15 zile — OG 2/2001 art. 28).',
        'Copia procesului-verbal de confiscare / reținere a materialului lemnos și/sau a mijlocului de transport.'
      ]
    },
    op: {
      id: 'op',
      name: '🛡️ Ordine Publică (IGPR — Legea 61/1991 / Sesizare 112 & Bodycam)',
      distinctNote: 'Include rubrici specifice Ordine Publică: număr apel / fișă 112, înregistrare BodyCam, persoană vătămată/apelant și măsuri de conducere la sediu.',
      headerTop: 'ROMÂNIA\nMINISTERUL AFACERILOR INTERNE\nINSPECTORATUL GENERAL AL POLIȚIEI ROMÂNE · ORDINE PUBLICĂ',
      title: 'PROCES-VERBAL DE CONSTATARE A CONTRAVENȚIEI',
      defaultSeries: 'OP',
      hasAutoBlock: false,
      hasRadarBlock: false,
      hasSilvicBlock: false,
      hasOpBlock: true,
      hasIgjrBlock: false,
      hasIsuBlock: false,
      hasCompanyBlock: true,
      hasTranslatorBlock: true,
      hasConfiscationBlock: true,
      hasDamagesBlock: true,
      hasDovadaInlocuitoare: false,
      exemplars: 3,
      handoverAgent: [
        'Exemplarul nr. 1 semnat — rămâne la unitatea de poliție.',
        'Talonul DOVADĂ semnat de primire (sau confirmare comunicare poștală / afișare).',
        'Exemplarul nr. 3 — la cotor.'
      ],
      handoverOffender: [
        'Exemplarul nr. 2 al procesului-verbal.',
        'ÎNȘTIINȚAREA DE PLATĂ (termen 15 zile pentru plata a ½ din minimul legal, OG 2/2001 art. 28).'
      ]
    },
    igjr: {
      id: 'igjr',
      name: '⚔️ Jandarmeria Română (IGJR — Ordine Publică / Competiții Sportive L. 4/2008)',
      distinctNote: 'Include rubrici Jandarmerie: detașament/misiune, manifestare/competiție sportivă și sancțiune complementară interdicție acces stadioane (Legea 4/2008).',
      headerTop: 'ROMÂNIA\nMINISTERUL AFACERILOR INTERNE\nINSPECTORATUL GENERAL AL JANDARMERIEI ROMÂNE',
      title: 'PROCES-VERBAL DE CONSTATARE ȘI SANCȚIONARE A CONTRAVENȚIEI',
      defaultSeries: 'JR',
      hasAutoBlock: false,
      hasRadarBlock: false,
      hasSilvicBlock: false,
      hasOpBlock: false,
      hasIgjrBlock: true,
      hasIsuBlock: false,
      hasCompanyBlock: true,
      hasTranslatorBlock: true,
      hasConfiscationBlock: true,
      hasDamagesBlock: true,
      hasDovadaInlocuitoare: false,
      exemplars: 3,
      handoverAgent: [
        'Exemplarul nr. 1 semnat — rămâne la unitatea de jandarmi.',
        'Talonul DOVADĂ semnat de contravenient (sau comunicare în max. 2 luni).',
        'Exemplarul nr. 3 — la cotor.'
      ],
      handoverOffender: [
        'Exemplarul nr. 2 + ÎNȘTIINȚAREA DE PLATĂ (½ din minim în 15 zile).'
      ]
    },
    igsu: {
      id: 'igsu',
      name: '🚒 ISU / Pompieri (IGSU — Control P.S.I. Legea 307/2006 & HG 537/2007)',
      distinctNote: 'Include rubrici Control P.S.I.: obiectiv controlat, destinație/categorie construcție, deficiențe P.S.I. constatate, termen de remediere și măsura opririi funcționării.',
      headerTop: 'ROMÂNIA\nMINISTERUL AFACERILOR INTERNE\nINSPECTORATUL GENERAL PENTRU SITUAȚII DE URGENȚĂ · INSPECȚIA DE PREVENIRE',
      title: 'PROCES-VERBAL DE CONSTATARE ȘI SANCȚIONARE A CONTRAVENȚIILOR (P.S.I.)',
      defaultSeries: 'SU',
      hasAutoBlock: false,
      hasRadarBlock: false,
      hasSilvicBlock: false,
      hasOpBlock: false,
      hasIgjrBlock: false,
      hasIsuBlock: true,
      hasCompanyBlock: true,
      hasTranslatorBlock: false,
      hasConfiscationBlock: false,
      hasDamagesBlock: false,
      hasDovadaInlocuitoare: false,
      exemplars: 3,
      handoverAgent: [
        'Exemplarul nr. 1 semnat — rămâne la Inspecția de Prevenire / ISU.',
        'DOVADA de primire semnată de reprezentantul legal / contravenient.',
        'Exemplarul nr. 3 — la cotor.'
      ],
      handoverOffender: [
        'Exemplarul nr. 2 + ÎNȘTIINȚAREA DE PLATĂ (½ din minim în 15 zile, dacă actul normativ nu prevede altfel).'
      ]
    },
    general: {
      id: 'general',
      name: '🏛️ Model General OG 2/2001 (Poliția Locală / ANP / alte autorități)',
      distinctNote: 'Model cadru OG 2/2001 aplicabil oricărei autorități constatatoare (Poliția Locală, ANP, Garda de Mediu, primării).',
      headerTop: 'ROMÂNIA\nAUTORITATEA / INSTITUȚIA CONSTATATOARE',
      title: 'PROCES-VERBAL DE CONSTATARE ȘI SANCȚIONARE A CONTRAVENȚIEI',
      defaultSeries: 'PV',
      hasAutoBlock: false,
      hasRadarBlock: false,
      hasSilvicBlock: false,
      hasOpBlock: false,
      hasIgjrBlock: false,
      hasIsuBlock: false,
      hasCompanyBlock: true,
      hasTranslatorBlock: true,
      hasConfiscationBlock: true,
      hasDamagesBlock: true,
      hasDovadaInlocuitoare: false,
      exemplars: 3,
      handoverAgent: [
        'Exemplarul nr. 1 (original) + DOVADA de înmânare semnată — rămân la agent/instituție.',
        'Exemplarul nr. 3 — la cotor.'
      ],
      handoverOffender: [
        'Exemplarul nr. 2 + ÎNȘTIINȚAREA DE PLATĂ (termen 15 zile pentru ½ din minimul legal, OG 2/2001 art. 28).'
      ]
    }
  };

  /* ---------- Catalog offline de fapte contravenționale & încadrări cheie ---------- */
  // Sursa și limitele verificării sunt indicate în AUDIT_OPERATIV.md.
  function road(id, title, prev, sanction, cls, penalty, days, details) {
    var range = [null,[2,3],[4,5],[6,8],[9,20]][cls];
    var without = days === 120 || id === 'alcool-contraventie';
    var measure = days ? 'Suspendare ' + days + ' zile. Reținere permis conform art. 111 alin. (1) lit. c). ' +
      (without ? 'Dovadă fără drept de circulație, alin. (3).' : id==='depasire-pagube' ? 'Dovadă cu drept de circulație 15 zile, art. 190 alin. (1¹) din Regulamentul aprobat prin HG 1391/2006.' : 'Verifică dovada conform alin. (5).') :
      penalty ? penalty + ' puncte de penalizare.' : 'Verifică separat măsurile tehnico-administrative.';
    return {
      id:'rut-'+id, cat:'rutier', actId:'oug195', branch:['rutiera','op','igpf'], defaultModel:'rutiera',
      law:'OUG 195/2002', lawUrl:'https://legislatie.just.ro/Public/DetaliiDocument/316857',
      prevArt:prev, sancArt:'art. '+sanction, title:title, keywords:title+' rutieră '+details,
      pointsMin:range[0], pointsMax:range[1], penalPoints:penalty, noWarning:!!days,
      suspensionDays:days, withoutDriving:without, person:'pf', halfIn15Days:true,
      classification:'Contravenție · clasa '+['','I','II','III','IV'][cls],
      competenceConst:'Verifică art. 109 și competența pentru locul constatării.',
      competenceApply:'Verifică art. 109 și eventualele derogări.',
      minorRule:'Verifică vârsta la data faptei și art. 11 OG 2/2001.',
      legalSummary:details, fieldGuide:details+' '+measure+(days?' Avertisment exclus prin art. 95 alin. (1¹).':''),
      complementary:measure, retainsDoc:days?'Permis':'Verifică art. 112 după caz.',
      pvDescTemplate:title+' — ___', source:'OUG 195/2002 și Regulamentul aprobat prin HG 1391/2006',
    };
  }
  function speed(id,interval,sanction,cls,points,days) {
    return road('viteza-'+id,'Depășirea vitezei cu '+interval+' km/h','art. 121 alin. (1) din Regulamentul aprobat prin HG 1391/2006',sanction,cls,points,days,
      'Indică sectorul, categoria, limita și temeiul ei, viteza măsurată, diferența și mijlocul tehnic omologat și verificat metrologic.');
  }
  var OFFENSES = [
    // === POLIȚIA DE FRONTIERĂ (IGPF) ===
    {
      id: 'igpf-zona-frontiera', branch: ['igpf'], defaultModel: 'igpf',
      law: 'OUG 105/2001', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/292545',
      prevArt: 'art. 75 lit. f)', sancArt: 'art. 76 alin. (1) lit. e)',
      title: 'Acces în fâșia de protecție fără documente de identitate și fără aprobare',
      classification: 'Contravenție',
      competenceConst: 'Polițiștii de frontieră (IGPF)',
      competenceApply: 'Polițiștii de frontieră (agentul constatator)',
      minLei: 100, maxLei: 1000, halfIn15Days: true,
      minorRule: 'Sub 14 ani nu răspunde contravențional. 14–18 ani: limitele amenzii se reduc la jumătate (50–500 lei, OG 2/2001 art. 11).',
      complementary: 'Verifică separat dacă există temei pentru alte măsuri.',
      retainsDoc: 'Nu (doar legitimare și verificare în bazele de date).',
      pvDescTemplate: 'În fâșia de protecție din ___ persoana a intrat fără documente de identitate și fără aprobarea șefului formațiunii locale. Verificări efectuate ___.',
      source: 'OUG nr. 105/2001 privind frontiera de stat a României (legislatie.just.ro)',
      keywords: 'frontiera fasie protectie acces neautorizat igpf 105/2001 zona'
    },
    {
      id: 'igpf-pescuit-frontiera', branch: ['igpf'], defaultModel: 'igpf',
      law: 'OUG 105/2001', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/292545',
      prevArt: 'art. 75 lit. f)', sancArt: 'art. 76 alin. (1) lit. e)',
      title: 'Pescuit în sector nepermis sau fără avizul prealabil necesar',
      classification: 'Contravenție',
      competenceConst: 'Polițiștii de frontieră (IGPF)',
      competenceApply: 'Polițiștii de frontieră',
      minLei: 100, maxLei: 1000, halfIn15Days: true,
      minorRule: '14–18 ani: limitele se reduc la jumătate (50–500 lei).',
      complementary: 'Art. 76 alin. (1) lit. e) stabilește amenda. Lipsa avizului de frontieră nu atrage prin ea însăși confiscarea uneltelor potrivit Legii 176/2024.',
      retainsDoc: 'Dacă există și o faptă piscicolă distinctă, verifică art. 59 din Legea 176/2024. Alin. (1) privește uneltele folosite la infracțiuni, iar alin. (2) privește captura rezultată din infracțiuni sau contravenții.',
      pvDescTemplate: 'În sectorul ___ al apelor ___ s-a constatat pescuitul în următoarele împrejurări ___. Precizează locul nepermis ori lipsa avizului competent și verificările ___.',
      source: 'OUG nr. 105/2001 art. 40, 75–76',
      keywords: 'pescuit vanatoare ape frontiera aviz spf dunare prut tisa igpf'
    },
    {
      id: 'igpf-refuz-legitimare', branch: ['igpf'], defaultModel: 'igpf',
      law: 'OUG 105/2001', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/292545',
      prevArt: 'art. 75 lit. d)', sancArt: 'art. 76 alin. (1) lit. d)',
      title: 'Refuz de legitimare sau de furnizare a datelor pentru stabilirea identității',
      classification: 'Contravenție',
      competenceConst: 'Polițiștii de frontieră',
      competenceApply: 'Polițiștii de frontieră',
      minLei: 300, maxLei: 1500, halfIn15Days: true,
      minorRule: '14–18 ani · 150–750 lei.',
      complementary: 'Verifică separat temeiul și necesitatea măsurilor de identificare.',
      retainsDoc: 'Nu.',
      pvDescTemplate: 'Aflat în zona de competență a Poliției de Frontieră (locul ___), la solicitarea legitimă a patrului de frontieră, a refuzat să prezinte documentele de identitate / să dea relații privind identitatea sa.',
      source: 'OUG nr. 105/2001 & OUG nr. 104/2001',
      keywords: 'refuz legitimare documente frontiera identitate igpf'
    },
    {
      id: 'igpf-sedere-ilegala', branch: ['igpf'], defaultModel: 'igpf',
      law: 'OUG 194/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/309238',
      prevArt: 'art. 134 pct. 2', sancArt: 'art. 135 alin. (1) lit. e) pct. (i)',
      title: 'Ședere după încetarea dreptului de ședere în România · 1–30 zile',
      classification: 'Contravenție',
      competenceConst: 'Personal desemnat potrivit art. 136. Verifică desemnarea și competența.',
      competenceApply: 'Personal desemnat potrivit art. 136. Verifică desemnarea și competența.',
      minLei: 400, maxLei: 700, halfIn15Days: true,
      minorRule: '14–18 ani: limitele la jumătate (200–350 lei).',
      complementary: 'Notificare IGI / verificare emitere decizie de returnare și interdicție de intrare (art. 83 / art. 106 OUG 194/2002). Asigurare interpret dacă nu vorbește româna!',
      retainsDoc: 'Verificare pașaport / ștampile intrare / calcul zile Schengen (90/180 zile).',
      pvDescTemplate: 'Dreptul de ședere în România a încetat la ___. La data de ___ s-au constatat ___ zile de depășire. Documente verificate și împrejurări concrete ___.',
      source: 'OUG nr. 194/2002 privind regimul străinilor în România',
      keywords: 'straini sedere ilegala depasire 90 zile schengen viza igpf igi 194/2002'
    },
    {
      id: 'igpf-sedere-31', branch: ['igpf'], defaultModel: 'igpf',
      law: 'OUG 194/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/309238',
      prevArt: 'art. 134 pct. 2', sancArt: 'art. 135 alin. (1) lit. e) pct. (ii)',
      title: 'Ședere după încetarea dreptului de ședere în România · 31–60 zile',
      classification: 'Contravenție',
      competenceConst: 'Personal desemnat potrivit art. 136. Verifică desemnarea și competența.',
      competenceApply: 'Personal desemnat potrivit art. 136. Verifică desemnarea și competența.',
      minLei: 600, maxLei: 1000, halfIn15Days: true,
      minorRule: '14–18 ani: limitele la jumătate (300–500 lei).',
      complementary: 'Notificare IGI / verificare emitere decizie de returnare și interdicție de intrare (art. 83 / art. 106 OUG 194/2002). Asigurare interpret dacă nu vorbește româna!',
      retainsDoc: 'Verificare pașaport / ștampile intrare / calcul zile Schengen (90/180 zile).',
      pvDescTemplate: 'Dreptul de ședere în România a încetat la ___. La data de ___ s-au constatat ___ zile de depășire. Documente verificate și împrejurări concrete ___.',
      source: 'OUG nr. 194/2002 privind regimul străinilor în România',
      keywords: 'straini sedere ilegala depasire 90 zile schengen viza igpf igi 194/2002'
    },
    {
      id: 'igpf-sedere-61', branch: ['igpf'], defaultModel: 'igpf',
      law: 'OUG 194/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/309238',
      prevArt: 'art. 134 pct. 2', sancArt: 'art. 135 alin. (1) lit. e) pct. (iii)',
      title: 'Ședere după încetarea dreptului de ședere în România · peste 60 zile',
      classification: 'Contravenție',
      competenceConst: 'Personal desemnat potrivit art. 136. Verifică desemnarea și competența.',
      competenceApply: 'Personal desemnat potrivit art. 136. Verifică desemnarea și competența.',
      minLei: 800, maxLei: 1200, halfIn15Days: true,
      minorRule: '14–18 ani: limitele la jumătate (400–600 lei).',
      complementary: 'Notificare IGI / verificare emitere decizie de returnare și interdicție de intrare (art. 83 / art. 106 OUG 194/2002). Asigurare interpret dacă nu vorbește româna!',
      retainsDoc: 'Verificare pașaport / ștampile intrare / calcul zile Schengen (90/180 zile).',
      pvDescTemplate: 'Dreptul de ședere în România a încetat la ___. La data de ___ s-au constatat ___ zile de depășire. Documente verificate și împrejurări concrete ___.',
      source: 'OUG nr. 194/2002 privind regimul străinilor în România',
      keywords: 'straini sedere ilegala depasire 90 zile schengen viza igpf igi 194/2002'
    },
    {
      id: "igpf-trecere-frauduloasa-alert",
      cat: "penal",
      actId: "cp",
      branch: ["igpf"],
      defaultModel: "igpf",
      law: "Codul penal",
      keywords: "trecere frauduloasa frontiera infractiune 262 migranti azil igpf",
      title: "ALERTĂ INFRACȚIUNE: Trecerea frauduloasă a frontierei de stat",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/317405",
      prevArt: "art. 262 alin. (1)–(4)",
      sancArt: "Art. 262 alin. (1)–(4) · formă de bază, formă agravată, tentativă și cauză de nepedepsire",
      legalSummary: "Forma de bază prevede 6 luni–3 ani sau amendă. Verifică agravantele alin. (2) lit. a)–b) cu limite de 1–5 ani, tentativa și cauza de nepedepsire de la alin. (4) pentru victima traficului în cazul alin. (1).",
      fieldGuide: "Forma de bază prevede 6 luni–3 ani sau amendă. Verifică agravantele alin. (2) lit. a)–b) cu limite de 1–5 ani, tentativa și cauza de nepedepsire de la alin. (4) pentru victima traficului în cazul alin. (1).",
      classification: "Verificare penală",
      competenceConst: "Verifică sesizarea organelor de urmărire penală.",
      competenceApply: "Instanța penală",
      minLei: 0,
      maxLei: 0,
      halfIn15Days: false,
      minorRule: "Verifică regimul penal al minorilor.",
      complementary: "Verifică măsurile speciale.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "",
      source: "Codul Penal (Legea 286/2009) · art. 262 alin. (1)–(4)",
      isCrimeAlert: true,
      reviewNote: "Verifică forma Codului penal de la data faptei."
    },

    // === POLIȚIA RUTIERĂ (OUG 195/2002 & Legea 132/2017) ===
    road('centura','Centură nepurtată de conducător','art. 36 alin. (1)','99 alin. (2) și art. 108 alin. (1) lit. a) pct. 3',1,2,0,'Verifică dotarea locului și excepțiile din regulament. Pentru pasager alege fișa separată.'),
    road('centura-pasager','Centură nepurtată de pasager','art. 36 alin. (1)','99 alin. (1) pct. 8',1,0,0,'Identifică pasagerul, locul și dispozitivul omologat. Verifică excepțiile și obligațiile distincte privind copiii.'),
    road('telefon','Telefon mobil folosit în mers','art. 36 alin. (3)','101 alin. (1) pct. 19 și art. 108 alin. (1) lit. c) pct. 6',3,4,0,'Conducător de autovehicul în deplasare, fără dispozitiv mâini libere. Descrie folosirea. Dacă există o încălcare simultană verifică art. 100 alin. (3) lit. h).'),
    road('telefon-simultan','Telefon mobil și altă regulă încălcată simultan','art. 36 alin. (3)','100 alin. (3) lit. h)',2,0,30,'Precizează folosirea în mers fără dispozitiv mâini libere și regula încălcată concomitent. Nu dubla telefonul ca faptă simplă.'),
    speed('10-20','10–20','99 alin. (2) și art. 108 alin. (1) lit. a) pct. 4',1,2,0),
    speed('21-30','21–30','100 alin. (2) și art. 108 alin. (1) lit. b) pct. 2',2,3,0),
    speed('31-40','31–40','101 alin. (2) și art. 108 alin. (1) lit. c) pct. 3',3,4,0),
    speed('41-50','41–50','102 alin. (2) și art. 108 alin. (1) lit. d) pct. 3',4,6,0),
    speed('peste-50','51–70','102 alin. (3) lit. e)',4,0,90),
    speed('peste-70','peste 70','102 alin. (4) lit. a)',4,0,120),
    road('rosu','Trecere pe roșu fără accident','art. 52 alin. (1) din Regulamentul aprobat prin HG 1391/2006','100 alin. (3) lit. d)',2,0,30,'Indică semaforul, direcția și locul unde conducătorul trebuia să oprească.'),
    road('rosu-pagube','Trecere pe roșu cu pagube materiale','art. 52 alin. (1) din Regulamentul aprobat prin HG 1391/2006','101 alin. (3) lit. a)',3,0,60,'Numai pagube materiale. Arată legătura cauzală și descrie avariile.'),
    road('prioritate','Prioritate de dreapta în intersecție nedirijată','art. 57 alin. (1)','101 alin. (3) lit. f)',3,0,60,'Fără accident. Descrie traiectoriile și manevra impusă vehiculului prioritar. Verifică excepțiile.'),
    road('prioritate-pietoni','Prioritate pieton pe sensul de mers','art. 135 lit. h) din Regulamentul aprobat prin HG 1391/2006','101 alin. (3) lit. e)',3,0,60,'Fără accident. Verifică traversarea regulamentară pe trecere amenajată și semnalizată și poziția pietonului pe sensul de mers.'),
    road('depasire','Depășire pe trecerea de pietoni','art. 120 alin. (1) lit. e) din Regulamentul aprobat prin HG 1391/2006','101 alin. (3) lit. g)',3,0,60,'Fără accident. Identifică vehiculul depășit, indicatoarele și marcajul. Pentru alt loc alege litera corespunzătoare.'),
    road('depasire-pagube','Depășire pe trecerea de pietoni cu pagube','art. 120 alin. (1) lit. e) din Regulamentul aprobat prin HG 1391/2006','102 alin. (3) lit. g)',4,0,90,'Verifică indicatoarele și marcajul. Descrie legătura dintre depășire și accidentul soldat exclusiv cu pagube materiale.'),
    road('alcool-contraventie','Conducere sub influența alcoolului','art. 102 alin. (3) lit. a)','102 alin. (3) lit. a)',4,0,90,'Exclude încadrarea penală. Notează testarea, ora, aparatul, rezultatul și verificările biologice după caz.'),
    road('lipsa-itp','ITP expirat la vehicul înregistrat','art. 10 alin. (1)','102 alin. (1) pct. 1',4,0,0,'Verifică regimul de înregistrare. Pentru vehicul înmatriculat verifică suspendarea înmatriculării.'),
    road('itp-expirat','Înmatriculare suspendată la expirarea ITP','art. 10 alin. (1) și art. 11 alin. (4⁵)','102 alin. (1) pct. 39',4,0,0,'Documentează conducerea și confirmă statutul înmatriculării la momentul faptei.'),
    road('oprire-stationare','Oprire la indicatorul Oprirea interzisă','art. 142 lit. a) din Regulamentul aprobat prin HG 1391/2006','99 alin. (2) și art. 108 alin. (1) lit. a) pct. 8',1,2,0,'Precizează durata, caracterul voluntar și zona de acțiune. Pentru alte situații verifică litera exactă.'),
    road('stationare','Staționare în zona de interdicție','art. 143 lit. b) din Regulamentul aprobat prin HG 1391/2006','100 alin. (2) și art. 108 alin. (1) lit. b) pct. 7',2,3,0,'Descrie durata și indicatorul Staționarea interzisă sau marcajul de interdicție. Pentru interdicția opririi verifică art. 143 lit. a).'),
    road('pietoni-traversare','Traversare neregulamentară de către pieton','art. 72 alin. (3)','99 alin. (1) pct. 3',1,0,0,'Descrie traversarea și semnalizarea. Verifică excepția colțului străzii în localitate, în lipsa locurilor amenajate și după asigurare.'),
    road('anvelope-iarna','Autoturism fără anvelope de iarnă','art. 102 alin. (1) pct. 28','102 alin. (1) pct. 28',4,0,0,'Documentează zăpada, gheața sau poleiul pe drumul public și echiparea. Verifică măsurile art. 112.'),
    road('folii-geamuri','Aplicarea foliilor sau a tratamentelor chimice','art. 102 alin. (1) pct. 35','102 alin. (1) pct. 35',4,0,0,'Identifică autorul aplicării și suprafața. Verifică omologarea sau certificarea și marcajul. Simpla conducere nu dovedește aplicarea.'),









    {
      id: "rut-lipsa-rca",
      cat: "rutier",
      actId: "l132",
      branch: ["rutiera", "igpf"],
      defaultModel: "rutiera",
      law: "Legea 132/2017",
      keywords: "rca asigurare aida baar placute certificat 132/2017 rutiera frontiera",
      title: "Lipsă RCA · autovehicul în circulație",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/304493",
      prevArt: "art. 3",
      sancArt: "art. 37 alin. (9)",
      legalSummary: "Identifică titularul obligației de asigurare. Documentează circulația autovehiculului neasigurat pe un drum deschis circulației publice. Verifică separat art. 6 alin. (8).",
      fieldGuide: "Identifică titularul obligației de asigurare. Documentează circulația autovehiculului neasigurat pe un drum deschis circulației publice. Verifică separat art. 6 alin. (8).",
      classification: "Contravenție",
      competenceConst: "Poliția rutieră din cadrul Poliției Române, în limitele art. 37 alin. (9).",
      competenceApply: "Poliția rutieră din cadrul Poliției Române, în limitele art. 37 alin. (9).",
      minLei: 1000,
      maxLei: 2000,
      halfIn15Days: true,
      minorRule: "Verifică art. 11 OG 2/2001.",
      complementary: "Pentru vehicule înmatriculate sau înregistrate se reține certificatul până la prezentarea asigurării.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "Lipsă RCA · autovehicul în circulație — ___",
      source: "Legea 132/2017 · art. 3",
      certificate: true
    },


    // === ORDINE PUBLICĂ & JANDARMERIE (Legea 61/1991, OUG 34/2008, Legea 4/2008) ===
    {
      id: 'op-injurii-scandal', branch: ['op', 'igjr', 'igpf', 'general'], defaultModel: 'op',
      law: 'Legea 61/1991 (rep.)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/125693',
      prevArt: 'art. 2 pct. 1', sancArt: 'art. 3 alin. (1) lit. b)',
      title: 'Săvârșirea în public de fapte/acte/gesturi obscene, injurii, expresii jignitoare sau amenințări',
      classification: 'Contravenție · Ordine publică',
      competenceConst: 'Poliția Română, Jandarmeria, Poliția de Frontieră (în zona de competență), Poliția Locală, Primar',
      competenceApply: 'Agentul constatator',
      minLei: 200, maxLei: 1000, halfIn15Days: true,
      minorRule: 'Sub 14 ani: nu răspunde. 14–18 ani: 100–500 lei (OG 2/2001 art. 11).',
      complementary: 'Dacă s-au produs violențe / loviri → verificare infracțiune art. 193 CP / art. 371 CP (tulburarea ordinii și liniștii publice).',
      retainsDoc: 'Nu.',
      pvDescTemplate: 'Aflat în loc public (___), a adresat injurii și expresii jignitoare numitului ___ / a proferat amenințări și a provocat scandal, de natură să tulbure ordinea și liniștea publică.',
      source: 'Legea nr. 61/1991 republicată art. 2 pct. 1, art. 3 alin. (1) lit. b)',
      keywords: 'injurii scandal jigniri ordine publica 61/1991 jandarmerie politie'
    },
    {
      id: 'op-liniste-noapte', branch: ['op', 'igjr', 'general'], defaultModel: 'op',
      law: 'Legea 61/1991 (rep.)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/125693',
      prevArt: 'art. 2 pct. 26', sancArt: 'art. 3 alin. (1) lit. c¹)',
      title: 'Tulburarea liniștii locatarilor între 22:00–08:00 și 13:00–14:00',
      classification: 'Contravenție · Ordine publică',
      competenceConst: 'Poliția Română, Jandarmeria, Poliția Locală',
      competenceApply: 'Agentul constatator',
      minLei: 1000, maxLei: 2000, halfIn15Days: true,
      minorRule: '14–18 ani: limitele la jumătate (500–1.000 lei).',
      complementary: 'Pentru repetarea faptei în 72 de ore de la prima constatare verifică art. 5 lit. b) și alege fișa de repetare.',
      retainsDoc: 'Nu.',
      pvDescTemplate: 'A tulburat liniștea locatarilor imobilului situat în ___ în intervalul orar de liniște (___), prin producerea de zgomote puternice / muzică la volum ridicat / larmă.',
      source: 'Legea nr. 61/1991 republicată art. 2 pct. 26, art. 3',
      keywords: 'liniste zgomot muzica noapte 22 08 13 14 vecini 61/1991'
    },
    {
      id: 'op-liniste-repetare', branch: ['op', 'igjr', 'general'], defaultModel: 'op',
      law: 'Legea 61/1991 (rep.)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/125693',
      prevArt: 'art. 2 pct. 26', sancArt: 'art. 5 lit. b)',
      title: 'Repetare în 72 de ore · Tulburarea liniștii locatarilor între 22:00–08:00 și 13:00–14:00',
      classification: 'Contravenție · Ordine publică',
      competenceConst: 'Poliția Română, Jandarmeria, Poliția Locală',
      competenceApply: 'Agentul constatator',
      minLei: 4000, maxLei: 6000, halfIn15Days: true,
      minorRule: '14–18 ani: limitele la jumătate (2.000–3.000 lei).',
      complementary: 'Verifică prima constatare și regimul sancțiunii alternative prevăzute de art. 5 lit. b).',
      retainsDoc: 'Nu.',
      pvDescTemplate: 'Prima constatare ___, data și ora ___. A tulburat liniștea locatarilor imobilului situat în ___ în intervalul orar de liniște (___), prin producerea de zgomote puternice / muzică la volum ridicat / larmă.',
      source: 'Legea nr. 61/1991 republicată art. 2 pct. 26, art. 3',
      keywords: 'liniste zgomot muzica noapte 22 08 13 14 vecini 61/1991'
    },
    {
      id: 'op-alcool-public', branch: ['op', 'igjr', 'general'], defaultModel: 'op',
      law: 'Legea 61/1991 (rep.)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/125693',
      prevArt: 'art. 2 pct. 23', sancArt: 'art. 3 alin. (1) lit. e)',
      title: 'Consumul de băuturi alcoolice în locuri publice neautorizate',
      classification: 'Contravenție · Ordine publică',
      competenceConst: 'Poliția Română, Jandarmeria, Poliția Locală',
      competenceApply: 'Agentul constatator',
      minLei: 100, maxLei: 500, halfIn15Days: true,
      minorRule: '14–18 ani: 50–250 lei.',
      complementary: 'Nu.',
      retainsDoc: 'Nu.',
      pvDescTemplate: 'A consumat băuturi alcoolice (___) într-un loc public neamenajat și neautorizat în acest scop (str./parcul ___).',
      source: 'Legea nr. 61/1991 art. 2 pct. 23, art. 3 alin. (1) lit. e)',
      keywords: 'alcool bauturi loc public parc strada 61/1991'
    },
    {
      id: 'op-refuz-legitimare', branch: ['op', 'igjr', 'general'], defaultModel: 'op',
      law: 'Legea 61/1991 (rep.)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/125693',
      prevArt: 'art. 2 pct. 31', sancArt: 'art. 3 alin. (1) lit. c)',
      title: 'Refuzul furnizării datelor de identificare sau al prezentării la sediul poliției',
      classification: 'Contravenție · Ordine publică',
      competenceConst: 'Poliția Română, Jandarmeria, Poliția Locală',
      competenceApply: 'Agentul constatator',
      minLei: 500, maxLei: 1500, halfIn15Days: true,
      minorRule: '14–18 ani: 250–750 lei.',
      complementary: 'Art. 36 alin. (1), (4), (4¹) și (5) din Legea 218/2002. Verifică temeiul conducerii la sediul poliției. Acționează de îndată, în maximum 8 ore de la inițierea deplasării. Numai dacă identitatea nu a putut fi stabilită se poate ajunge la maximum 12 ore de la același moment.',
      retainsDoc: 'Nu.',
      pvDescTemplate: 'La solicitarea motivată a organelor de ordine publică aflate în exercitarea atribuțiilor de serviciu, a refuzat să prezinte actul de identitate și să dea relații pentru stabilirea identității sale.',
      source: 'Legea nr. 61/1991 art. 2 pct. 31 & Legea 218/2002 art. 34–43',
      keywords: 'refuz legitimare identitate buletin 61/1991 conducere sediu'
    },
    {
      id: "op-apel-112",
      branch: ["op", "igjr", "igsu"],
      defaultModel: "op",
      law: "OUG 34/2008",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/90817",
      prevArt: "art. 3 alin. (1) lit. e) și art. 32 alin. (1) lit. a)",
      sancArt: "art. 32 alin. (1) lit. a)",
      title: "Apelarea abuzivă a numărului 112",
      classification: "Contravenție · Urgențe 112",
      competenceConst: "Verifică instituția și competența potrivit art. 32 din OUG 34/2008.",
      competenceApply: "Agentul constatator",
      minLei: 1000,
      maxLei: 2000,
      halfIn15Days: true,
      minorRule: "Pentru 14–18 ani verifică limitele reduse conform art. 11 OG 2/2001.",
      complementary: "Verifică separat repetarea, sancțiunea alternativă și competența agentului conform art. 32.",
      retainsDoc: "Nu.",
      pvDescTemplate: "La data de ___ ora ___ a fost folosit numărul ___ pentru ___. Descrierea concretă, conținutul comunicării, verificările efectuate și probele ___.",
      source: "OUG nr. 34/2008 privind SNUAU 112 art. 32",
      keywords: "112 apel abuziv alertare falsa urgenta 34/2008",
      cat: "op",
      actId: "oug34",
      legalSummary: "Contravenție · Urgențe 112 — Apelarea abuzivă a numărului 112. Faptă prevăzută și sancționată de art. 32 alin. (1) lit. a) din OUG 34/2008.",
      fieldGuide: "Verifică competența (Verifică instituția și competența potrivit art. 32 din OUG 34/2008.), consemnează exact locul, data/ora și descrierea concretă a faptei în PV, respectând OG 2/2001 art. 16–19.",
      paymentRule: "Art. 32 alin. (5) și art. 28 alin. (1) OG 2/2001. Derogarea de la alin. (6) privește numai lit. c) și d)."
    },
    {
      id: "igjr-stadion-pirotehnice",
      title: "Stadion · spectacol pirotehnic autorizat sau faptă individuală",
      cat: "op",
      actId: "l4",
      branch: ["igjr", "op"],
      defaultModel: "igjr",
      law: "Legea 4/2008",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/311788",
      keywords: "stadion jandarmerie meci pirotehnice torte violenta 4/2008",
      isGuideNote: true,
      reviewNote: "Încadrare de verificat. Fără sancțiune automată.",
      classification: "Orientare",
      prevArt: "Art. 10¹ alin. (1)–(7) · spectacol organizat",
      sancArt: "Verifică separat regimul produsului și conduita",
      source: "Legea 4/2008",
      legalSummary: "Art. 10¹ alin. (3) limitează spectacolul la articolele specificate din categoriile P1, T1, T2 și P2. Autorizarea organizatorului nu conferă spectatorului drept de folosire. Pentru o operațiune fără drept verifică Legea 126/1995, art. 37 alin. (2).",
      fieldGuide: "Distinge spectatorul de organizator. Pentru spectacolul de pe stadion verifică societatea autorizată, aprobările și categoria articolelor. Pentru folosirea individuală verifică separat dreptul de utilizare și eventuala faptă penală.",
      halfIn15Days: false
    },

    // === ISU / POMPIERI (Legea 307/2006 & HG 537/2007) ===
    {
      id: "isu-fara-autorizatie",
      cat: "isu",
      actId: "l307",
      branch: ["igsu"],
      defaultModel: "igsu",
      law: "Legea 307/2006",
      keywords: "isu pompieri autorizatie incendiu psi 307/2006",
      title: "Funcționare fără autorizație de securitate la incendiu",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/309352",
      prevArt: "art. 30¹ alin. (1)",
      sancArt: "art. 45 pct. V lit. b)",
      legalSummary: "Verifică încadrarea construcției și calitatea beneficiarului. Delimitează autorizația de avizul de la lit. a). Art. 47 alin. (6) exclude plata redusă. Alin. (7)–(8) permit avertisment pentru funcționarea fără autorizație doar dacă măsurile sunt integral realizate și funcționale.",
      fieldGuide: "Verifică încadrarea construcției și calitatea beneficiarului. Delimitează autorizația de avizul de la lit. a). Art. 47 alin. (6) exclude plata redusă. Alin. (7)–(8) permit avertisment pentru funcționarea fără autorizație doar dacă măsurile sunt integral realizate și funcționale.",
      classification: "Contravenție",
      competenceConst: "Art. 47 alin. (1) raportat la art. 28 alin. (2).",
      competenceApply: "Art. 47 alin. (1) raportat la art. 28 alin. (2).",
      minLei: 20000,
      maxLei: 50000,
      halfIn15Days: false,
      minorRule: "Verifică art. 11 OG 2/2001.",
      complementary: "Verifică măsurile speciale.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "Funcționare fără autorizație de securitate la incendiu — ___",
      source: "Legea 307/2006 · art. 30¹ alin. (1)",
      conditionalWarning: true,
    },
    {
      id: "isu-cai-evacuare",
      title: "Căi de evacuare îngustate, încuiate sau blocate",
      cat: "isu",
      actId: "hg537",
      branch: ["igsu"],
      defaultModel: "igsu",
      law: "HG 537/2007",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/82739",
      keywords: "isu evacuare stingatoare psi 537/2007 blocare incendiu",
      isGuideNote: true,
      reviewNote: "Încadrare de verificat. Fără sancțiune automată.",
      classification: "Orientare",
      prevArt: "Art. 1 pct. 3 lit. t)",
      sancArt: "Art. 1 pct. 3 lit. t) · 1.000–2.500 lei",
      source: "HG 537/2007",
      legalSummary: "Lit. t) include și nefuncționarea iluminatului de siguranță. Art. 3 alin. (1)–(2) prevede personalul desemnat al inspecțiilor de prevenire și, pentru această literă, primarii.",
      fieldGuide: "Identifică ieșirea, măsoară lățimea utilă și documentează obstacolul, accesul, persoana responsabilă și remedierea.",
      evidenceUrl: "https://www.primaria-sinaia.ro/wp-content/uploads/2019/04/HCL.-nr.-37_2019.pdf#page=14",
      halfIn15Days: false
    },
    {
      id: "isu-ardere-miristi",
      cat: "isu",
      actId: "hg537",
      branch: ["igsu", "op", "igjr"],
      defaultModel: "igsu",
      law: "HG 537/2007",
      keywords: "ardere miristi vegetatie foc incendiu isu 537/2007",
      title: "Arderea resturilor vegetale fără permis și fără măsuri de protecție",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/82739",
      prevArt: "art. 1 pct. 3 lit. r)",
      sancArt: "art. 1 pct. 3 lit. r)",
      legalSummary: "Consemnează materialul combustibil, lipsa permisului de lucru cu foc și lipsa măsurilor de prevenire a propagării. Nu extinde automat la orice ardere de miriște. Verifică regimul de mediu și eventualele infracțiuni.",
      fieldGuide: "Consemnează materialul combustibil, lipsa permisului de lucru cu foc și lipsa măsurilor de prevenire a propagării. Nu extinde automat la orice ardere de miriște. Verifică regimul de mediu și eventualele infracțiuni.",
      classification: "Contravenție",
      competenceConst: "Art. 3 alin. (1) HG 537/2007 · personalul desemnat al inspecțiilor de prevenire a incendiilor. Lit. r) nu este inclusă în competența primarilor de la alin. (2).",
      competenceApply: "Art. 3 alin. (1) HG 537/2007 · personalul desemnat al inspecțiilor de prevenire a incendiilor. Lit. r) nu este inclusă în competența primarilor de la alin. (2).",
      minLei: 1000,
      maxLei: 2500,
      halfIn15Days: true,
      minorRule: "Verifică art. 11 OG 2/2001.",
      complementary: "Verifică separat regimul de mediu. Nu aplica automat o a doua sancțiune.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "Arderea resturilor vegetale fără permis și fără măsuri de protecție — ___",
      source: "HG 537/2007 · art. 1 pct. 3 lit. r)"
    },

    // === LEGI SPECIALE (Drone, Pirotehnice, Arme, Droguri — alerte operaționale) ===
    {
      id: "spec-drone",
      title: "Dronă · solicitarea de aducere la sol și conduita operatorului",
      cat: "altele",
      actId: "aer",
      branch: ["op", "igjr", "igpf"],
      defaultModel: "op",
      law: "Codul aerian (Legea 21/2020)",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocumentAfis/223897",
      keywords: "drona uas aacr zbor restrictie aeroport frontiera",
      isGuideNote: true,
      reviewNote: "Încadrare de verificat. Fără sancțiune automată.",
      classification: "Orientare",
      prevArt: "Art. 126 lit. g) cu trimitere la art. 15 alin. (5)",
      sancArt: "Art. 127 alin. (1) lit. b) · 8.000–16.000 lei",
      source: "Codul aerian (Legea 21/2020)",
      evidenceUrl: "https://www.caa.ro/CAA/Informatii%20generale/Legislatie%20generala/Codul_Aerian_2020.pdf#page=50",
      legalSummary: "Art. 15 alin. (5) stabilește obligația aducerii dronei la sol în zona indicată pentru verificarea documentelor de certificare. Art. 126 lit. g) sancționează refuzul operatorului față de o solicitare a personalului competent. Simpla observare a dronei în zbor nu dovedește refuzul.",
      fieldGuide: "Documentează identificarea operatorului, autoritatea, ora și conținutul solicitării, posibilitatea de conformare și conduita observată.",
      halfIn15Days: false
    },
    {
      id: "spec-droguri-alert",
      cat: "penal",
      actId: "l143",
      branch: ["op", "igjr", "igpf", "rutiera"],
      defaultModel: "op",
      law: "Legea 143/2000",
      keywords: "droguri substante interzise diicot bcco 143/2000 infractiune",
      title: "ALERTĂ INFRACȚIUNE: Deținere / trafic droguri de risc sau mare risc",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/295513",
      prevArt: "art. 2 alin. (1)–(2) și art. 4 alin. (1)–(2)",
      sancArt: "Art. 2 alin. (1)–(2) și art. 4 alin. (1)–(2) · diferențiază traficul de consumul propriu",
      legalSummary: "Verifică substanța, operațiunea fără drept și destinația. Art. 2 prevede 3–10 ani pentru droguri de risc și 5–15 ani pentru mare risc, cu interzicerea unor drepturi. Pentru consum propriu, art. 4 prevede 3 luni–2 ani sau amendă, respectiv 6 luni–3 ani.",
      fieldGuide: "Verifică substanța, operațiunea fără drept și destinația. Art. 2 prevede 3–10 ani pentru droguri de risc și 5–15 ani pentru mare risc, cu interzicerea unor drepturi. Pentru consum propriu, art. 4 prevede 3 luni–2 ani sau amendă, respectiv 6 luni–3 ani.",
      classification: "Verificare penală",
      competenceConst: "Verifică sesizarea organelor de urmărire penală.",
      competenceApply: "Instanța penală",
      minLei: 0,
      maxLei: 0,
      halfIn15Days: false,
      minorRule: "Verifică regimul penal al minorilor.",
      complementary: "Verifică măsurile speciale.",
      retainsDoc: "Verifică separat.",
      pvDescTemplate: "",
      source: "Legea 143/2000 · art. 2 alin. (1)–(2) și art. 4 alin. (1)–(2)",
      isCrimeAlert: true
    },
    {
      id: "spec-arme-alert",
      title: "Regimul armelor și munițiilor (port fără drept / obiecte periculoase art. 372 CP)",
      cat: "altele",
      actId: "cp",
      relatedActs: ["l295"],
      branch: ["op", "igjr", "igpf"],
      defaultModel: "op",
      law: "Codul penal · arme și obiecte periculoase",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocument/317405",
      keywords: "arme munitii cutit spray 372 342 295/2004 saesp",
      isGuideNote: true,
      reviewNote: "Încadrare de verificat. Fără sancțiune automată.",
      classification: "Orientare",
      prevArt: "Verifică art. 342 și 372 Cod penal",
      sancArt: "Art. 342 alin. (1), (2), (4) ori art. 372 alin. (1)–(3), după caz",
      source: "Codul penal · arme și obiecte periculoase",
      legalSummary: "Identifică tipul armei, titularul și operațiunea. Verifică separat art. 342 și 372 Cod penal.",
      fieldGuide: "Descrie obiectul, operațiunea, documentele, locul și împrejurările. Nu echivala automat un obiect periculos cu o armă supusă autorizării.",
      halfIn15Days: false
    },
    {
      id: "anp-obiecte-interzise",
      title: "ANP · Introducerea ilicită de bunuri în locul de deținere",
      cat: "penal",
      actId: "l254",
      branch: ["anp"],
      defaultModel: "general",
      law: "Legea 254/2013",
      lawUrl: "https://legislatie.just.ro/Public/DetaliiDocumentAfis/150699",
      keywords: "anp penitenciar telefon obiecte interzise 254/2013",
      isGuideNote: true,
      reviewNote: "Încadrare de verificat. Fără sancțiune automată.",
      classification: "Orientare",
      prevArt: "Art. 185 alin. (1)–(3) sau art. 186 alin. (1)",
      sancArt: "Art. 185 alin. (1)–(3) · penal. Art. 186 alin. (1)–(3) · 100–500 lei și confiscare",
      source: "Legea 254/2013",
      legalSummary: "Pentru telefon, SIM, GPS, alcool și celelalte obiecte enumerate la art. 185 verifică scopul folosirii de către deținuți, calitatea autorului și tentativa. Alin. (1) prevede 6 luni–3 ani sau amendă. Pentru personalul indicat la alin. (2), limitele sunt 1–5 ani. Alin. (3) sancționează tentativa.",
      fieldGuide: "Identifică locul, bunul, destinația și modalitatea introducerii. Art. 186 include și bunuri permise introduse ilicit. Personalul locului de deținere constată și sancționează. Amendă 100–500 lei și confiscarea bunurilor.",
      halfIn15Days: false
    }
  ];

  /* ---------- Proceduri operative pe arme (100% offline, checklisturi) ---------- */
  var PROCEDURES = [
    {
      id: 'proc-igpf-doc', branch: ['igpf'], title: 'Control documente de călătorie (FEEL · LOOK · TILT)',
      ref: 'Codul Frontierelor Schengen · PRADO / EUVID',
      steps: [
        'FEEL (Simte): verifică textura hârtiei/policarbonatului, imprimarea în relief (intaglio), lipsa marginilor lipite/delaminate, fotografia integrată.',
        'LOOK (Privește): verifică fontul MRZ (OCR-B uniform), alinierea textului, cifrele de control MRZ (folosește decodorul offline din Hub Verificări!), termenul de valabilitate și corespondența fizionomiei.',
        'TILT (Înclină): verifică elementele optice variabile (OVI, holograme, kinegrame, MLI/CLI — imagine laser multiplă).',
        'Verifică data nașterii / calitatea de minor (condiții ieșire minori din România — Legea 248/2005 art. 30: acord ambii părinți / însoțitor).'
      ]
    },
    {
      id: 'proc-rut-alcool', branch: ['rutiera', 'op'], title: 'Procedură testare alcool & drugtest (Praguri legale)',
      ref: 'OUG 195/2002 art. 88, 102, 111 · Cod Penal art. 336–337',
      steps: [
        '0,00 mg/l: conducătorul își continuă deplasarea.',
        'Art. 88 alin. (5) și (5¹). La cel mult 0,10 mg/l se poate cere retestare după 15–20 de minute, cu reținerea rezultatului mai mic. La 0,11–0,40 mg/l inclusiv se poate cere recoltarea mostrelor biologice.',
        'Art. 38 alin. (3)–(4). Recoltarea este obligatorie inclusiv peste 0,40 mg/l în aer, la refuzul sau imposibilitatea testării, la indicarea substanțelor psihoactive și la rezultat pozitiv chiar până la 0,40 mg/l în accidente cu victime. Art. 336 alin. (1) CP privește peste 0,80 g/l în sânge. Nu deduce valoarea din sânge din testul de aer.',
        'Refuz / sustragere recoltare probe biologice: INFRACȚIUNE (art. 337 CP — închisoare 1–5 ani).'
      ]
    },
    {
      id: 'proc-op-legitimare', branch: ['op', 'igjr', 'igpf'], title: 'Legitimare și conducere la sediu (Legea 218/2002)',
      ref: 'Legea 218/2002 art. 34–43 · Legea 550/2004',
      steps: [
        'Declină-ți calitatea (grad, nume, unitate) și prezintă legitimația de serviciu dacă nu ești în uniformă (sau la cerere).',
        'Pentru Poliția Română, identifică situația exactă de la art. 34 alin. (1) lit. a)–h) din Legea 218/2002. Comunică verbal motivul conform alin. (2). Verifică identitatea potrivit alin. (3)–(7). Pentru alte structuri verifică legea proprie.',
        'Art. 36 alin. (1), (4), (4¹) și (5) din Legea 218/2002. Verifică temeiul conducerii la sediul poliției. Acționează de îndată, în maximum 8 ore de la inițierea deplasării. Numai dacă identitatea nu a putut fi stabilită se poate ajunge la maximum 12 ore de la același moment.',
        'Art. 40. Înregistrează PV cu motivele, măsurile, exercitarea drepturilor art. 38, controlul, constrângerea, urmele de violență la început și final, ora inițierii deplasării și ora finalizării. Verifică semnăturile, predarea copiei și consemnarea refuzurilor.'
      ]
    },
    {
      id: 'proc-op-opp', branch: ['op'], title: 'Ordin de Protecție Provizoriu (violență domestică)',
      ref: 'Legea 217/2003 (modificată) · MAI',
      steps: [
        'Evaluează riscul iminent completând Formularul de evaluare a riscului (anexa legală).',
        'Dacă rezultă risc iminent → emiți Ordin de Protecție Provizoriu (valabil 5 zile): evacuare temporară agresor, păstrare distanță minimă, interzicere contact, predare arme.',
        'Art. 32 alin. (2) și art. 34 din Legea 217/2003. Durata inițială este de 120 ore de la emitere. Înaintează ordinul cu formularul și probele în 24 ore de la emitere. Procurorul decide în 48 ore de la emitere. Verifică prelungirea de drept conform alin. (7).',
        'Transmiți OPP-ul parchetului în termen de 24 ore pentru confirmare.'
      ]
    },
    {
      id: 'proc-pv-nulitati', branch: ['all', 'igpf', 'rutiera', 'op', 'igjr', 'igsu', 'general'], title: 'Checklist anti-nulitate PV (OG 2/2001 art. 16–19)',
      ref: 'OG nr. 2/2001 art. 16, 17, 19, 25–28',
      steps: [
        'Art. 17. Verifică numele și prenumele agentului, identitatea persoanei fizice (nume, prenume și CNP dacă i-a fost atribuit) ori denumirea și sediul persoanei juridice, fapta, data comiterii și semnătura agentului. Lipsa uneia dintre aceste mențiuni atrage nulitatea, constatabilă și din oficiu.',
        'OBIECȚIUNI (art. 16 alin. 7): întreabă obligatoriu contravenientul dacă are obiecțiuni și consemnează-le exact („Nu are obiecțiuni” sau textul lui).',
        'Art. 19 alin. (1)–(4). Consemnează absența, refuzul sau imposibilitatea de a semna. Include datele din act și semnătura martorului, care nu poate fi alt agent constatator. Dacă lipsește martorul, motivează concret. Doar pentru refuz sau imposibilitate, înregistrarea audio-video a instituției permite consemnarea fără martor.',
        'Art. 25 alin. (1¹)–(1²). Refuzul primirii înregistrat audio-video de instituție în prezența persoanei înseamnă comunicare pe loc. În lipsă sau la refuz neînregistrat, comunică în cel mult două luni de la încheiere. Verifică separat prescripția executării de la aplicarea sancțiunii (art. 14) și procedura art. 27.',
        'MINOR (art. 11): sub 14 ani NU răspunde contravențional; între 14 și 18 ani limitele amenzii se reduc automat la JUMĂTATE!'
      ]
    },
    {
      id: 'proc-isu-control', branch: ['igsu'], title: 'Control prevenire PSI & constatare',
      ref: 'Legea 307/2006 · HG 537/2007 · HG 915/2015',
      steps: [
        'Verifică autorizația de securitate la incendiu (sau încadrarea în HG 571/2016) și scenariul de securitate la incendiu.',
        'Verifică gabaritul și deblocarea căilor de evacuare, iluminatul de siguranță, hidranții și verificarea periodică a stingătoarelor.',
        'Întocmește nota de control și, pentru abaterile constatate, procesul-verbal de contravenție cu datele corecte ale operatorului economic (CUI, J, reprezentant legal).'
      ]
    },
    {
      id: 'proc-anp-incident', branch: ['anp'], title: 'Descoperire obiecte interzise / incident în sector',
      ref: 'Legea 254/2013 · Regulament ANP',
      steps: [
        'Asigură perimetrul și izolează obiectul descoperit fără a altera eventuale urme.',
        'Raportează imediat șefului de tură / ofițerului de serviciu.',
        'Întocmește raportul de incident cu data, ora exactă, locul, martorii și inventarul obiectelor.',
        'Dacă fapta întrunește elementele art. 185 Legea 254/2013 (introducere ilicită telefoane/droguri/arme) → sesizare organe de cercetare penală.'
      ]
    }
  ];

  /* ---------- Hub Verificări Oficiale (SUMAL 2.0, Auto/RAR/AIDA, Frontieră/PRADO, Persoane, Firme/Justiție) ---------- */
  var VERIFIERS = [
    // 1. Silvic & Mediu (SUMAL 2.0!)
    { cat: '🌲 Silvic & Mediu (SUMAL 2.0)', icon: '🌲', name: 'Inspectorul Pădurii — SUMAL 2.0', url: 'https://inspectorulpadurii.ro/', desc: 'Verificare LIVE avize de transport lemn după nr. înmatriculare, cod unic aviz, APV, 3 fotografii și traseu GPS.' },
    { cat: '🌲 Silvic & Mediu (SUMAL 2.0)', icon: '🪵', name: 'Portal Oficial SUMAL 2.0 (MMAP)', url: 'https://mmediu.ro/domenii/paduri/sumal/', desc: 'Ministerul Mediului — informații, ghiduri și module SUMAL Control / Agent / Marcare.' },
    { cat: '🌲 Silvic & Mediu (SUMAL 2.0)', icon: '♻️', name: 'Garda Națională de Mediu', url: 'https://gnm.ro/', desc: 'Regimul deșeurilor (OUG 92/2021), transporturi deșeuri și sesizări de mediu.' },

    // 2. Auto, Rutier & Transport
    { cat: '🚗 Auto, Rutier & Transport', icon: '🔧', name: 'Verificare ITP (RAR — gratuit)', url: 'https://prog.rarom.ro/rarpol/rarpol.asp', desc: 'Registrul Auto Român — valabilitate ITP după serie CIV sau VIN.' },
    { cat: '🚗 Auto, Rutier & Transport', icon: '📋', name: 'RAR Auto-Pass & Istoric Vehicul', url: 'https://www.rarom.ro/', desc: 'Istoric oficial kilometraj ITP, reparații critice și rechemări producător (Legea 142/2023).' },
    { cat: '🚗 Auto, Rutier & Transport', icon: '🛡️', name: 'Verificare RCA (AIDA / BAAR)', url: 'https://www.aida.info.ro/polite-rca', desc: 'Verificare poliță RCA valabilă în România după nr. înmatriculare sau VIN.' },
    { cat: '🚗 Auto, Rutier & Transport', icon: '🛣️', name: 'Verificare Rovinietă (CNAIR TollRo)', url: 'https://portal.etoll.ro/verificare-rovinieta', desc: 'Portalul oficial CNAIR TollRo — valabilitate rovinietă / taxă pod.' },
    { cat: '🚗 Auto, Rutier & Transport', icon: '🚨', name: 'Autovehicule Furate (IGPR)', url: 'https://politiaromana.ro/ro/auto-furate', desc: 'Baza publică a Poliției Române — verificare autoturisme/vehicule semnalate furate.' },
    { cat: '🚗 Auto, Rutier & Transport', icon: '🪪', name: 'DGPCI / DRPCIV (Permise & Înmatriculări)', url: 'https://dgpci.mai.gov.ro/', desc: 'Verificare stare emitere permis, certificat de înmatriculare și disponibilitate numere.' },
    { cat: '🚗 Auto, Rutier & Transport', icon: '🚛', name: 'ARR (Licențe Transport & Operatori)', url: 'https://www.arr.ro/', desc: 'Autoritatea Rutieră Română — verificare licențe transport marfă/persoane, taxi, atestate.' },

    // 3. Frontieră, Documente & Specimene
    { cat: '🛂 Frontieră, Documente & Specimene', icon: '🚦', name: 'Trafic Online PTF (Poliția de Frontieră)', url: 'https://www.politiadefrontiera.ro/ro/traficonline/', desc: 'Timpi de așteptare LIVE în punctele de trecere a frontierei (autoturisme & camioane).' },
    { cat: '🛂 Frontieră, Documente & Specimene', icon: '🪪', name: 'Specimene Documente UE (PRADO)', url: 'https://www.consilium.europa.eu/prado/ro/search-by-document-country.html', desc: 'Registrul oficial al Consiliului UE — specimene CI, pașapoarte, permise de ședere.' },
    { cat: '🛂 Frontieră, Documente & Specimene', icon: '🇷🇴', name: 'Specimene Documente România (PRADO)', url: 'https://www.consilium.europa.eu/prado/ro/prado-documents/rou/index.html', desc: 'Toate modelele oficiale de pașapoarte, CI și CEI emise de România.' },
    { cat: '🛂 Frontieră, Documente & Specimene', icon: '🌍', name: 'EdisonTD (Specimene Globale)', url: 'https://www.edisontd.nl/', desc: 'Bază internațională de specimene documente de călătorie (elemente UV/OVI/MRZ).' },
    { cat: '🛂 Frontieră, Documente & Specimene', icon: '✅', name: 'PRADO — Verificare numere documente UE', url: 'https://www.consilium.europa.eu/prado/ro/check-document-numbers/check-document-numbers.pdf', desc: 'Portalurile naționale UE pentru verificare documente furate/pierdute/invalidate (EUVID).' },

    // 4. Persoane & Alerte Polițienești
    { cat: '🔍 Persoane & Alerte Polițienești', icon: '🔍', name: 'Persoane Urmărite (IGPR)', url: 'https://politiaromana.ro/ro/persoane-urmarite', desc: 'Registrul public de persoane urmărite național al Poliției Române.' },
    { cat: '🔍 Persoane & Alerte Polițienești', icon: '⚠️', name: 'Persoane Dispărute (IGPR)', url: 'https://politiaromana.ro/ro/persoane-disparute', desc: 'Semnalări persoane dispărute / minori dispăruți.' },
    { cat: '🔍 Persoane & Alerte Polițienești', icon: '🎯', name: 'Most Wanted (Poliția Română)', url: 'https://politiaromana.ro/ro/most-wanted', desc: 'Lista Most Wanted a Poliției Române.' },
    { cat: '🔍 Persoane & Alerte Polițienești', icon: '🌐', name: 'INTERPOL Red Notices', url: 'https://www.interpol.int/How-we-work/Notices/Red-Notices/View-Red-Notices', desc: 'Căutare publică mandate internaționale Interpol.' },
    { cat: '🔍 Persoane & Alerte Polițienești', icon: '🇪🇺', name: 'EUROPOL Europe’s Most Wanted', url: 'https://eumostwanted.eu/', desc: 'Lista oficială Europol cu persoane căutate la nivel european.' },

    // 5. Firme, Justiție & Plată Amenzi
    { cat: '⚖️ Firme, Justiție & Plată Amenzi', icon: '⚖️', name: 'Portal Legislativ Oficial (legislatie.just.ro)', url: 'https://legislatie.just.ro/', desc: 'Textul consolidat oficial al legilor României (Ministerul Justiției).' },
    { cat: '⚖️ Firme, Justiție & Plată Amenzi', icon: '🏛️', name: 'Portalul Instanțelor (portal.just.ro)', url: 'https://portal.just.ro/', desc: 'Verificare dosare, termene, plângeri contravenționale și instanțe competente.' },
    { cat: '⚖️ Firme, Justiție & Plată Amenzi', icon: '📚', name: 'ReJust — Jurisprudență Oficială CSM', url: 'https://www.rejust.ro/', desc: 'Hotărâri judecătorești anonimizate (practică judiciară pe plângeri PV, penal, silvic).' },
    { cat: '⚖️ Firme, Justiție & Plată Amenzi', icon: '🏢', name: 'Verificare Firmă / CUI (ANAF)', url: 'https://www.anaf.ro/RegistruTVA/', desc: 'Verificare CUI, denumire, sediu social și stare activă/inactivă persoană juridică.' },
    { cat: '⚖️ Firme, Justiție & Plată Amenzi', icon: '📑', name: 'ONRC / Portal Recom (Registrul Comerțului)', url: 'https://portal.onrc.ro/', desc: 'Verificare firmă, nr. Registrul Comerțului (J), administratori și puncte de lucru.' },
    { cat: '⚖️ Firme, Justiție & Plată Amenzi', icon: '💳', name: 'Ghișeul.ro — Plată Amenzi Online', url: 'https://www.ghiseul.ro/', desc: 'Platforma națională oficială pentru achitarea amenzilor (inclusiv ½ din minim în 15 zile).' }
  ];

  return {
    UPDATED_AT: UPDATED_AT,
    POINT_VALUE_DEFAULT: POINT_VALUE_DEFAULT,
    BRANCHES: BRANCHES,
    PV_MODELS: PV_MODELS,
    OFFENSES: OFFENSES,
    PROCEDURES: PROCEDURES,
    VERIFIERS: VERIFIERS
  };
});
