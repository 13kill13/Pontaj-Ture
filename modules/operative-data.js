/* Pontaj Ture — Baza de date operativă 100% OFFLINE:
   Structuri de lucru PV pe arme (niciun formular nu este oficial până la verificarea facsimilului curent), catalog fapte contravenționale
   cu detalii complete (competență, cuantum, minor, măsuri complementare, sursă oficială),
   proceduri operative pe arme și hub de verificări oficiale.
   NOTĂ: Informații orientative (actualizat decembrie 2026). Nu înlocuiesc actele oficiale din Monitorul Oficial. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OperativeData = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var UPDATED_AT = '2026-12-11';
  var POINT_VALUE_DEFAULT = 216.25; // 5% din salariul minim brut 4.325 lei (HG 146/2026 / OUG 195/2002 art. 98)

  var BRANCHES = [
    { id: 'all',     icon: '⚖️', name: 'Toate armele' },
    { id: 'igpf',    icon: '🛂', name: 'Poliția de Frontieră (IGPF)' },
    { id: 'rutiera', icon: '🚔', name: 'Poliția Rutieră (IGPR)' },
    { id: 'op',      icon: '🛡️', name: 'Ordine Publică (IGPR)' },
    { id: 'igjr',    icon: '⚔️', name: 'Jandarmerie Română (IGJR)' },
    { id: 'igsu',    icon: '🚒', name: 'ISU / Pompieri (IGSU)' },
    { id: 'anp',     icon: '🔒', name: 'ANP / Penitenciare' },
    { id: 'general', icon: '🏛️', name: 'General / alte autorități' }
  ];

  /* ---------- Modele de lucru PV pe arme; statutul oficial este separat și verificat explicit ---------- */
  var PV_MODELS = {
    igpf: {
      id: 'igpf',
      formVerifiedCurrent: false,
      formStatus: 'Fișierul „PV Contraventie.pdf” din arhiva proiectului este o scanare istorică și nu este confirmat ca formular oficial în vigoare. Consultă paginile oficiale IGPF pentru formularele și procedura curentă; tipărirea ca formular oficial rămâne blocată.',
      formSourceUrl: 'https://www.politiadefrontiera.ro/ro/main/pg-formulare-249.html',
      formSourceLabel: 'Poliția de Frontieră — Formulare publice oficiale',
      extraSourceUrls: [
        { url: 'https://www.politiadefrontiera.ro/ro/main/pg-formular-pentru-transmiterea-dovezii-de-achitare-a-amenzii-aplicate-de-catre-politia-de-frontiera-256.html', label: 'Poliția de Frontieră — Transmitere dovadă achitare amendă' }
      ],
      name: '🛂 Poliția de Frontieră (IGPF) — model orientativ (scanare istorică neconfirmată)',
      distinctNote: 'Include rubricile orientative IGPF: părinți, reședință/punct de lucru, cetățenie/naționalitate, traducător, confiscare, despăgubiri civile. Termenul general de plată a ½ din minim este 15 zile de la înmânare/comunicare (OG 2/2001 art. 28); dovada plății se poate transmite și prin formularul oficial IGPF.',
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
      exemplars: null,
      handoverAgent: [
        'Exemplarul original semnat de agent, contravenient (sau martor asistent / dovadă audio-video art. 19 alin. 4) — rămâne la unitate pentru evidență și executare.',
        'Dovada de înmânare/comunicare (sau comunicare în cel mult 2 luni prin poștă/afișare — OG 2/2001 art. 25–27).',
        'Dacă s-au confiscat bunuri: proces-verbal distinct de ridicare/confiscare și predare conform procedurii interne.'
      ],
      handoverOffender: [
        'Copia Procesului-Verbal destinată contravenientului.',
        'Înștiințarea de plată cu suma, contul oficial verificat și termenul de plată (15 zile de la înmânare/comunicare pentru ½ din minimul legal, OG 2/2001 art. 28; dovada se poate transmite și prin portalul IGPF).',
        'Copia procesului-verbal de confiscare (dacă s-au ridicat/confiscat bunuri).'
      ]
    },
    rutiera: {
      id: 'rutiera',
      formVerifiedCurrent: false,
      formStatus: 'Ordinul MAI nr. 125/2018 separă expres Anexa nr. 1 (constatare directă sau cu mijloace tehnice) de Anexa nr. 2 (constatare exclusiv cu mijloace tehnice). Nu există încă un facsimil oficial primar verificat grafic 1:1; tipărirea oficială rămâne blocată.',
      formSourceUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/207918',
      formSourceLabel: 'Portalul Legislativ — Ordinul MAI nr. 125/2018 (Anexa nr. 1 și Anexa nr. 2)',
      name: '🚔 Poliția Rutieră — Ordin MAI 125/2018 (Anexa 1 & Anexa 2 · ciornă)',
      distinctNote: 'Separă explicit Anexa nr. 1 (constatare directă / cu mijloace tehnice) de Anexa nr. 2 (constatare exclusiv cu mijloace tehnice, fără rubrici de prezență/semnare pe loc, dar cu date înregistrare tehnică și confirmare conducător art. 39 OUG 195/2002). Include date RCA/asigurător, CIF nerezident și tabel sancțiuni.',
      annexes: {
        anexa1: {
          id: 'anexa1',
          label: 'Anexa nr. 1 — Constatare directă sau cu mijloace tehnice',
          shortLabel: 'Anexa 1 (directă / mijloace tehnice)',
          note: 'Se utilizează când agentul constată direct fapta (cu sau fără mijloc tehnic omologat) în prezența sau absența conducătorului auto.'
        },
        anexa2: {
          id: 'anexa2',
          label: 'Anexa nr. 2 — Constatare exclusiv cu mijloace tehnice',
          shortLabel: 'Anexa 2 (exclusiv mijloace tehnice)',
          note: 'Structură distinctă pentru fapte constatate exclusiv cu mijloace tehnice certificate/omologate: cuprinde referința înregistrării tehnice, datele de confirmare a identității conducătorului (art. 39 OUG 195/2002) și omite rubricile de prezență/semnare pe loc sau chitanță pe loc.'
        }
      },
      headerTop: 'ROMÂNIA\nMINISTERUL AFACERILOR INTERNE\nINSPECTORATUL GENERAL AL POLIȚIEI ROMÂNE · DIRECȚIA RUTIERĂ',
      title: 'PROCES-VERBAL DE CONSTATARE A CONTRAVENȚIEI (ORDIN MAI 125/2018)',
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
      exemplars: null,
      handoverAgent: [
        'Originalul PV semnat — rămâne la serviciul rutier pentru implementare în evidență.',
        'Dovada de înmânare semnată (Anexa 1) sau confirmarea de comunicare în max. 2 luni (Anexa 1 / Anexa 2).',
        'Documentele reținute (permis / certificat înmatriculare / plăcuțe, în situațiile Anexei 1) — se predau serviciului rutier cu evidența dovezii înlocuitoare.'
      ],
      handoverOffender: [
        'Copia procesului-verbal + înștiințarea de plată (½ din minim în 15 zile de la înmânare/comunicare — ghișeul.ro / Trezorerie).',
        'Dovada înlocuitoare (CU drept de circulație 15 zile sau FĂRĂ drept de circulație, după caz), exclusiv când s-au reținut documente pe loc (Anexa 1).'
      ]
    },
    silvic: {
      id: 'silvic',
      formVerifiedCurrent: false,
      formStatus: 'Structura textuală este verificată în Legea nr. 171/2010 (formă consolidată valabilă din 12.01.2025, ID 293248): Anexa nr. 1 (PV principal — 3 exemplare, art. 42 alin. 1), Anexa nr. 2 (Înștiințare de plată distinctă) și Anexa nr. 3 (PV reținere/custodie/confiscare — 4 exemplare). Facsimilele grafice oficiale nu sunt încă verificate 1:1; tipărirea oficială rămâne blocată.',
      formSourceUrl: 'https://legislatie.just.ro/Public/DetaliiDocumentAfis/293248',
      formSourceLabel: 'Portalul Legislativ — Legea nr. 171/2010 (formă consolidată, Anexele 1–5)',
      name: '🌲 Silvic — Legea 171/2010 Anexele 1, 2 & 3 (facsimil grafic neintegrat)',
      distinctNote: 'Anexa nr. 1 este PV-ul principal (3 exemplare, FĂRĂ tabel de inventar inline). Înștiințarea de plată este formular distinct (Anexa nr. 2, cu conturi separate pentru amendă și despăgubiri), iar reținerea/custodia/confiscarea bunurilor (6.1 vs 6.2, termen probare max. 3 zile) se întocmește separat în Anexa nr. 3 (4 exemplare).',
      relatedForms: [
        { annex: 2, title: 'Anexa nr. 2 — Înștiințare de plată', copies: null, relation: 'Formular distinct: identificare debitor PF/PJ, amendă + cont amendă, despăgubiri + cont distinct despăgubiri (fără precompletare generică), martor și semnături.' },
        { annex: 3, title: 'Anexa nr. 3 — PV de reținere / dare în custodie / confiscare', copies: 4, relation: 'Formular distinct în 4 exemplare: persoana de la care se rețin bunurile, proprietarul, custodele, locul depozitării, bunuri 6.1 / 6.2 și termen de probare de cel mult 3 zile calendaristice.' },
        { annex: 4, title: 'Anexa nr. 4 — Document de control', copies: null, relation: 'Act de constatare/control silvic prevăzut de lege.' },
        { annex: 5, title: 'Anexa nr. 5 — Calculul punctelor de penalizare', copies: null, relation: 'Fișă separată pentru punctele de penalizare ale operatorilor economici.' }
      ],
      headerTop: 'ANTET — denumirea și adresa instituției din care face parte agentul constatator',
      title: 'PROCES-VERBAL DE CONSTATARE ȘI SANCȚIONARE A CONTRAVENȚIILOR SILVICE',
      defaultSeries: 'CCS',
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
        'Anexa nr. 1 — Exemplarul nr. 1 rămâne la instituția agentului; în caz de neplată se transmite organului fiscal competent (Legea 171/2010 art. 42 alin. 1).',
        'Anexa nr. 1 — Exemplarul nr. 3 rămâne la instituția din care face parte agentul constatator (art. 42 alin. 1).',
        'Anexa nr. 2 (Înștiințare de plată) este document separat, comunicat împreună cu PV când se aplică amendă sau se stabilesc despăgubiri.',
        'Anexa nr. 3 (Reținere / custodie / confiscare — 4 exemplare) se întocmește separat ori de câte ori se rețin, dau în custodie ori confiscă bunuri (categorii 6.1 și 6.2).'
      ],
      handoverOffender: [
        'Anexa nr. 1 — Exemplarul nr. 2 al PV silvic (Legea 171/2010 art. 42 alin. 1).',
        'Anexa nr. 2 — Înștiințarea de plată separată (cu sumele și conturile distincte pentru amendă și, după caz, despăgubiri).',
        'Anexa nr. 3 — Exemplarul destinat persoanei de la care s-au reținut bunurile / proprietarului (dacă se dispune reținere/custodie/confiscare; termen de probare max. 3 zile calendaristice).'
      ]
    },
    op: {
      id: 'op',
      formVerifiedCurrent: false,
      formStatus: 'Nu a fost identificat și verificat un formular oficial curent, unic, aplicabil acestei structuri și situații.',
      name: '🛡️ Ordine Publică — machetă orientativă (neoficială)',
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
      exemplars: null,
      handoverAgent: [
        'Exemplarul original semnat — rămâne la unitatea de poliție.',
        'Dovada de înmânare semnată (sau confirmare comunicare poștală / afișare în max. 2 luni).',
        'Exemplarul de arhivă / evidență la unitate.'
      ],
      handoverOffender: [
        'Copia procesului-verbal destinată contravenientului.',
        'Înștiințarea de plată (termen general 15 zile pentru ½ din minimul legal, OG 2/2001 art. 28).'
      ]
    },
    igjr: {
      id: 'igjr',
      formVerifiedCurrent: false,
      formStatus: 'Facsimilul formularului oficial curent nu este verificat 1:1; tipărirea oficială rămâne blocată. Pentru contravențiile din Legea nr. 4/2008 (formă consolidată ID 311788) se aplică termenul special de 48 de ore pentru plata a jumătate din minimul amenzii.',
      formSourceUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/311788',
      formSourceLabel: 'Portalul Legislativ — Legea nr. 4/2008 (formă consolidată)',
      specialPaymentDeadlineHours: 48,
      specialPaymentLaw: 'Legea 4/2008',
      name: '⚔️ Jandarmerie (IGJR) — Legea 4/2008 (termen special 48h · ciornă)',
      distinctNote: 'Include rubrici Jandarmerie: detașament/misiune, manifestare/competiție sportivă și sancțiune complementară interdicție acces stadioane (Legea 4/2008). ATENȚIE: pentru contravențiile din Legea nr. 4/2008 termenul special de plată a ½ din minim este 48 de ore (nu 15 zile)!',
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
      exemplars: null,
      handoverAgent: [
        'Exemplarul original semnat — rămâne la unitatea de jandarmi.',
        'Dovada de înmânare semnată de contravenient (sau comunicare în max. 2 luni).',
        'Evidența interdicției de acces la competiții sportive (când se aplică Legea 4/2008).'
      ],
      handoverOffender: [
        'Copia PV + Înștiințarea de plată: ⚠️ termen special 48 de ore pentru ½ din minim la contravențiile din Legea nr. 4/2008 (respectiv 15 zile pentru alte acte normative supuse regulii generale OG 2/2001).'
      ]
    },
    igsu: {
      id: 'igsu',
      formVerifiedCurrent: false,
      formStatus: 'Paginile oficiale IGSU publică formulare tipizate și informații privind Legea prevenirii, dar nu a fost identificat un facsimil public actual al PV-ului contravențional; tipărirea oficială rămâne blocată.',
      formSourceUrl: 'https://isucv.igsu.ro/formularetipizate',
      formSourceLabel: 'IGSU — Formulare tipizate oficiale',
      extraSourceUrls: [
        { url: 'https://isudj.igsu.ro/avizare-autorizare/legea-prevenirii-32', label: 'IGSU — Legea prevenirii (plan de remediere)' }
      ],
      name: '🚒 ISU / IGSU — control P.S.I. (facsimil public neidentificat)',
      distinctNote: 'Include rubrici Control P.S.I.: obiectiv controlat, destinație/categorie construcție, deficiențe P.S.I. constatate, termen de remediere (inclusiv Legea prevenirii, unde este aplicabilă) și măsura opririi funcționării.',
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
      exemplars: null,
      handoverAgent: [
        'Originalul semnat — rămâne la Inspecția de Prevenire / ISU.',
        'Dovada de primire semnată de reprezentantul legal / contravenient.',
        'Nota de control / planul de remediere (dacă sunt aplicabile).'
      ],
      handoverOffender: [
        'Copia PV + Înștiințarea de plată (½ din minim în 15 zile, dacă actul normativ nu prevede altfel) și, după caz, planul de remediere.'
      ]
    },
    general: {
      id: 'general',
      formVerifiedCurrent: false,
      formStatus: 'Nu există un formular general universal; modelul diferă în funcție de autoritatea competentă și actul special.',
      name: '🏛️ General — machetă orientativă (neoficială)',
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
      exemplars: null,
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
  var OFFENSES = [
    // === POLIȚIA DE FRONTIERĂ (IGPF) ===
    {
      id: 'igpf-zona-frontiera', branch: ['igpf'], defaultModel: 'igpf',
      law: 'OUG 105/2001', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/29713',
      prevArt: 'art. 75 lit. a)', sancArt: 'art. 76 lit. a)',
      title: 'Acces / circulație neautorizată în fâșia de protecție sau zona de frontieră',
      classification: 'Contravenție',
      competenceConst: 'Polițiștii de frontieră (IGPF)',
      competenceApply: 'Polițiștii de frontieră (agentul constatator)',
      minLei: 100, maxLei: 1000, halfIn15Days: true,
      minorRule: 'Sub 14 ani nu răspunde contravențional. 14–18 ani: limitele amenzii se reduc la jumătate (50–500 lei, OG 2/2001 art. 11).',
      complementary: 'Îndepărtarea din zona de frontieră; verificarea scopului prezenței și a documentelor.',
      retainsDoc: 'Nu (doar legitimare și verificare în bazele de date).',
      pvDescTemplate: 'A pătruns și a circulat în fâșia de protecție a frontierei de stat (zona SPF ___), fără a deține aprobarea/avizul șefului sectorului poliției de frontieră.',
      source: 'OUG nr. 105/2001 privind frontiera de stat a României (legislatie.just.ro)',
      keywords: 'frontiera fasie protectie acces neautorizat igpf 105/2001 zona'
    },
    {
      id: 'igpf-pescuit-frontiera', branch: ['igpf'], defaultModel: 'igpf',
      law: 'OUG 105/2001', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/29713',
      prevArt: 'art. 75 lit. b)', sancArt: 'art. 76 lit. a)',
      title: 'Pescuit, vânătoare sau activități în apele de frontieră fără aviz SPF',
      classification: 'Contravenție',
      competenceConst: 'Polițiștii de frontieră (IGPF)',
      competenceApply: 'Polițiștii de frontieră',
      minLei: 100, maxLei: 1000, halfIn15Days: true,
      minorRule: '14–18 ani: limitele se reduc la jumătate (50–500 lei).',
      complementary: 'Verificare permis pescuit / unelte interzise (dacă sunt unelte comerciale interzise → verificare infracțiune OUG 23/2008 / Legea 176/2024).',
      retainsDoc: 'Nu (eventual confiscare unelte doar dacă actul special prevede expres).',
      pvDescTemplate: 'A desfășurat activități de pescuit sportiv/recreativ în apele de frontieră (km flv. ___ / malul ___), fără a deține avizul șefului S.P.F. competent.',
      source: 'OUG nr. 105/2001 art. 40, 75–76',
      keywords: 'pescuit vanatoare ape frontiera aviz spf dunare prut tisa igpf'
    },
    {
      id: 'igpf-refuz-legitimare', branch: ['igpf'], defaultModel: 'igpf',
      law: 'OUG 105/2001', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/29713',
      prevArt: 'art. 75 lit. f)', sancArt: 'art. 76 lit. a)',
      title: 'Refuzul prezentării documentelor de identitate/trecere a frontierei în zona de frontieră',
      classification: 'Contravenție',
      competenceConst: 'Polițiștii de frontieră',
      competenceApply: 'Polițiștii de frontieră',
      minLei: 100, maxLei: 1000, halfIn15Days: true,
      minorRule: '14–18 ani: limitele la jumătate (50–500 lei).',
      complementary: 'Conducere la sediul S.P.F. pentru stabilirea identității conform OUG 104/2001.',
      retainsDoc: 'Nu.',
      pvDescTemplate: 'Aflat în zona de competență a Poliției de Frontieră (locul ___), la solicitarea legitimă a patrului de frontieră, a refuzat să prezinte documentele de identitate / să dea relații privind identitatea sa.',
      source: 'OUG nr. 105/2001 & OUG nr. 104/2001',
      keywords: 'refuz legitimare documente frontiera identitate igpf'
    },
    {
      id: 'igpf-sedere-ilegala', branch: ['igpf'], defaultModel: 'igpf',
      law: 'OUG 194/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/40872',
      prevArt: 'art. 134 pct. 1', sancArt: 'art. 135 lit. a)',
      title: 'Depășirea termenului legal de ședere pe teritoriul României (cetățeni terți)',
      classification: 'Contravenție',
      competenceConst: 'Polițiștii de frontieră (IGPF) și polițiștii IGI',
      competenceApply: 'Agentul constatator IGPF / IGI',
      minLei: 400, maxLei: 700, halfIn15Days: true,
      minorRule: '14–18 ani: limitele la jumătate (200–350 lei).',
      complementary: 'Notificare IGI / verificare emitere decizie de returnare și interdicție de intrare (art. 83 / art. 106 OUG 194/2002). Asigurare interpret dacă nu vorbește româna!',
      retainsDoc: 'Verificare pașaport / ștampile intrare / calcul zile Schengen (90/180 zile).',
      pvDescTemplate: 'Cetățeanul străin ___ a depășit termenul legal de ședere pe teritoriul României / spațiul Schengen cu ___ zile (intrat la data de ___ prin P.T.F. ___).',
      source: 'OUG nr. 194/2002 privind regimul străinilor în România',
      keywords: 'straini sedere ilegala depasire 90 zile schengen viza igpf igi 194/2002'
    },
    {
      id: 'igpf-trecere-frauduloasa-alert', branch: ['igpf'], defaultModel: 'igpf',
      law: 'Codul Penal (Legea 286/2009)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/109855',
      prevArt: 'art. 262 Cod Penal', sancArt: 'Închisoare 6 luni – 3 ani sau amendă penală',
      title: 'ALERTĂ INFRACȚIUNE: Trecerea frauduloasă a frontierei de stat',
      classification: 'Infracțiune (NU se face PV contravențional!)',
      competenceConst: 'Organele de cercetare penală ale Poliției de Frontieră (sub coordonarea parchetului)',
      competenceApply: 'Parchet / Instanță penală',
      minLei: 0, maxLei: 0, halfIn15Days: false, isCrimeAlert: true,
      minorRule: 'Răspundere penală de la 14 ani (cu discernământ dovedit între 14–16 ani, art. 113 CP).',
      complementary: 'Întocmire proces-verbal de constatare a infracțiunii flagrante, sesizare din oficiu, informare parchet, asigurare interpret, amprentare Eurodac (dacă solicită azil — art. 262 alin. 3).',
      retainsDoc: 'Reținere documente suspecte de fals (art. 320–323 CP) pe bază de PV ridicare.',
      pvDescTemplate: '',
      source: 'Codul Penal art. 262 & art. 263 (Traficul de migranți)',
      keywords: 'trecere frauduloasa frontiera infractiune 262 migranti azil igpf'
    },

    // === POLIȚIA RUTIERĂ (OUG 195/2002 & Legea 132/2017) ===
    {
      id: 'rut-centura', branch: ['rutiera', 'op', 'igpf'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/74028',
      prevArt: 'art. 36 alin. (1)', sancArt: 'art. 99 alin. (1) pct. 9',
      title: 'Nepurtarea centurii de siguranță',
      classification: 'Contravenție · Clasa I (2–3 puncte-amendă)',
      competenceConst: 'Polițiștii rutieri (și polițiștii de frontieră în PTF / zona de competență conform legii)',
      competenceApply: 'Agentul constatator',
      pointsMin: 2, pointsMax: 3, penalPoints: 2, halfIn15Days: true,
      minorRule: '14–18 ani: limitele amenzii se reduc la jumătate.',
      complementary: '2 puncte de penalizare (art. 108 alin. 1 lit. a pct. 3).',
      retainsDoc: 'Nu.',
      pvDescTemplate: 'A condus autoturismul marca ___ cu nr. de înmatriculare ___ pe str./DN ___, fără a purta centura de siguranță în timpul deplasării.',
      source: 'OUG nr. 195/2002 (Codul Rutier) & HG 1391/2006',
      keywords: 'centura siguranta rutiera 195/2002 clasa 1'
    },
    {
      id: 'rut-telefon', branch: ['rutiera', 'op'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/74028',
      prevArt: 'art. 36 alin. (3)', sancArt: 'art. 101 alin. (1) pct. 18 / art. 100 alin. (3) lit. h)',
      title: 'Folosirea telefonului mobil fără dispozitiv „mâini libere” în mers',
      classification: 'Contravenție · Clasa III (6–8 puncte-amendă)',
      competenceConst: 'Polițiștii rutieri',
      competenceApply: 'Polițiștii rutieri',
      pointsMin: 6, pointsMax: 8, penalPoints: 4, halfIn15Days: true,
      minorRule: '14–18 ani: limitele la jumătate.',
      complementary: '4 puncte penalizare. ATENȚIE: dacă în același timp încalcă o altă regulă de circulație → suspendarea permisului 30 de zile (art. 100 alin. 3 lit. h)!',
      retainsDoc: 'Nu (sau reținere permis 30 zile cu dovadă 15 zile dacă e în concurs cu altă abatere rutieră).',
      pvDescTemplate: 'A condus autoturismul cu nr. ___ pe str./DN ___, ținând în mână și folosind telefonul mobil în timpul mersului fără dispozitiv de tip „mâini libere”.',
      source: 'OUG nr. 195/2002 art. 36 alin. (3), art. 101',
      keywords: 'telefon mobil maini libere handsfree rutiera 195'
    },
    {
      id: 'rut-viteza-10-20', branch: ['rutiera'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/74028',
      prevArt: 'art. 49 / art. 121 RA', sancArt: 'art. 99 alin. (2) + art. 108 alin. (1) lit. a) pct. 4',
      title: 'Depășire viteză cu 10–20 km/h peste limita legală',
      classification: 'Contravenție · Clasa I (2–3 puncte-amendă)',
      competenceConst: 'Polițiștii rutieri (cu mijloc tehnic omologat și verificat metrologic)',
      competenceApply: 'Polițiștii rutieri',
      pointsMin: 2, pointsMax: 3, penalPoints: 2, halfIn15Days: true,
      minorRule: '14–18 ani: limitele la jumătate.',
      complementary: '2 puncte de penalizare. Menționează seria aparatului radar și viteza înregistrată!',
      retainsDoc: 'Nu.',
      pvDescTemplate: 'A condus autoturismul cu nr. ___ pe ___, cu viteza de ___ km/h pe un sector de drum cu limita maximă admisă de ___ km/h (depășire cu ___ km/h), înregistrat cu aparatul radar seria ___.',
      source: 'OUG nr. 195/2002 art. 99, 108',
      keywords: 'viteza radar 10 20 km/h rutiera'
    },
    {
      id: 'rut-viteza-21-30', branch: ['rutiera'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/74028',
      prevArt: 'art. 49 / art. 121 RA', sancArt: 'art. 100 alin. (2) + art. 108 alin. (1) lit. b) pct. 2',
      title: 'Depășire viteză cu 21–30 km/h peste limita legală',
      classification: 'Contravenție · Clasa II (4–5 puncte-amendă)',
      competenceConst: 'Polițiștii rutieri',
      competenceApply: 'Polițiștii rutieri',
      pointsMin: 4, pointsMax: 5, penalPoints: 3, halfIn15Days: true,
      minorRule: '14–18 ani: limitele la jumătate.',
      complementary: '3 puncte de penalizare.',
      retainsDoc: 'Nu.',
      pvDescTemplate: 'A condus autoturismul cu nr. ___ pe ___, cu viteza de ___ km/h (limita ___ km/h, depășire cu ___ km/h), înregistrat cu aparatul radar seria ___.',
      source: 'OUG nr. 195/2002 art. 100, 108',
      keywords: 'viteza radar 21 30 km/h rutiera'
    },
    {
      id: 'rut-viteza-31-40', branch: ['rutiera'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/74028',
      prevArt: 'art. 49 / art. 121 RA', sancArt: 'art. 101 alin. (2) + art. 108 alin. (1) lit. c) pct. 3',
      title: 'Depășire viteză cu 31–40 km/h peste limita legală',
      classification: 'Contravenție · Clasa III (6–8 puncte-amendă)',
      competenceConst: 'Polițiștii rutieri',
      competenceApply: 'Polițiștii rutieri',
      pointsMin: 6, pointsMax: 8, penalPoints: 4, halfIn15Days: true,
      minorRule: '14–18 ani: limitele la jumătate.',
      complementary: '4 puncte de penalizare.',
      retainsDoc: 'Nu.',
      pvDescTemplate: 'A condus autoturismul cu nr. ___ pe ___, cu viteza de ___ km/h (limita ___ km/h, depășire cu ___ km/h), înregistrat cu aparatul radar seria ___.',
      source: 'OUG nr. 195/2002 art. 101, 108',
      keywords: 'viteza radar 31 40 km/h rutiera'
    },
    {
      id: 'rut-viteza-peste-50', branch: ['rutiera'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/74028',
      prevArt: 'art. 49 / art. 121 RA', sancArt: 'art. 102 alin. (3) lit. e)',
      title: 'Depășire viteză cu peste 50 km/h (sau peste 70 km/h → 120 zile)',
      classification: 'Contravenție · Clasa IV (9–20 puncte-amendă) + SUSPENDARE PERMIS',
      competenceConst: 'Polițiștii rutieri',
      competenceApply: 'Polițiștii rutieri',
      pointsMin: 9, pointsMax: 20, penalPoints: 0, halfIn15Days: true,
      minorRule: '14–18 ani: limitele amenzii la jumătate.',
      complementary: 'Suspendarea exercitării dreptului de a conduce pentru 90 de zile (>50 km/h) sau 120 de zile (>70 km/h, art. 102 alin. 4).',
      retainsDoc: 'DA — Reținere permis de conducere.',
      dovada: 'Dovadă înlocuitoare CU drept de circulație 15 zile (art. 111 alin. 4).',
      pvDescTemplate: 'A condus autoturismul cu nr. ___ pe ___, cu viteza de ___ km/h pe un sector cu limita de ___ km/h (depășire cu ___ km/h), măsurat cu aparatul radar seria ___.',
      source: 'OUG nr. 195/2002 art. 102 alin. (3) lit. e) și alin. (4)',
      keywords: 'viteza peste 50 70 suspendare permis 90 120 zile radar rutiera'
    },
    {
      id: 'rut-rosu', branch: ['rutiera'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/74028',
      prevArt: 'art. 52 / art. 83 RA', sancArt: 'art. 100 alin. (3) lit. d)',
      title: 'Nerespectarea semnificației culorii roșii a semaforului',
      classification: 'Contravenție · Clasa II (4–5 puncte-amendă) + SUSPENDARE 30 ZILE',
      competenceConst: 'Polițiștii rutieri',
      competenceApply: 'Polițiștii rutieri',
      pointsMin: 4, pointsMax: 5, penalPoints: 0, halfIn15Days: true,
      minorRule: '14–18 ani: limitele amenzii la jumătate.',
      complementary: 'Suspendarea exercitării dreptului de a conduce pentru 30 de zile (60 de zile dacă a produs accident cu pagube materiale).',
      retainsDoc: 'DA — Reținere permis de conducere.',
      dovada: 'Dovadă înlocuitoare CU drept de circulație 15 zile.',
      pvDescTemplate: 'A condus autoturismul cu nr. ___ pe str. ___, iar la intersecția cu str. ___ nu a respectat semnificația culorii roșii a semaforului electric, continuându-și deplasarea.',
      source: 'OUG nr. 195/2002 art. 100 alin. (3) lit. d)',
      keywords: 'semafor rosu trecere suspendare permis 30 zile rutiera'
    },
    {
      id: 'rut-prioritate', branch: ['rutiera'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/74028',
      prevArt: 'art. 57 / art. 135 RA', sancArt: 'art. 101 alin. (3) lit. e) / lit. f)',
      title: 'Neacordarea priorității de trecere pietonilor sau vehiculelor',
      classification: 'Contravenție · Clasa III (6–8 puncte-amendă) + SUSPENDARE 60 ZILE',
      competenceConst: 'Polițiștii rutieri',
      competenceApply: 'Polițiștii rutieri',
      pointsMin: 6, pointsMax: 8, penalPoints: 0, halfIn15Days: true,
      minorRule: '14–18 ani: limitele amenzii la jumătate.',
      complementary: 'Suspendarea exercitării dreptului de a conduce pentru 60 de zile (90 de zile dacă s-a produs accident cu pagube materiale).',
      retainsDoc: 'DA — Reținere permis de conducere.',
      dovada: 'Dovadă înlocuitoare CU drept de circulație 15 zile.',
      pvDescTemplate: 'A condus autoturismul cu nr. ___ pe str. ___ și nu a acordat prioritate de trecere pietonilor angajați regulamentar în traversare pe trecerea marcată și semnalizată / vehiculelor care aveau acest drept.',
      source: 'OUG nr. 195/2002 art. 101 alin. (3)',
      keywords: 'prioritate pietoni trecere vehicule suspendare 60 zile rutiera'
    },
    {
      id: 'rut-alcool-contraventie', branch: ['rutiera'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/74028',
      prevArt: 'art. 102 alin. (3) lit. a)', sancArt: 'art. 102 alin. (3) lit. a)',
      title: 'Conducere sub influența alcoolului (0,01 – 0,40 mg/l alcool pur în aerul expirat)',
      classification: 'Contravenție · Clasa IV (9–20 puncte) + SUSPENDARE 90 ZILE (⚠️ >0,40 = INFRACȚIUNE!)',
      competenceConst: 'Polițiștii rutieri (cu etilotest/etilometru verificat metrologic)',
      competenceApply: 'Polițiștii rutieri',
      pointsMin: 9, pointsMax: 20, penalPoints: 0, halfIn15Days: true,
      minorRule: '14–18 ani: limitele amenzii la jumătate.',
      complementary: 'Suspendarea permisului 90 de zile. ⚠️ PESTE 0,40 mg/l în aerul expirat (sau refuz recoltare) = INFRACȚIUNE (Cod Penal art. 336 / 337) — recoltare obligatorie probe biologice! Contravenientul poate solicita recoltare probe biologice chiar și sub 0,40 mg/l (art. 88 alin. 3).',
      retainsDoc: 'DA — Reținere permis de conducere.',
      dovada: '⚠️ Dovadă înlocuitoare FĂRĂ drept de circulație (art. 111 alin. 3)!',
      pvDescTemplate: 'A condus autoturismul cu nr. ___ pe ___, aflându-se sub influența băuturilor alcoolice; testat cu aparatul etilotest marca ___ seria ___ la ora ___, rezultatul a fost ___ mg/l alcool pur în aerul expirat (bon nr. ___).',
      source: 'OUG nr. 195/2002 art. 88, art. 102 alin. (3) lit. a), art. 111',
      keywords: 'alcool etilotest 0.40 mg/l bautura permis fara drept circulatie rutiera'
    },
    {
      id: 'rut-lipsa-itp', branch: ['rutiera', 'igpf'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/74028',
      prevArt: 'art. 10 alin. (1)', sancArt: 'art. 102 alin. (1) pct. 1',
      title: 'Conducerea unui vehicul cu ITP expirat / lipsă ITP valabil',
      classification: 'Contravenție · Clasa IV (9–20 puncte-amendă) + REȚINERE CERTIFICAT',
      competenceConst: 'Polițiștii rutieri (verificare RAR)',
      competenceApply: 'Polițiștii rutieri',
      pointsMin: 9, pointsMax: 20, penalPoints: 0, halfIn15Days: true,
      minorRule: '14–18 ani: limitele amenzii la jumătate.',
      complementary: 'Reținerea certificatului de înmatriculare și a plăcuțelor (art. 112 alin. 1 lit. a). ATENȚIE: înmatricularea se suspendă de drept la expirarea ITP (art. 11 alin. 4^5) — verificare suplimentară art. 102 alin. 1 pct. 40!',
      retainsDoc: 'DA — Reținere certificat de înmatriculare (+ plăcuțe dacă înmatricularea e suspendată).',
      dovada: 'Dovadă înlocuitoare FĂRĂ drept de circulație (sau 15 zile doar în cazurile strict prevăzute de art. 112).',
      pvDescTemplate: 'A condus autoturismul cu nr. ___ pe ___, având inspecția tehnică periodică (I.T.P.) expirată de la data de ___.',
      source: 'OUG nr. 195/2002 art. 10, 11, 102, 112',
      keywords: 'itp expirat rar certificat inmatriculare rutiera'
    },
    {
      id: 'rut-lipsa-rca', branch: ['rutiera', 'igpf'], defaultModel: 'rutiera',
      law: 'Legea 132/2017', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/190029',
      prevArt: 'art. 3', sancArt: 'art. 37 alin. (9)',
      title: 'Lipsa asigurării obligatorii RCA valabile',
      classification: 'Contravenție · Amendă fixă 1.000–2.000 lei + REȚINERE CERTIFICAT & PLĂCUȚE',
      competenceConst: 'Polițiștii rutieri / Poliția de Frontieră (verificare AIDA/BAAR)',
      competenceApply: 'Agentul constatator',
      minLei: 1000, maxLei: 2000, halfIn15Days: true,
      minorRule: '14–18 ani: limitele la jumătate (500–1.000 lei).',
      complementary: 'Reținerea certificatului de înmatriculare/înregistrare și a plăcuțelor cu numărul de înmatriculare până la prezentarea dovezii încheierii poliței RCA (art. 37 alin. 9).',
      retainsDoc: 'DA — Certificat înmatriculare + plăcuțe de înmatriculare.',
      dovada: 'Dovadă înlocuitoare FĂRĂ drept de circulație.',
      pvDescTemplate: 'A condus/pus în circulație pe drumul public ___ vehiculul cu nr. ___ fără a deține asigurare obligatorie de răspundere civilă auto (R.C.A.) valabilă (verificat AIDA/BAAR).',
      source: 'Legea nr. 132/2017 privind asigurarea obligatorie RCA art. 37 alin. (9)',
      keywords: 'rca asigurare aida baar placute certificat 132/2017 rutiera frontiera'
    },
    {
      id: 'rut-oprire-stationare', branch: ['rutiera', 'op', 'general'], defaultModel: 'rutiera',
      law: 'OUG 195/2002', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/74028',
      prevArt: 'art. 142 / art. 143 RA', sancArt: 'art. 99 alin. (1) pct. 8 (oprire) / art. 100 alin. (1) pct. 2 (staționare)',
      title: 'Oprire (Clasa I) sau Staționare (Clasa II) neregulamentară',
      classification: 'Contravenție · Clasa I (2–3 pct) / Clasa II (4–5 pct)',
      competenceConst: 'Polițiștii rutieri și Poliția Locală (Legea 155/2010 art. 7)',
      competenceApply: 'Agentul constatator',
      pointsMin: 2, pointsMax: 5, penalPoints: 2, halfIn15Days: true,
      minorRule: '14–18 ani: limitele la jumătate.',
      complementary: '2 puncte penalizare (oprire) / 3 puncte penalizare (staționare) + ridicare vehicul după caz (art. 64).',
      retainsDoc: 'Nu.',
      pvDescTemplate: 'A oprit / staționat neregulamentar vehiculul cu nr. ___ pe str. ___, în zona de acțiune a indicatorului „Oprirea/Staționarea interzisă” / pe trotuar / la mai puțin de 25 m de intersecție.',
      source: 'OUG nr. 195/2002 & HG 1391/2006 art. 142–143',
      keywords: 'oprire stationare parcare neregulamentara trotuar politie locala rutiera'
    },

    // === ORDINE PUBLICĂ & JANDARMERIE (Legea 61/1991, OUG 34/2008, Legea 4/2008) ===
    {
      id: 'op-injurii-scandal', branch: ['op', 'igjr', 'igpf', 'general'], defaultModel: 'op',
      law: 'Legea 61/1991 (rep.)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/125824',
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
      law: 'Legea 61/1991 (rep., modif. L. 92/2026)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/125824',
      prevArt: 'art. 2 pct. 26', sancArt: 'art. 3 alin. (1) lit. c) / alin. (2) repetare 72h',
      title: 'Tulburarea liniștii locatarilor între 22:00–08:00 și 13:00–14:00 (actualizat L. 92/2026)',
      classification: 'Contravenție · Ordine publică · 1.000–2.000 lei (repetare în 72h: 4.000–6.000 lei!)',
      competenceConst: 'Poliția Română, Jandarmeria, Poliția Locală',
      competenceApply: 'Agentul constatator',
      minLei: 1000, maxLei: 2000, halfIn15Days: true,
      minorRule: '14–18 ani: limitele la jumătate (500–1.000 lei).',
      complementary: 'ACTUALIZAT Legea nr. 92/2026 (în vigoare din 13.06.2026): intervalul de repetare s-a extins de la 24h la 72 de ore; repetarea în 72h atrage 4.000–6.000 lei sau 70–120 ore muncă în folosul comunității! Aplicabil și la case/vile în mediul urban și rural.',
      retainsDoc: 'Nu.',
      pvDescTemplate: 'A tulburat liniștea locatarilor imobilului situat în ___ în intervalul orar de liniște (___), prin producerea de zgomote puternice / muzică la volum ridicat / larmă.',
      source: 'Legea nr. 61/1991 republicată, modificată prin Legea nr. 92/2026 (M.Of. nr. 482/10.06.2026)',
      keywords: 'liniste zgomot muzica noapte 22 08 13 14 vecini 61/1991 92/2026 72 ore'
    },
    {
      id: 'op-petrecere-privata', branch: ['op', 'igjr', 'general'], defaultModel: 'op',
      law: 'Legea 61/1991 (rep., modif. L. 92/2026)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/125824',
      prevArt: 'art. 2 pct. 27', sancArt: 'art. 3 alin. (1) lit. f) / alin. (2) repetare 72h',
      title: 'Organizarea de petreceri private cu muzică la intensitate care tulbură liniștea (urban și rural)',
      classification: 'Contravenție · Ordine publică · 4.000–6.000 lei (repetare în 72h: 6.000–12.000 lei!)',
      competenceConst: 'Poliția Română, Jandarmeria, Poliția Locală',
      competenceApply: 'Agentul constatator',
      minLei: 4000, maxLei: 6000, halfIn15Days: true,
      minorRule: '14–18 ani: limitele la jumătate (2.000–3.000 lei).',
      complementary: 'ACTUALIZAT Legea nr. 92/2026 (în vigoare 13.06.2026): aplicabil în mediul urban și rural (corturi, curți, grădini, spații deschise lângă locuințe). Repetarea în 72 de ore: 6.000–12.000 lei sau 100–150 ore muncă în folosul comunității.',
      retainsDoc: 'Nu.',
      pvDescTemplate: 'A organizat o petrecere cu caracter privat și a utilizat aparatură muzicală la intensitate de natură a tulbura liniștea locuitorilor, în cort / curte / spațiu deschis situat în apropierea locuințelor de pe str. ___.',
      source: 'Legea nr. 61/1991 art. 2 pct. 27, modificată prin Legea nr. 92/2026 (M.Of. nr. 482/10.06.2026)',
      keywords: 'petrecere privata muzica cort curte rural urban 61/1991 92/2026 72 ore'
    },
    {
      id: 'op-alcool-public', branch: ['op', 'igjr', 'general'], defaultModel: 'op',
      law: 'Legea 61/1991 (rep.)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/125824',
      prevArt: 'art. 2 pct. 23', sancArt: 'art. 3 alin. (1) lit. a)',
      title: 'Consumul de băuturi alcoolice în locuri publice neautorizate',
      classification: 'Contravenție · Ordine publică',
      competenceConst: 'Poliția Română, Jandarmeria, Poliția Locală',
      competenceApply: 'Agentul constatator',
      minLei: 100, maxLei: 500, halfIn15Days: true,
      minorRule: '14–18 ani: 50–250 lei.',
      complementary: 'Nu.',
      retainsDoc: 'Nu.',
      pvDescTemplate: 'A consumat băuturi alcoolice (___) într-un loc public neamenajat și neautorizat în acest scop (str./parcul ___).',
      source: 'Legea nr. 61/1991 art. 2 pct. 23, art. 3 alin. (1) lit. a)',
      keywords: 'alcool bauturi loc public parc strada 61/1991'
    },
    {
      id: 'op-refuz-legitimare', branch: ['op', 'igjr', 'general'], defaultModel: 'op',
      law: 'Legea 61/1991 (rep.)', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/125824',
      prevArt: 'art. 2 pct. 31', sancArt: 'art. 3 alin. (1) lit. c)',
      title: 'Refuzul de a da relații pentru stabilirea identității / de a se legitima',
      classification: 'Contravenție · Ordine publică',
      competenceConst: 'Poliția Română, Jandarmeria, Poliția Locală',
      competenceApply: 'Agentul constatator',
      minLei: 500, maxLei: 1500, halfIn15Days: true,
      minorRule: '14–18 ani: 250–750 lei.',
      complementary: 'Conducerea la sediul poliției (Poliția Română: Legea nr. 218/2002 rep. art. 32^4–32^8 — verificare imediată a identității și eliberare imediat după încetarea motivului; proces-verbal cu copie înmânată persoanei). Pentru Jandarmerie/alte structuri se aplică legea organică proprie.',
      retainsDoc: 'Nu.',
      pvDescTemplate: 'La solicitarea motivată a organelor de ordine publică aflate în exercitarea atribuțiilor de serviciu, a refuzat să prezinte actul de identitate și să dea relații pentru stabilirea identității sale.',
      source: 'Legea nr. 61/1991 art. 2 pct. 31 & Legea nr. 218/2002 republicată art. 32^2, 32^4–32^8',
      keywords: 'refuz legitimare identitate buletin 61/1991 conducere sediu 32^4'
    },
    {
      id: 'op-apel-112', branch: ['op', 'igjr', 'igsu'], defaultModel: 'op',
      law: 'OUG 34/2008', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/90574',
      prevArt: 'art. 32 alin. (1) lit. a) / lit. b)', sancArt: 'art. 32 alin. (1)',
      title: 'Apelarea abuzivă a 112 (1.000–2.000 lei) / Alertare falsă (2.000–4.000 lei)',
      classification: 'Contravenție · Urgențe 112',
      competenceConst: 'Poliția Română, Jandarmeria, ISU (după structura alertată)',
      competenceApply: 'Agentul constatator',
      minLei: 1000, maxLei: 4000, halfIn15Days: true,
      minorRule: '14–18 ani: limitele la jumătate.',
      complementary: 'Pentru alertare falsă (lit. b: 2.000–4.000 lei sau 200–400 ore muncă în folosul comunității); repetare în 1 an → 4.000–8.000 lei.',
      retainsDoc: 'Nu.',
      pvDescTemplate: 'A apelat abuziv / a alertat în mod fals numărul unic de urgență 112 de pe postul telefonic ___ la ora ___, determinând deplasarea nejustificată a echipajelor de intervenție.',
      source: 'OUG nr. 34/2008 privind SNUAU 112 art. 32',
      keywords: '112 apel abuziv alertare falsa urgenta 34/2008'
    },
    {
      id: 'igjr-stadion-pirotehnice', branch: ['igjr', 'op'], defaultModel: 'igjr',
      law: 'Legea 4/2008', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/311788',
      prevArt: 'art. 20 lit. i) / art. 22', sancArt: 'art. 22 lit. c)',
      title: 'Introducerea sau folosirea de materiale pirotehnice / comportament violent pe stadion',
      classification: 'Contravenție + INTERZICERE ACCES STADION · ⚠️ Plată ½ din minim în 48 de ore (nu 15 zile!)',
      competenceConst: 'Jandarmeria Română, Poliția Română',
      competenceApply: 'Agentul constatator',
      minLei: 500, maxLei: 1500, halfIn15Days: true, paymentDeadlineHours: 48,
      minorRule: '14–18 ani: limitele amenzii la jumătate.',
      complementary: 'Interzicerea accesului la competițiile sportive pe o perioadă de 6 luni – 1 an (sau 1–3 ani pentru art. 22 lit. d). Termen special de plată a ½ din minim: 48 de ore conform Legii nr. 4/2008. Dacă sunt materiale pirotehnice interzise (cat. F2/F3/F4/P1/T1 fără drept) → verificare INFRACȚIUNE Legea 126/1995 art. 37!',
      retainsDoc: 'Confiscare materiale interzise pe bază de PV.',
      pvDescTemplate: 'Cu ocazia desfășurării competiției sportive ___ pe stadionul ___, a aruncat obiecte / a proferat injurii / a pătruns pe suprafața de joc contrar prevederilor Legii 4/2008.',
      source: 'Legea nr. 4/2008 (formă consolidată, legislatie.just.ro ID 311788) — termen special plată 48 de ore',
      keywords: 'stadion jandarmerie meci pirotehnice torte violenta 4/2008 48 ore'
    },

    // === ISU / POMPIERI (Legea 307/2006 & HG 537/2007) ===
    {
      id: 'isu-fara-autorizatie', branch: ['igsu'], defaultModel: 'igsu',
      law: 'Legea 307/2006', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/73657',
      prevArt: 'art. 30 alin. (1)', sancArt: 'art. 45 pct. V lit. a)',
      title: 'Punerea în funcțiune / funcționarea fără autorizație de securitate la incendiu',
      classification: 'Contravenție gravă PSI',
      competenceConst: 'Inspectorii de prevenire I.S.U. (IGSU)',
      competenceApply: 'Inspectorii de prevenire I.S.U.',
      minLei: 20000, maxLei: 50000, halfIn15Days: true,
      minorRule: 'Se aplică de regulă persoanelor juridice / beneficiarilor investiției.',
      complementary: 'În cazurile grave de încălcare a cerinței de securitate la incendiu (HG 915/2015) → oprirea funcționării ori utilizării construcției/amenajării!',
      retainsDoc: 'Nu (se aplică sigiliu doar la măsura opririi funcționării).',
      pvDescTemplate: 'Operatorul economic ___ a pus în funcțiune / exploatează construcția/spațiul ___ fără obținerea autorizației de securitate la incendiu, deși se încadrează în categoriile stabilite prin HG 571/2016.',
      source: 'Legea nr. 307/2006 privind apărarea împotriva incendiilor art. 30, 45',
      keywords: 'isu pompieri autorizatie incendiu psi 307/2006'
    },
    {
      id: 'isu-cai-evacuare', branch: ['igsu'], defaultModel: 'igsu',
      law: 'HG 537/2007', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/82825',
      prevArt: 'art. 1 pct. 3', sancArt: 'art. 1 pct. 3',
      title: 'Blocarea căilor de evacuare / lipsa sau neverificarea stingătoarelor PSI',
      classification: 'Contravenție PSI',
      competenceConst: 'Inspectorii de prevenire I.S.U.',
      competenceApply: 'Inspectorii de prevenire I.S.U.',
      minLei: 2500, maxLei: 5000, halfIn15Days: true,
      minorRule: 'Aplicabil PF/PJ; pentru minor 14–18 ani jumătate.',
      complementary: 'Termen de remediere imediată în nota de control.',
      retainsDoc: 'Nu.',
      pvDescTemplate: 'Cu ocazia controlului de prevenire la obiectivul ___, s-a constatat blocarea/reducerea gabaritului căilor de evacuare / lipsa verificării periodice a mijloacelor tehnice de apărare împotriva incendiilor (stingătoare).',
      source: 'HG nr. 537/2007 privind stabilirea și sancționarea contravențiilor PSI',
      keywords: 'isu evacuare stingatoare psi 537/2007 blocare incendiu'
    },
    {
      id: 'isu-ardere-miristi', branch: ['igsu', 'op', 'igjr'], defaultModel: 'igsu',
      law: 'HG 537/2007', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/82825',
      prevArt: 'art. 1 pct. 3 lit. r)', sancArt: 'art. 1 pct. 3',
      title: 'Arderea resturilor vegetale / miriștilor fără permis de lucru cu foc / fără măsuri PSI',
      classification: 'Contravenție PSI (⚠️ verificare și OUG 195/2005 Garda de Mediu!)',
      competenceConst: 'Personalul I.S.U., Poliție (după competență), Garda de Mediu (pe OUG 195/2005)',
      competenceApply: 'Agentul constatator',
      minLei: 1000, maxLei: 2500, halfIn15Days: true,
      minorRule: '14–18 ani: 500–1.250 lei.',
      complementary: 'Atenție: arderea miriștilor în arii protejate sau cu risc ecologic atrage sancțiuni mari pe OUG 195/2005 (7.500–15.000 lei PF / 50.000–100.000 lei PJ).',
      retainsDoc: 'Nu.',
      pvDescTemplate: 'A efectuat arderea resturilor vegetale / vegetației uscate pe terenul situat în ___, fără respectarea regulilor de apărare împotriva incendiilor și fără permis de lucru cu foc.',
      source: 'HG nr. 537/2007 & OUG nr. 195/2005',
      keywords: 'ardere miristi vegetatie foc incendiu isu 537/2007'
    },

    // === LEGI SPECIALE (Drone, Pirotehnice, Arme, Droguri — alerte operaționale) ===
    {
      id: 'spec-drone', branch: ['op', 'igjr', 'igpf'], defaultModel: 'op',
      law: 'Codul Aerian (Legea 21/2020) & Reg. UE 2019/947', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/223956',
      prevArt: 'art. 125–127 Legea 21/2020', sancArt: 'art. 126–127 Legea 21/2020',
      title: 'Operare dronă (UAS) fără înregistrare AACR / în zone restricționate / peste mulțimi',
      classification: 'Contravenție (sau Infracțiune dacă pune în pericol siguranța zborului / obiective militare)',
      competenceConst: 'AACR, Poliția Română, Poliția de Frontieră, MApN (după zonă)',
      competenceApply: 'Autoritatea competentă (se întocmește PV de constatare și sesizare AACR dacă nu există competență directă)',
      minLei: 5000, maxLei: 20000, halfIn15Days: true,
      minorRule: 'Verifică vârsta pilotului la distanță (min. 16 ani categorie Open sau supravegheat).',
      complementary: 'Solicită certificatul de înregistrare operator UAS (cod ROU...), certificatul de competență A1/A3 sau A2 și autorizația de zbor în zonă restricționată (ex. frontieră, obiective MAI/MApN, aeroporturi).',
      retainsDoc: 'Indisponibilizare doar în cadru penal / flagrant.',
      pvDescTemplate: 'A operat aeronava fără pilot la bord (dronă marca ___ seria ___) în zona ___, fără înregistrare ca operator UAS / în zonă restricționată fără autorizare.',
      source: 'Legea nr. 21/2020 (Codul Aerian) & Regulamentul (UE) 2019/947',
      keywords: 'drona uas aacr zbor restrictie aeroport frontiera'
    },
    {
      id: 'spec-droguri-alert', branch: ['op', 'igjr', 'igpf', 'rutiera'], defaultModel: 'op',
      law: 'Legea 143/2000', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/23629',
      prevArt: 'art. 2 / art. 4 Legea 143/2000', sancArt: 'INFRACȚIUNE (BCCO / DIICOT)',
      title: 'ALERTĂ INFRACȚIUNE: Deținere / trafic droguri de risc sau mare risc',
      classification: 'Infracțiune (NU se face PV contravențional!)',
      competenceConst: 'Orice polițist / jandarm / polițist de frontieră constată flagrantul → predare BCCO / DIICOT',
      competenceApply: 'DIICOT / Instanță penală',
      minLei: 0, maxLei: 0, halfIn15Days: false, isCrimeAlert: true,
      minorRule: 'Răspundere penală de la 14 ani (cu expertiză discernământ 14–16 ani).',
      complementary: 'NU gusta / NU mirosi substanța! Purtare mănuși, fotografiere la fața locului, introducere în plic sigilat în prezența martorului asistent (art. 293 CPP), întocmire PV de depistare și ridicare, sesizare BCCO/DIICOT.',
      retainsDoc: 'Ridicare substanțe + telefon/obiecte relevante pe PV de ridicare.',
      pvDescTemplate: '',
      source: 'Legea nr. 143/2000 privind prevenirea și combaterea traficului și consumului ilicit de droguri',
      keywords: 'droguri substante interzise diicot bcco 143/2000 infractiune'
    },
    {
      id: 'spec-arme-alert', branch: ['op', 'igjr', 'igpf'], defaultModel: 'op',
      law: 'Legea 295/2004 & Cod Penal art. 342', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/53564',
      prevArt: 'art. 342 Cod Penal / art. 129 Legea 295/2004', sancArt: 'Contravenție sau Infracțiune (după tipul armei)',
      title: 'Regimul armelor și munițiilor (port fără drept / obiecte periculoase art. 372 CP)',
      classification: 'Verificare urgentă: Contravenție (Legea 295/2004) vs. Infracțiune (art. 342 / art. 372 CP)',
      competenceConst: 'Poliția Română (SAESP / OP), Poliția de Frontieră, Jandarmeria',
      competenceApply: 'SAESP / Parchet (pentru infracțiuni)',
      minLei: 500, maxLei: 5000, halfIn15Days: true,
      minorRule: 'Minorii nu pot deține arme.',
      complementary: 'Portul fără drept de cuțit, pumnal, box, spray iritant-lacrimogen sau electroșoc la adunări publice / localuri / mijloace de transport în comun = INFRACȚIUNE (art. 372 Cod Penal)!',
      retainsDoc: 'Ridicare obiecte periculoase / arme pe PV în vederea cercetărilor.',
      pvDescTemplate: 'A încălcat prevederile Legii nr. 295/2004 privind regimul armelor și al munițiilor prin ___ (verifică încadrarea exactă SAESP).',
      source: 'Legea nr. 295/2004 & Codul Penal art. 342, art. 372',
      keywords: 'arme munitii cutit spray 372 342 295/2004 saesp'
    },
    {
      id: 'anp-obiecte-interzise', branch: ['anp'], defaultModel: 'general',
      law: 'Legea 254/2013', lawUrl: 'https://legislatie.just.ro/Public/DetaliiDocument/150699',
      prevArt: 'art. 185–186 Legea 254/2013', sancArt: 'INFRACȚIUNE (introducere ilicită telefoane/obiecte interzise în penitenciar)',
      title: 'ALERTĂ ANP: Introducerea ilicită de telefoane mobile / obiecte interzise în penitenciar',
      classification: 'Infracțiune (art. 185 Legea 254/2013) / Abatere disciplinară deținut',
      competenceConst: 'Polițiștii de penitenciare (ANP) — raport incident + sesizare organe de cercetare penală',
      competenceApply: 'Parchet / Comisia de disciplină (pentru deținuți)',
      minLei: 0, maxLei: 0, halfIn15Days: false, isCrimeAlert: true,
      minorRule: 'Conform Legii 254/2013.',
      complementary: 'Izolare obiect descoperit, fotografiere, întocmire raport de incident și PV de predare-primire, sesizare imediată șef tură și Poliția Română / Parchet.',
      retainsDoc: 'Reținere obiecte interzise conform procedurii ANP.',
      pvDescTemplate: '',
      source: 'Legea nr. 254/2013 privind executarea pedepselor',
      keywords: 'anp penitenciar telefon obiecte interzise 254/2013'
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
        '0,01 – 0,40 mg/l alcool pur în aerul expirat: CONTRAVENȚIE (art. 102 alin. 3 lit. a, 9–20 pct + suspendare 90 zile + dovadă FĂRĂ drept de circulație). Întreabă dacă solicită recoltare probe biologice (art. 88 alin. 3)!',
        'Peste 0,40 mg/l în aerul expirat: INFRACȚIUNE (art. 336 CP) — obligatoriu conducere la unitate medicală pentru recoltare 2 probe biologice la interval de 1 oră; dovadă FĂRĂ drept de circulație; NU se încheie PV contravențional pentru alcool!',
        'Refuz / sustragere recoltare probe biologice: INFRACȚIUNE (art. 337 CP — închisoare 1–5 ani).'
      ]
    },
    {
      id: 'proc-op-legitimare', branch: ['op'], title: 'Legitimare și conducere la sediu (Legea 218/2002 rep. art. 32^1–32^8)',
      ref: 'Legea 218/2002 republicată art. 32^2, 32^4–32^8',
      steps: [
        'Declină-ți calitatea (grad, nume, unitate) și prezintă legitimația de serviciu dacă nu ești în uniformă (sau la cerere).',
        'Comunică motivul legitimării și solicită datele/actul de identitate (art. 32^2).',
        'Dacă persoana nu poate fi identificată sau sunt îndeplinite condițiile art. 32^4 → conducere la sediul poliției strict pe durata necesară verificării imediate; eliberare imediată la încetarea motivului (fără prag generic de 8/12 ore).',
        'Informează persoana asupra drepturilor (art. 32^6 — avocat, anunțare persoană desemnată) și întocmește procesul-verbal de conducere la sediu cu copie înmânată (art. 32^8).'
      ]
    },
    {
      id: 'proc-op-opp', branch: ['op'], title: 'Ordin de Protecție Provizoriu (violență domestică — L. 217/2003 & L. 232/2025)',
      ref: 'Legea 217/2003 (art. 28–35, 47) · Legea 232/2025 · Ordinul 146/2.578/2018',
      steps: [
        'Evaluează riscul iminent completând Formularul de evaluare a riscului (≥2 DA la întrebările 1–7 sau ≥6 DA la întrebările 8–21).',
        'Dacă rezultă risc iminent → emiți Ordin de Protecție Provizoriu (durată inițială 5 zile / 120h) cu măsurile prevăzute de art. 31 L. 217/2003 (evacuare temporară, reintegrare victimă, obligare păstrare distanță minimă determinată, predare arme etc.).',
        'Înmânezi/comunici copia agresorului și victimei, informezi despre sancțiunea încălcării (INFRACȚIUNE — art. 47 L. 217/2003, cu agravarea de la alin. 3 introdusă prin L. 232/2025).',
        'Transmiți OPP-ul parchetului în termen de 24 ore (procurorul decide în 48h); dacă procurorul confirmă și sesizează instanța, OPP se prelungește de drept până la soluționarea în primă instanță (L. 232/2025).'
      ]
    },
    {
      id: 'proc-pv-nulitati', branch: ['all', 'igpf', 'rutiera', 'op', 'igjr', 'igsu', 'general'], title: 'Checklist anti-nulitate PV (OG 2/2001 art. 16–19)',
      ref: 'OG nr. 2/2001 art. 16, 17, 19, 25–28',
      steps: [
        'NULITATE EXPRESĂ (art. 17) — lipsa oricăruia anulează PV-ul din oficiu: numele/prenumele și calitatea agentului; numele/prenumele (sau denumirea/sediul PJ) și CNP-ul atribuit al contravenientului; fapta săvârșită + data comiterii; semnătura agentului constatator!',
        'OBIECȚIUNI (art. 16 alin. 7): întreabă obligatoriu contravenientul dacă are obiecțiuni și consemnează-le exact („Nu are obiecțiuni” sau textul lui).',
        'LIPSĂ / REFUZ SEMNARE (art. 19): confirmă cu cel puțin un MARTOR asistent (altul decât un alt agent constatator), sau consemnează motivul obiectiv al lipsei martorului; pentru refuzul/imposibilitatea de a semna, înregistrarea audio-video a organului constatator înlocuiește martorul (art. 19 alin. 4, OUG 84/2024).',
        'COMUNICARE (art. 25–27): refuzul de primire înregistrat audio-video (cu persoana prezentă) echivalează cu comunicare pe loc (art. 25 alin. 1^1); altfel comunicarea se face în max. 2 luni de la încheiere (art. 25 alin. 1^2).',
        'MINOR (art. 11): sub 14 ani NU răspunde contravențional; între 14 și 18 ani limitele amenzii se reduc automat la JUMĂTATE!'
      ]
    },
    {
      id: 'proc-isu-control', branch: ['igsu'], title: 'Control prevenire PSI & constatare',
      ref: 'Legea 307/2006 · HG 537/2007 · HG 915/2015 · Legea 270/2017',
      steps: [
        'Verifică autorizația de securitate la incendiu (HG 571/2016, OMAI 180/2022) și scenariul de securitate la incendiu.',
        'Verifică gabaritul și deblocarea căilor de evacuare, iluminatul de siguranță, hidranții și verificarea periodică a stingătoarelor.',
        'Verifică dacă abaterea intră sub incidența Legii prevenirii nr. 270/2017 (avertisment + plan de remediere până la 90 de zile, o dată la 3 ani) sau a criteriilor de oprire a funcționării din HG 915/2015.',
        'Întocmește nota de control și, pentru abaterile constatate, procesul-verbal de contravenție cu datele reale ale operatorului economic (CUI, J, reprezentant legal).'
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

  /* ---------- Descrieri „Despre categorie” pentru Hub Verificări (resurse publice oficiale vs sisteme interne) ---------- */
  var VERIFIER_CAT_INFO = {
    '🌲 Silvic & Mediu (SUMAL 2.0)': 'Surse publice pentru verificarea transporturilor de material lemnos (SUMAL 2.0), a avizelor și a sesizărilor de mediu. Portalul public afișează informații publice sumare; verificările complete se fac prin SUMAL Control/Agent cu acces autorizat.',
    '🚗 Auto, Rutier & Transport': 'Portaluri publice oficiale RAR, AIDA/BAAR, CNAIR, DGPCI, ARR și IGPR pentru ITP, RCA, rovinietă, licențe și vehicule semnalate public. Nu înlocuiesc verificările din bazele operative MAI/eDAC.',
    '🛂 Frontieră, Documente & Specimene': 'Cataloage oficiale europene (PRADO, EdisonTD) cu specimene publice de acte de identitate/călătorie și timpi de așteptare PTF. Nu oferă acces la SIS II, Interpol operativ sau eDAC.',
    '🔍 Persoane & Alerte Polițienești': 'Liste publice oficiale (IGPR, Interpol Red Notices, Europol) care cuprind doar cazurile publicate oficial — absența dintr-o listă publică NU înseamnă lipsa unei semnalări operative!',
    '⚖️ Firme, Justiție & Plată Amenzi': 'Portaluri publice oficiale ale statului român pentru legislație consolidată, dosare în instanță, jurisprudență CSM, identificare firme (CUI/ONRC) și plată online.',
    '🇪🇺 Resurse UE & Registre Publice': 'Registre și sisteme europene de alertă publică (firme UE, TVA intracomunitar, alerte produse/alimente, protecția consumatorilor, zone geografice drone UAS).'
  };

  /* ---------- Hub Verificări Oficiale (SUMAL 2.0, Auto/RAR/AIDA, Frontieră/PRADO, Persoane, Firme/Justiție, UE) ---------- */
  var VERIFIERS = [
    // 1. Silvic & Mediu (SUMAL 2.0!)
    { id: 'v-sumal-insp', cat: '🌲 Silvic & Mediu (SUMAL 2.0)', icon: '🌲', accessType: 'summary', institution: 'MMAP / SUMAL 2.0', name: 'Inspectorul Pădurii — SUMAL 2.0', url: 'https://inspectorulpadurii.ro/', desc: 'Verificare publică avize de transport lemn după nr. înmatriculare/cod aviz și traseu raportat. Pentru control operativ complet folosește aplicația autorizată SUMAL Control.' },
    { id: 'v-sumal-mmap', cat: '🌲 Silvic & Mediu (SUMAL 2.0)', icon: '🪵', accessType: 'public', institution: 'Ministerul Mediului', name: 'Portal Oficial SUMAL 2.0 (MMAP)', url: 'https://mmediu.ro/domenii/paduri/sumal/', desc: 'Ministerul Mediului — informații oficiale, ghiduri și module SUMAL Control / Agent / Marcare.' },
    { id: 'v-gnm', cat: '🌲 Silvic & Mediu (SUMAL 2.0)', icon: '♻️', accessType: 'public', institution: 'Garda Națională de Mediu', name: 'Garda Națională de Mediu', url: 'https://gnm.ro/', desc: 'Regimul deșeurilor (OUG 92/2021), transporturi deșeuri și date de contact comisariate județene.' },

    // 2. Auto, Rutier & Transport
    { id: 'v-rar-itp', cat: '🚗 Auto, Rutier & Transport', icon: '🔧', accessType: 'public', institution: 'RAR', name: 'Verificare ITP (RAR — gratuit)', url: 'https://prog.rarom.ro/rarpol/rarpol.asp', desc: 'Registrul Auto Român — valabilitate ITP după serie CIV sau VIN.' },
    { id: 'v-rar-pass', cat: '🚗 Auto, Rutier & Transport', icon: '📋', accessType: 'public', institution: 'RAR', name: 'RAR Auto-Pass & Istoric Vehicul', url: 'https://www.rarom.ro/', desc: 'Istoric oficial kilometraj ITP, reparații critice și rechemări producător (Legea 142/2023).' },
    { id: 'v-aida-rca', cat: '🚗 Auto, Rutier & Transport', icon: '🛡️', accessType: 'public', institution: 'BAAR / AIDA', name: 'Verificare RCA (AIDA / BAAR)', url: 'https://www.aida.info.ro/polite-rca', desc: 'Verificare poliță RCA valabilă în România după nr. înmatriculare sau VIN.' },
    { id: 'v-cnair-rov', cat: '🚗 Auto, Rutier & Transport', icon: '🛣️', accessType: 'public', institution: 'CNAIR', name: 'Verificare Rovinietă (CNAIR TollRo)', url: 'https://portal.etoll.ro/verificare-rovinieta', desc: 'Portalul oficial CNAIR TollRo — valabilitate rovinietă / taxă pod.' },
    { id: 'v-igpr-auto', cat: '🚗 Auto, Rutier & Transport', icon: '🚨', accessType: 'summary', institution: 'Poliția Română', name: 'Autovehicule Furate (IGPR — public)', url: 'https://politiaromana.ro/ro/auto-furate', desc: 'Baza publică a Poliției Române — verificare sumară vehicule semnalate furate (nu înlocuiește interogarea operativă SIS/eDAC).' },
    { id: 'v-dgpci', cat: '🚗 Auto, Rutier & Transport', icon: '🪪', accessType: 'public', institution: 'DGPCI / MAI', name: 'DGPCI / DRPCIV (Permise & Înmatriculări)', url: 'https://dgpci.mai.gov.ro/', desc: 'Verificare stare emitere permis, certificat de înmatriculare și disponibilitate numere.' },
    { id: 'v-arr', cat: '🚗 Auto, Rutier & Transport', icon: '🚛', accessType: 'public', institution: 'ARR', name: 'ARR (Licențe Transport & Operatori)', url: 'https://www.arr.ro/', desc: 'Autoritatea Rutieră Română — verificare licențe transport marfă/persoane, taxi, atestate.' },

    // 3. Frontieră, Documente & Specimene
    { id: 'v-ptf-trafic', cat: '🛂 Frontieră, Documente & Specimene', icon: '🚦', accessType: 'public', institution: 'IGPF', name: 'Trafic Online PTF (Poliția de Frontieră)', url: 'https://www.politiadefrontiera.ro/ro/traficonline/', desc: 'Timpi de așteptare LIVE în punctele de trecere a frontierei externe (autoturisme & camioane).' },
    { id: 'v-igpf-schengen', cat: '🛂 Frontieră, Documente & Specimene', icon: '🇪🇺', accessType: 'public', institution: 'IGPF', name: 'Informații Spațiul Schengen (IGPF)', url: 'https://www.politiadefrontiera.ro/ro/main/n-spatiul-schengen-240/', desc: 'Reguli oficiale privind trecerea frontierelor interne (Schengen terestru 01.01.2025) și condițiile pentru minori.' },
    { id: 'v-prado-eu', cat: '🛂 Frontieră, Documente & Specimene', icon: '🪪', accessType: 'public', institution: 'Consiliul UE', name: 'Specimene Documente UE (PRADO)', url: 'https://www.consilium.europa.eu/prado/ro/search-by-document-country.html', desc: 'Registrul oficial al Consiliului UE — specimene CI, pașapoarte, permise de ședere.' },
    { id: 'v-prado-ro', cat: '🛂 Frontieră, Documente & Specimene', icon: '🇷🇴', accessType: 'public', institution: 'Consiliul UE', name: 'Specimene Documente România (PRADO)', url: 'https://www.consilium.europa.eu/prado/ro/prado-documents/rou/index.html', desc: 'Modelele oficiale de pașapoarte, CI și CEI emise de România.' },
    { id: 'v-edisontd', cat: '🛂 Frontieră, Documente & Specimene', icon: '🌍', accessType: 'public', institution: 'EdisonTD', name: 'EdisonTD (Specimene Globale)', url: 'https://www.edisontd.nl/', desc: 'Bază internațională publică de specimene documente de călătorie (elemente UV/OVI/MRZ).' },
    { id: 'v-prado-chk', cat: '🛂 Frontieră, Documente & Specimene', icon: '✅', accessType: 'summary', institution: 'Consiliul UE', name: 'PRADO — Verificare numere documente UE', url: 'https://www.consilium.europa.eu/prado/ro/check-document-numbers/check-document-numbers.pdf', desc: 'Lista portalurilor naționale UE publice pentru verificarea documentelor furate/pierdute/invalidate (EUVID).' },

    // 4. Persoane & Alerte Polițienești
    { id: 'v-igpr-urm', cat: '🔍 Persoane & Alerte Polițienești', icon: '🔍', accessType: 'summary', institution: 'Poliția Română', name: 'Persoane Urmărite (IGPR — public)', url: 'https://politiaromana.ro/ro/persoane-urmarite', desc: 'Registrul public de persoane urmărite național; nu conține toate semnalările operative confidențiale.' },
    { id: 'v-igpr-disp', cat: '🔍 Persoane & Alerte Polițienești', icon: '⚠️', accessType: 'summary', institution: 'Poliția Română', name: 'Persoane & Copii Dispăruți (IGPR)', url: 'https://politiaromana.ro/ro/persoane-disparute', desc: 'Semnalări publice persoane dispărute și minori dispăruți.' },
    { id: 'v-igpr-mw', cat: '🔍 Persoane & Alerte Polițienești', icon: '🎯', accessType: 'summary', institution: 'Poliția Română', name: 'Most Wanted (Poliția Română)', url: 'https://politiaromana.ro/ro/most-wanted', desc: 'Lista publică Most Wanted a Poliției Române.' },
    { id: 'v-interpol', cat: '🔍 Persoane & Alerte Polițienești', icon: '🌐', accessType: 'summary', institution: 'INTERPOL', name: 'INTERPOL Red Notices (public)', url: 'https://www.interpol.int/How-we-work/Notices/Red-Notices/View-Red-Notices', desc: 'Căutare publică mandate internaționale Interpol (doar extrasele făcute publice).' },
    { id: 'v-europol', cat: '🔍 Persoane & Alerte Polițienești', icon: '🇪🇺', accessType: 'summary', institution: 'EUROPOL', name: 'EUROPOL Europe’s Most Wanted', url: 'https://eumostwanted.eu/', desc: 'Lista publică oficială Europol cu persoane căutate la nivel european.' },

    // 5. Firme, Justiție & Plată Amenzi
    { id: 'v-just-leg', cat: '⚖️ Firme, Justiție & Plată Amenzi', icon: '⚖️', accessType: 'public', institution: 'Ministerul Justiției', name: 'Portal Legislativ Oficial (legislatie.just.ro)', url: 'https://legislatie.just.ro/', desc: 'Textul consolidat oficial al legilor României — sursa primară de verificare normativă.' },
    { id: 'v-just-port', cat: '⚖️ Firme, Justiție & Plată Amenzi', icon: '🏛️', accessType: 'public', institution: 'Ministerul Justiției', name: 'Portalul Instanțelor (portal.just.ro)', url: 'https://portal.just.ro/', desc: 'Verificare dosare, termene, plângeri contravenționale și instanțe competente.' },
    { id: 'v-rejust', cat: '⚖️ Firme, Justiție & Plată Amenzi', icon: '📚', accessType: 'public', institution: 'CSM', name: 'ReJust — Jurisprudență Oficială CSM', url: 'https://www.rejust.ro/', desc: 'Hotărâri judecătorești anonimizate (practică judiciară pe plângeri PV, penal, silvic).' },
    { id: 'v-anaf-cui', cat: '⚖️ Firme, Justiție & Plată Amenzi', icon: '🏢', accessType: 'public', institution: 'ANAF', name: 'Verificare Firmă / CUI (ANAF)', url: 'https://www.anaf.ro/RegistruTVA/', desc: 'Verificare CUI, denumire, sediu social și stare activă/inactivă persoană juridică.' },
    { id: 'v-onrc', cat: '⚖️ Firme, Justiție & Plată Amenzi', icon: '📑', accessType: 'public', institution: 'ONRC', name: 'ONRC / Portal Recom (Registrul Comerțului)', url: 'https://portal.onrc.ro/', desc: 'Verificare firmă, nr. Registrul Comerțului (J), administratori și puncte de lucru.' },
    { id: 'v-ghiseul', cat: '⚖️ Firme, Justiție & Plată Amenzi', icon: '💳', accessType: 'public', institution: 'ADR / SNEP', name: 'Ghișeul.ro — Plată Amenzi Online', url: 'https://www.ghiseul.ro/', desc: 'Platforma națională oficială pentru achitarea amenzilor; plata electronică intră sub art. 28 alin. (3) OG 2/2001.' },

    // 6. Resurse UE, Consumatori, Alimentar & Drone UAS
    { id: 'v-bris', cat: '🇪🇺 Resurse UE & Registre Publice', icon: '🏢', accessType: 'public', institution: 'Comisia Europeană', name: 'BRIS — Căutare societăți în UE (e-Justice)', url: 'https://e-justice.europa.eu/topics/registers-business-insolvency-land/business-registers-search-company-eu/general-information-find-company_en', desc: 'Portal european pentru căutarea societăților din registrele naționale interconectate.' },
    { id: 'v-vies', cat: '🇪🇺 Resurse UE & Registre Publice', icon: '🧾', accessType: 'public', institution: 'Comisia Europeană', name: 'VIES — Validare cod TVA intracomunitar', url: 'https://ec.europa.eu/taxation_customs/vies/', desc: 'Verifică validitatea unui cod TVA pentru operațiuni intracomunitare.' },
    { id: 'v-rasff', cat: '🇪🇺 Resurse UE & Registre Publice', icon: '🍎', accessType: 'summary', institution: 'Comisia Europeană', name: 'RASFF Window — Alerte alimentare și furaje', url: 'https://webgate.ec.europa.eu/rasff-window/screen/search', desc: 'Bază publică de sinteze privind notificări de alertă alimentară și respingeri la frontieră.' },
    { id: 'v-ansvsa', cat: '🇪🇺 Resurse UE & Registre Publice', icon: '🥩', accessType: 'public', institution: 'ANSVSA', name: 'ANSVSA — Rechemări & Alerte Alimentare RO', url: 'https://www.ansvsa.ro/informatii-pentru-public/produse-rechemate-si-retrase/', desc: 'Lista oficială a produselor alimentare rechemate/retrase în România și contact DSVSA.' },
    { id: 'v-safetygate', cat: '🇪🇺 Resurse UE & Registre Publice', icon: '🛡️', accessType: 'public', institution: 'Comisia Europeană', name: 'Safety Gate — Alerte produse nealimentare', url: 'https://ec.europa.eu/safety-gate-alerts/screen/webReport', desc: 'Sistemul UE de alertă rapidă pentru produse nealimentare periculoase și măsuri dispuse.' },
    { id: 'v-anpc', cat: '🇪🇺 Resurse UE & Registre Publice', icon: '🛒', accessType: 'public', institution: 'ANPC', name: 'ANPC — Protecția Consumatorilor', url: 'https://anpc.ro/', desc: 'Autoritatea Națională pentru Protecția Consumatorilor — informări, comisariate și siguranța produselor.' },
    { id: 'v-uas-romatsa', cat: '🇪🇺 Resurse UE & Registre Publice', icon: '🛸', accessType: 'public', institution: 'ROMATSA / AACR', name: 'Hartă Zone Geografice Drone / UAS (ROMATSA)', url: 'https://flightplan.romatsa.ro/init/drones', desc: 'Harta oficială a zonelor restricționate pentru zborul aeronavelor fără pilot (UAS/drone) în România.' }
  ];

  return {
    UPDATED_AT: UPDATED_AT,
    POINT_VALUE_DEFAULT: POINT_VALUE_DEFAULT,
    BRANCHES: BRANCHES,
    PV_MODELS: PV_MODELS,
    OFFENSES: OFFENSES,
    PROCEDURES: PROCEDURES,
    VERIFIER_CAT_INFO: VERIFIER_CAT_INFO,
    VERIFIERS: VERIFIERS
  };
});
