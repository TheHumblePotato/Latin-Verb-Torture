/* Regular Latin forms. Paradigms follow Allen and Greenough's Latin Grammar,
   Dickinson College Commentaries: https://dcc.dickinson.edu/grammar/latin/four-conjugations */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.LatinEngine = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  // Explicit principal parts keep the perfect and supine stems from being guessed.
  const verbs = [
    ['amo','1','am','amāv','amāt','amō, amāre, amāvī, amātum','love'],
    ['porto','1','port','portāv','portāt','portō, portāre, portāvī, portātum','carry'],
    ['moneo','2','mon','monu','monit','moneō, monēre, monuī, monitum','warn'],
    ['deleo','2','dēl','dēlēv','dēlēt','dēleō, dēlēre, dēlēvī, dēlētum','destroy'],
    ['rego','3','reg','rēx','rēct','regō, regere, rēxī, rēctum','rule'],
    ['mitto','3','mitt','mīs','miss','mittō, mittere, mīsī, missum','send'],
    ['capio','3i','cap','cēp','capt','capiō, capere, cēpī, captum','take'],
    ['rapio','3i','rap','rapu','rapt','rapiō, rapere, rapuī, raptum','seize'],
    ['audio','4','aud','audīv','audīt','audiō, audīre, audīvī, audītum','hear'],
    ['munio','4','mūn','mūnīv','mūnīt','mūniō, mūnīre, mūnīvī, mūnītum','fortify'],
    ['laudo','1','laud','laudāv','laudāt','laudō, laudāre, laudāvī, laudātum','praise'],
    ['voco','1','voc','vocāv','vocāt','vocō, vocāre, vocāvī, vocātum','call'],
    ['specto','1','spect','spectāv','spectāt','spectō, spectāre, spectāvī, spectātum','watch'],
    ['curo','1','cūr','cūrāv','cūrāt','cūrō, cūrāre, cūrāvī, cūrātum','care for'],
    ['paro','1','par','parāv','parāt','parō, parāre, parāvī, parātum','prepare'],
    ['narro','1','narr','narrāv','narrāt','narrō, narrāre, narrāvī, narrātum','tell'],
    ['servo','1','serv','servāv','servāt','servō, servāre, servāvī, servātum','save'],
    ['muto','1','mūt','mūtāv','mūtāt','mūtō, mūtāre, mūtāvī, mūtātum','change'],
    ['habeo','2','hab','habu','habit','habeō, habēre, habuī, habitum','have'],
    ['teneo','2','ten','tenu','tent','teneō, tenēre, tenuī, tentum','hold'],
    ['doceo','2','doc','docu','doct','doceō, docēre, docuī, doctum','teach'],
    ['moveo','2','mov','mōv','mōt','moveō, movēre, mōvī, mōtum','move'],
    ['video','2','vid','vīd','vīs','videō, vidēre, vīdī, vīsum','see'],
    ['terreo','2','terr','terru','territ','terreō, terrēre, terruī, territum','frighten'],
    ['iubeo','2','iub','iuss','iuss','iubeō, iubēre, iussī, iussum','order'],
    ['scribo','3','scrīb','scrīps','scrīpt','scrībō, scrībere, scrīpsī, scrīptum','write'],
    ['lego','3','leg','lēg','lēct','legō, legere, lēgī, lēctum','read'],
    ['pono','3','pōn','posu','posit','pōnō, pōnere, posuī, positum','put'],
    ['traho','3','trah','trāx','trāct','trahō, trahere, trāxī, trāctum','drag'],
    ['peto','3','pet','petīv','petīt','petō, petere, petīvī, petītum','seek'],
    ['gero','3','ger','gess','gest','gerō, gerere, gessī, gestum','carry'],
    ['tego','3','teg','tēx','tēct','tegō, tegere, tēxī, tēctum','cover'],
    ['iungo','3','iung','iūnx','iūnct','iungō, iungere, iūnxī, iūnctum','join'],
    ['iacio','3i','iac','iēc','iact','iaciō, iacere, iēcī, iactum','throw'],
    ['accipio','3i','accip','accēp','accept','accipiō, accipere, accēpī, acceptum','receive'],
    ['recipio','3i','recip','recēp','recept','recipiō, recipere, recēpī, receptum','take back'],
    ['aspicio','3i','aspic','aspex','aspect','aspiciō, aspicere, aspexī, aspectum','look at'],
    ['conspicio','3i','cōnspic','cōnspex','cōnspect','cōnspiciō, cōnspicere, cōnspexī, cōnspectum','catch sight of'],
    ['aperio','4','aper','aperu','apert','aperiō, aperīre, aperuī, apertum','open'],
    ['custodio','4','custōd','custōdīv','custōdīt','custōdiō, custōdīre, custōdīvī, custōdītum','guard'],
    ['punio','4','pūn','pūnīv','pūnīt','pūniō, pūnīre, pūnīvī, pūnītum','punish'],
    ['impedio','4','imped','impedīv','impedīt','impediō, impedīre, impedīvī, impedītum','hinder'],
    ['invenio','4','inven','invēn','invent','inveniō, invenīre, invēnī, inventum','find'],
    ['sentio','4','sent','sēns','sēns','sentiō, sentīre, sēnsī, sēnsum','feel'],
    ['vincio','4','vinc','vīnx','vīnct','vinciō, vincīre, vīnxī, vīnctum','bind'],
    ['finio','4','fīn','fīnīv','fīnīt','fīniō, fīnīre, fīnīvī, fīnītum','finish']
  ].map(([id, conjugation, stem, perfectStem, supineStem, principalParts, meaning]) =>
    ({id, conjugation, stem, perfectStem, supineStem, principalParts, meaning}));
  const tenseLabels = [['present','Present'],['imperfect','Imperfect'],['future','Future'],['perfect','Perfect'],['pluperfect','Pluperfect'],['future_perfect','Future perfect']];
  const forms = ['active','passive'].flatMap(voice => tenseLabels.map(([key,label]) => ({
    id: `${key}_${voice}`, label: `${label} ${voice}`, group: `Indicative ${voice}`, kind: 'finite'
  }))).concat([
    {id:'present_active_participle',label:'Present active participle',group:'Participles',kind:'participle',hint:'Nominative singular and plural'},
    {id:'perfect_passive_participle',label:'Perfect passive participle',group:'Participles',kind:'participle',hint:'Nominative singular and plural'},
    {id:'present_active_infinitive',label:'Present active infinitive',group:'Infinitives',kind:'single'},
    {id:'present_passive_infinitive',label:'Present passive infinitive',group:'Infinitives',kind:'single'}
  ]);
  for (const voice of ['active', 'passive']) {
    for (const [tense, label] of tenseLabels.filter(([key]) => ['present','imperfect','perfect','pluperfect'].includes(key))) {
      forms.push({id:`subjunctive_${tense}_${voice}`, label:`${label} ${voice}`, group:`Subjunctive ${voice}`, kind:'finite'});
    }
    forms.push({id:`imperative_present_${voice}`, label:`Present ${voice}`, group:'Imperative', kind:'imperative'});
  }
  forms.push(
    {id:'future_active_participle',label:'Future active',group:'Participles',kind:'participle',hint:'Nominative singular and plural'},
    {id:'future_passive_participle',label:'Future passive (gerundive)',group:'Participles',kind:'participle',hint:'Nominative singular and plural'},
    {id:'perfect_active_infinitive',label:'Perfect active',group:'Infinitives',kind:'single'},
    {id:'perfect_passive_infinitive',label:'Perfect passive',group:'Infinitives',kind:'single',hint:'Accusative, singular or plural'},
    {id:'future_active_infinitive',label:'Future active',group:'Infinitives',kind:'single',hint:'Accusative, singular or plural'},
    {id:'future_passive_infinitive',label:'Future passive',group:'Infinitives',kind:'single'},
    {id:'imperative_future_active',label:'Future active',group:'Imperative',kind:'future_active'},
    {id:'imperative_future_passive',label:'Future passive',group:'Imperative',kind:'future_passive'},
    {id:'periphrastic_present_active_infinitive',label:'Periphrastic present active',group:'Infinitives',kind:'single',hint:'Accusative, singular or plural'},
    {id:'periphrastic_perfect_active_infinitive',label:'Periphrastic perfect active',group:'Infinitives',kind:'single',hint:'Accusative, singular or plural'},
    {id:'periphrastic_present_passive_infinitive',label:'Periphrastic present passive',group:'Infinitives',kind:'single',hint:'Accusative, singular or plural'},
    {id:'periphrastic_perfect_passive_infinitive',label:'Periphrastic perfect passive',group:'Infinitives',kind:'single',hint:'Accusative, singular or plural'},
    {id:'gerund',label:'Gerund',group:'Gerunds and supines',kind:'gerund'},
    {id:'supine',label:'Supine',group:'Gerunds and supines',kind:'supine'}
  );
  for (const voice of ['active','passive']) {
    for (const [tense,label] of tenseLabels) forms.push({id:'periphrastic_indicative_' + tense + '_' + voice,label:label + ' ' + voice,group:'Periphrastic indicative',kind:'finite',hint:'Use your selected gender'});
    for (const [tense,label] of tenseLabels.filter(([key]) => ['present','imperfect','perfect','pluperfect'].includes(key))) forms.push({id:'periphrastic_subjunctive_' + tense + '_' + voice,label:label + ' ' + voice,group:'Periphrastic subjunctive',kind:'finite',hint:'Use your selected gender'});
  }
  const gerundStem = v => v.stem + ({'1':'a','2':'e','3':'e','3i':'ie','4':'ie'}[v.conjugation]) + 'nd';
  const add = (stem, endings) => endings.map(x => [stem + x]);
  function present(v, passive) {
    const endings = {
      '1': passive ? ['or','āris','ātur','āmur','āminī','antur'] : ['ō','ās','at','āmus','ātis','ant'],
      '2': passive ? ['eor','ēris','ētur','ēmur','ēminī','entur'] : ['eō','ēs','et','ēmus','ētis','ent'],
      '3': passive ? ['or','eris','itur','imur','iminī','untur'] : ['ō','is','it','imus','itis','unt'],
      '3i': passive ? ['ior','eris','itur','imur','iminī','iuntur'] : ['iō','is','it','imus','itis','iunt'],
      '4': passive ? ['ior','īris','ītur','īmur','īminī','iuntur'] : ['iō','īs','it','īmus','ītis','iunt']
    };
    const result = add(v.stem, endings[v.conjugation]);
    if (passive) result[1].push(result[1][0].replace(/ris$/, 're'));
    return result;
  }
  function imperfect(v, passive) {
    const prefix = {'1':'ā','2':'ē','3':'ē','3i':'iē','4':'iē'}[v.conjugation];
    const result = add(v.stem + prefix, passive ? ['bar','bāris','bātur','bāmur','bāminī','bantur'] : ['bam','bās','bat','bāmus','bātis','bant']);
    if (passive) result[1].push(result[1][0].replace(/ris$/, 're'));
    return result;
  }
  function future(v, passive) {
    let result;
    if (v.conjugation === '1' || v.conjugation === '2') {
      const stem = v.stem + (v.conjugation === '1' ? 'ā' : 'ē');
      result = add(stem, passive ? ['bor','beris','bitur','bimur','biminī','buntur'] : ['bō','bis','bit','bimus','bitis','bunt']);
    } else {
      const stem = v.stem + (v.conjugation === '3' ? '' : 'i');
      result = add(stem, passive ? ['ar','ēris','ētur','ēmur','ēminī','entur'] : ['am','ēs','et','ēmus','ētis','ent']);
    }
    if (passive) result[1].push(result[1][0].replace(/ris$/, 're'));
    return result;
  }
  const genderEndings = (gender, plural) => gender ? [{m:plural ? 'ī' : 'us', f:plural ? 'ae' : 'a', n:plural ? 'a' : 'um'}[gender]] : (plural ? ['ī','ae','a'] : ['us','a','um']);
  const accusativeEndings = gender => gender ? {m:['um','ōs'], f:['am','ās'], n:['um','a']}[gender] : ['um','am','ōs','ās','a'];
  function passivePerfect(v, tense, gender) {
    const auxiliaries = {
      perfect:['sum','es','est','sumus','estis','sunt'],
      pluperfect:['eram','erās','erat','erāmus','erātis','erant'],
      future_perfect:['erō','eris','erit','erimus','eritis','erunt']
    }[tense];
    return auxiliaries.map((aux, i) => genderEndings(gender, i >= 3).flatMap(ending => {
      const participle = v.supineStem + ending;
      return [`${participle} ${aux}`, `${aux} ${participle}`];
    }));
  }
  function subjunctive(v, tense, passive, infinitive, gender) {
    if (passive && (tense === 'perfect' || tense === 'pluperfect')) {
      const auxiliaries = tense === 'perfect'
        ? ['sim','sīs','sit','sīmus','sītis','sint']
        : ['essem','essēs','esset','essēmus','essētis','essent'];
      return auxiliaries.map((aux, i) => genderEndings(gender, i >= 3).flatMap(ending => {
        const participle = v.supineStem + ending;
        return [`${participle} ${aux}`, `${aux} ${participle}`];
      }));
    }
    let result;
    if (tense === 'present') {
      const vowel = {'1':'','2':'e','3':'','3i':'i','4':'i'}[v.conjugation];
      const endings = v.conjugation === '1'
        ? (passive ? ['er','ēris','ētur','ēmur','ēminī','entur'] : ['em','ēs','et','ēmus','ētis','ent'])
        : (passive ? ['ar','āris','ātur','āmur','āminī','antur'] : ['am','ās','at','āmus','ātis','ant']);
      result = add(v.stem + vowel, endings);
    } else if (tense === 'imperfect') {
      const base = infinitive.slice(0,-1);
      result = add(base, passive ? ['er','ēris','ētur','ēmur','ēminī','entur'] : ['em','ēs','et','ēmus','ētis','ent']);
    } else {
      result = add(v.perfectStem, tense === 'perfect'
        ? ['erim','erīs','erit','erīmus','erītis','erint']
        : ['issem','issēs','isset','issēmus','issētis','issent']);
      // Grammars disagree on vowel quantity in these perfect-subjunctive endings.
      if (tense === 'perfect') {
        result[1].push(v.perfectStem + 'eris');
        result[3].push(v.perfectStem + 'erimus');
        result[4].push(v.perfectStem + 'eritis');
      }
    }
    if (passive && (tense === 'present' || tense === 'imperfect')) result[1].push(result[1][0].replace(/ris$/, 're'));
    return result;
  }
  function generate(verb, id, gender) {
    if (gender && !['m','f','n'].includes(gender)) throw new Error('Unknown gender');
    const v = typeof verb === 'string' ? verbs.find(x => x.id === verb) : verb;
    if (!v || !forms.some(x => x.id === id)) throw new Error('Unknown verb or form');
    const presentInfinitive = v.stem + ({'1':'āre','2':'ēre','3':'ere','3i':'ere','4':'īre'}[v.conjugation]);
    const gerund = gerundStem(v);
    if (id.startsWith('periphrastic_') && id.endsWith('_infinitive')) {
      const base = id.includes('_active_') ? v.supineStem + 'ūr' : gerund;
      const auxiliary = id.includes('_perfect_') ? 'fuisse' : 'esse';
      return [accusativeEndings(gender).map(x => base + x + ' ' + auxiliary)];
    }
    if (id.startsWith('periphrastic_')) {
      const parts = id.split('_'), voice = parts.pop(), mood = parts[1], tense = parts.slice(2).join('_');
      const auxiliaries = mood === 'indicative' ? {
        present:['sum','es','est','sumus','estis','sunt'], imperfect:['eram','erās','erat','erāmus','erātis','erant'], future:['erō','eris','erit','erimus','eritis','erunt'],
        perfect:['fuī','fuistī','fuit','fuimus','fuistis','fuērunt'], pluperfect:['fueram','fuerās','fuerat','fuerāmus','fuerātis','fuerant'], future_perfect:['fuerō','fueris','fuerit','fuerimus','fueritis','fuerint']
      }[tense] : {present:['sim','sīs','sit','sīmus','sītis','sint'], imperfect:['essem','essēs','esset','essēmus','essētis','essent'], perfect:['fuerim','fuerīs','fuerit','fuerīmus','fuerītis','fuerint'], pluperfect:['fuissem','fuissēs','fuisset','fuissēmus','fuissētis','fuissent']}[tense];
      const base = voice === 'active' ? v.supineStem + 'ūr' : gerund;
      return auxiliaries.map((a,i) => (i < 3 ? ['us','a','um'] : ['ī','ae','a']).flatMap(end => [base + end + ' ' + a, a + ' ' + base + end]));
    }
    if (id === 'gerund') return add(gerund,['ī','ō','um','ō']);
    if (id === 'supine') return add(v.supineStem,['um','ū']);
    if (id === 'future_active_participle') return [genderEndings(gender, false).map(x => v.supineStem + 'ūr' + x), genderEndings(gender, true).map(x => v.supineStem + 'ūr' + x)];
    if (id === 'future_passive_participle') return [genderEndings(gender, false).map(x => gerund + x), genderEndings(gender, true).map(x => gerund + x)];
    if (id === 'perfect_active_infinitive') return [[v.perfectStem + 'isse']];
    if (id === 'future_passive_infinitive') return [[v.supineStem + 'um īrī', ...accusativeEndings(gender).map(x => v.supineStem + x + ' fore')]];
    if (id === 'perfect_passive_infinitive' || id === 'future_active_infinitive') {
      const base = v.supineStem + (id === 'future_active_infinitive' ? 'ūr' : '');
      return [accusativeEndings(gender).map(x => base + x + ' esse')];
    }
    if (id === 'imperative_future_active' || id === 'imperative_future_passive') {
      const base = v.stem + ({'1':'ā','2':'ē','3':'i','3i':'i','4':'ī'}[v.conjugation]);
      const pluralBase = v.stem + ({'1':'ā','2':'ē','3':'u','3i':'iu','4':'iu'}[v.conjugation]);
      if (id.endsWith('passive')) return [[base+'tor'],[base+'tor'],[pluralBase+'ntor']];
      return [[base+'tō'],[base+'tō'],[base+'tōte'],[pluralBase+'ntō']];
    }
    if (id.startsWith('subjunctive_')) {
      const passive = id.endsWith('_passive');
      const tense = id.slice('subjunctive_'.length, -(passive ? '_passive'.length : '_active'.length));
      return subjunctive(v, tense, passive, presentInfinitive, gender);
    }
    if (id.startsWith('imperative_')) {
      if (id.endsWith('_passive')) return [[presentInfinitive], present(v, true)[4]];
      const singular = v.stem + ({'1':'ā','2':'ē','3':'e','3i':'e','4':'ī'}[v.conjugation]);
      const plural = v.stem + ({'1':'āte','2':'ēte','3':'ite','3i':'ite','4':'īte'}[v.conjugation]);
      return [[singular], [plural]];
    }
    if (id === 'present_active_infinitive') return [[presentInfinitive]];
    if (id === 'present_passive_infinitive') return [[v.stem + ({'1':'ārī','2':'ērī','3':'ī','3i':'ī','4':'īrī'}[v.conjugation])]];
    if (id === 'present_active_participle') {
      const singular = v.stem + ({'1':'āns','2':'ēns','3':'ēns','3i':'iēns','4':'iēns'}[v.conjugation]);
      const pluralStem = v.stem + ({'1':'a','2':'e','3':'e','3i':'ie','4':'ie'}[v.conjugation]) + 'nt';
      return [[singular], (gender === 'n' ? ['ia'] : gender ? ['ēs'] : ['ēs','ia']).map(x => pluralStem + x)];
    }
    if (id === 'perfect_passive_participle') return [genderEndings(gender, false).map(x => v.supineStem + x), genderEndings(gender, true).map(x => v.supineStem + x)];
    const passive = id.endsWith('_passive');
    const tense = id.slice(0, -(passive ? '_passive'.length : '_active'.length));
    if (tense === 'present') return present(v, passive);
    if (tense === 'imperfect') return imperfect(v, passive);
    if (tense === 'future') return future(v, passive);
    if (passive) return passivePerfect(v, tense, gender);
    const endings = {
      perfect:['ī','istī','it','imus','istis','ērunt'],
      pluperfect:['eram','erās','erat','erāmus','erātis','erant'],
      future_perfect:['erō','eris','erit','erimus','eritis','erint']
    }[tense];
    const result = add(v.perfectStem, endings);
    if (tense === 'perfect') result[5].push(v.perfectStem + 'ēre');
    return result;
  }
  function normalize(text, requireMacrons) {
    let value = String(text).trim().toLocaleLowerCase().replace(/\s+/g, ' ').normalize('NFD');
    if (!requireMacrons) value = value.replace(/\u0304/g, '');
    return value.normalize('NFC');
  }
  function check(input, accepted, options = {}) {
    const val = normalize(input, !!options.requireMacrons);
    return val !== '' && accepted.some(answer => normalize(answer, !!options.requireMacrons) === val);
  }
  return {verbs, forms, generate, check};
});
