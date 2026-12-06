const assert = require('node:assert/strict');
const e = require('./engine.js');

// Reference paradigms from Allen & Greenough, Dickinson College Commentaries,
// https://dcc.dickinson.edu/grammar/latin/four-conjugations and linked charts.
const expected = {
  amo: ['amō,amās,amat,amāmus,amātis,amant', 'amem,amēs,amet,amēmus,amētis,ament', 'amā,amāte'],
  moneo: ['moneō,monēs,monet,monēmus,monētis,monent', 'moneam,moneās,moneat,moneāmus,moneātis,moneant', 'monē,monēte'],
  rego: ['regō,regis,regit,regimus,regitis,regunt', 'regam,regās,regat,regāmus,regātis,regant', 'rege,regite'],
  capio: ['capiō,capis,capit,capimus,capitis,capiunt', 'capiam,capiās,capiat,capiāmus,capiātis,capiant', 'cape,capite'],
  audio: ['audiō,audīs,audit,audīmus,audītis,audiunt', 'audiam,audiās,audiat,audiāmus,audiātis,audiant', 'audī,audīte']
};
for (const [verb, rows] of Object.entries(expected)) {
  ['present_active','subjunctive_present_active','imperative_present_active'].forEach((id, index) => {
    assert.deepEqual(e.generate(verb, id).map(slot => slot[0]), rows[index].split(','), `${verb}: ${id}`);
  });
}
assert.deepEqual(e.generate('capio','subjunctive_imperfect_active').map(a=>a[0]), ['caperem','caperēs','caperet','caperēmus','caperētis','caperent']);
assert.deepEqual(e.generate('moneo','future_passive').map(a=>a[0]), ['monēbor','monēberis','monēbitur','monēbimur','monēbiminī','monēbuntur']);
assert.deepEqual(e.generate('audio','present_passive_infinitive')[0], ['audīrī']);
assert(e.check('AMĀTAE  SUMUS', e.generate('amo','perfect_passive')[3], {requireMacrons:true}));
assert(e.check('sumus amāta', e.generate('amo','perfect_passive')[3], {requireMacrons:true}));
assert(!e.check('amātus sumus', e.generate('amo','perfect_passive')[3], {requireMacrons:true}));
assert(e.check('amāre', e.generate('amo','present_passive')[1], {requireMacrons:true}));
assert(e.check('amāvēre', e.generate('amo','perfect_active')[5], {requireMacrons:true}));
assert(!e.check('amas', e.generate('amo','present_active')[1], {requireMacrons:true}));
assert(e.check('ama\u0304s', e.generate('amo','present_active')[1], {requireMacrons:true}));
for (const verb of e.verbs) for (const form of e.forms) {
  const slots = e.generate(verb, form.id);
  assert.equal(slots.length, ({finite:6, imperative:2, future_active:4, future_passive:3, gerund:4, supine:2, participle:2, single:1}[form.kind]));
  assert(slots.every(a => a.length && a.every(x => typeof x === 'string' && x.length)));
}
assert.deepEqual(e.generate('amo','future_passive_participle')[0], ['amandus','amanda','amandum']);
assert.deepEqual(e.generate('capio','gerund').map(a=>a[0]), ['capiendī','capiendō','capiendum','capiendō']);
assert.deepEqual(e.generate('rego','imperative_future_active').map(a=>a[0]), ['regitō','regitō','regitōte','reguntō']);
assert.deepEqual(e.generate('audio','imperative_future_passive').map(a=>a[0]), ['audītor','audītor','audiuntor']);
assert(e.check('amātam esse', e.generate('amo','perfect_passive_infinitive')[0], {requireMacrons:true}));
assert(e.check('amātūrī erant', e.generate('amo','periphrastic_indicative_imperfect_active')[5], {requireMacrons:true}));
for (const [gender, sg, pl] of [['m','amātus','amātī'], ['f','amāta','amātae'], ['n','amātum','amāta']]) {
  assert.deepEqual(e.generate('amo','perfect_passive_participle',gender), [[sg],[pl]]);
  const finite = e.generate('amo','perfect_passive',gender);
  assert(e.check(sg + ' sum',finite[0],{requireMacrons:true}));
  assert(e.check(pl + ' sumus',finite[3],{requireMacrons:true}));
  assert(!e.check((gender === 'm' ? 'amāta' : 'amātus') + ' sum',finite[0],{requireMacrons:true}));
}
assert.deepEqual(e.generate('amo','present_active_participle','n'), [['amāns'],['amantia']]);
assert.deepEqual(e.generate('capio','present_active_participle','f'), [['capiēns'],['capientēs']]);
assert.deepEqual(e.generate('amo','future_active_participle','f'), [['amātūra'],['amātūrae']]);
assert.deepEqual(e.generate('amo','future_passive_participle','n'), [['amandum'],['amanda']]);
assert.deepEqual(e.generate('amo','perfect_passive_infinitive','f'), [['amātam esse','amātās esse']]);
assert(e.check('amātae simus', e.generate('amo','subjunctive_perfect_passive','f')[3],{requireMacrons:true}) === false); // macron required
assert(e.check('amātae sīmus', e.generate('amo','subjunctive_perfect_passive','f')[3],{requireMacrons:true}));
assert(e.check('amandae sunt', e.generate('amo','periphrastic_indicative_present_passive','f')[5],{requireMacrons:true}));
for (const gender of ['m','f','n']) for (const verb of e.verbs) for (const form of e.forms) {
  const slots=e.generate(verb,form.id,gender);
  assert(slots.every(slot=>slot.length && slot.every(Boolean)), form.id + ' ' + gender);
}
console.log('Latin engine tests passed');
