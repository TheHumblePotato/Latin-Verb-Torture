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
  assert.equal(slots.length, form.kind === 'finite' ? 6 : form.kind === 'imperative' ? 2 : 1);
  assert(slots.every(a => a.length && a.every(x => typeof x === 'string' && x.length)));
}
console.log('Latin engine tests passed');
